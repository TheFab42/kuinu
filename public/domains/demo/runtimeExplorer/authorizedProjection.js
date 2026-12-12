/**
 * Normalize the existing caller-authorized REQ-001 discover/describe responses.
 * This is a pure DTO guard, NOT a replacement authorization or graph authority.
 * Unknown/changed discovery descriptions fail closed; no raw declaration metadata
 * or instance references are serialized to any InteractionComponent.
 */
export function buildAuthorizedProjection(discovered, descriptions, {limit = 100} = {}) {
    if (!Array.isArray(discovered) || !Array.isArray(descriptions) || discovered.length > limit ||
        descriptions.length !== discovered.length || limit < 1 || limit > 100) {
        throw new Error("Invalid authorized projection response")
    }
    const supported = new Set(["domain", "concept", "domainCapability", "class", "layer", "layerCapability", "instance"])
    const permittedEdges = new Set(["contains", "owns", "instanceOf", "represents", "importsKnowledge",
        "exposesCapability", "providesCapability", "delegatesCapability"])
    const nodes = [], ids = new Set()
    for (let index = 0; index < discovered.length; index++) {
        const node = discovered[index], description = descriptions[index]
        if (!node || typeof node.id !== "string" || !supported.has(node.kind) ||
            !description || description.status !== "resolved" ||
            description.node?.id !== node.id || description.node?.kind !== node.kind ||
            ids.has(node.id)) continue
        ids.add(node.id)
        const label = typeof description.node.label === "string" ?
            description.node.label : typeof description.node.purpose === "string" ?
            description.node.purpose : node.id
        const componentType = ["orchestrator", "interactionComponent", "workspace"].includes(description.node.componentType) ?
            description.node.componentType : null
        nodes.push(Object.freeze({id: node.id, kind: node.kind, label: label.slice(0, 120),
            ...(componentType ? {componentType} : {}),
            ...(node.kind === "class" && typeof description.node.classId === "string" ?
                {classId: description.node.classId.slice(0, 160)} : {}),
            ...(node.kind === "instance" && typeof description.node.name === "string" ?
                {name: description.node.name.slice(0, 120)} : {}),
            provenance: "authorized resolver"}))
    }
    const edgesById = new Map()
    for (const description of descriptions) {
        if (description?.status !== "resolved" || !ids.has(description.node?.id)) continue
        if (!Array.isArray(description.edges)) continue
        for (const edge of description.edges) {
            if (!edge || !ids.has(edge.from) || !ids.has(edge.to) || !permittedEdges.has(edge.type)) continue
            const id = JSON.stringify([edge.from, edge.type, edge.to])
            if (edgesById.size >= 500 && !edgesById.has(id)) break
            edgesById.set(id, Object.freeze({
                id, from: edge.from, to: edge.to, kind: edge.type, provenance: "authorized resolver"
            }))
        }
    }
    return Object.freeze({
        revision: null, nodes: Object.freeze(nodes), edges: Object.freeze([...edgesById.values()]),
        truncated: discovered.length === limit || edgesById.size === 500,
        limitations: Object.freeze([
            "Live instance identities may be visible; presentation status and current behavioral state are not exposed by this adapter.",
            "Consumer-visible revision, subscription and protocol-activity feeds are unavailable.",
            "This view is bounded to 100 discovered nodes and 500 typed relationships."
        ])
    })
}

/** Read-only matches; never interprets a prompt as an executable command. */
export function findAuthorizedSemanticMatches(prompt, discovered, limit = 12) {
    if (typeof prompt !== "string" || !Array.isArray(discovered)) return []
    const terms = prompt.toLocaleLowerCase().split(/\s+/).filter(term => term.length > 3).slice(0, 10)
    if (!terms.length) return []
    return discovered.filter(node => typeof node?.id === "string" &&
        terms.some(term => node.id.toLocaleLowerCase().includes(term))).slice(0, limit)
}
