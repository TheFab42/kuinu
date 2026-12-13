/**
 * Expand caller-authorized class ownership edges into bounded path occurrences.
 * Shared classes may appear under several owners. Recursive class composition is
 * displayed once at the repeated ancestor and not expanded indefinitely.
 * Pure representation logic: never invents a class or relationship.
 */
export function expandDeclaredOwnership(components, relationships, {limit = 1000} = {}) {
    if (!(components instanceof Map) || !Array.isArray(relationships) ||
        !Number.isSafeInteger(limit) || limit < 1 || limit > 5000) {
        throw new Error("Invalid declared ownership graph")
    }
    const ordered = [...components.keys()].sort((a, b) => a.localeCompare(b))
    const childrenById = new Map(ordered.map(id => [id, new Set()]))
    const incoming = new Set()
    for (const relation of relationships) {
        if (relation?.kind !== "declaredOwns" ||
            !components.has(relation.from) || !components.has(relation.to)) continue
        childrenById.get(relation.from).add(relation.to)
        incoming.add(relation.to)
    }
    const occurrences = new Map(), edges = [], covered = new Set()
    let truncated = false, recursivePaths = 0
    const visit = (sourceId, ancestors, parentOccurrence) => {
        if (occurrences.size >= limit) {truncated = true; return}
        const path = [...ancestors, sourceId]
        const occurrence = JSON.stringify(path)
        const recursive = ancestors.includes(sourceId)
        occurrences.set(occurrence, Object.freeze({
            ...components.get(sourceId), id: sourceId, recursive
        }))
        covered.add(sourceId)
        if (parentOccurrence !== null) edges.push(Object.freeze({
            from: parentOccurrence, to: occurrence, kind: "declaredOwns"
        }))
        if (recursive) {recursivePaths++; return}
        const children = [...childrenById.get(sourceId)].sort((a, b) => a.localeCompare(b))
        for (const childId of children) visit(childId, path, occurrence)
    }
    for (const root of ordered.filter(id => !incoming.has(id))) visit(root, [], null)
    // Unrooted cycles have genuine class nodes as roots, not synthetic owners.
    for (const id of ordered) if (!covered.has(id)) visit(id, [], null)
    return Object.freeze({
        components: occurrences, edges: Object.freeze(edges), truncated, recursivePaths
    })
}
