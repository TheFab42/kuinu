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

/**
 * Structural discovery is already caller-authorized by ModuleRegistry. The
 * adapter validates the DTO boundary and cannot manufacture missing endpoints.
 */
export function buildStructuralProjection(response) {
    if (!response || (response.revision !== null && !Number.isSafeInteger(response.revision)) ||
        !Number.isSafeInteger(response.limit) || response.limit < 1 ||
        !Number.isSafeInteger(response.total) || response.total < 0 ||
        typeof response.truncated !== "boolean" || typeof response.complete !== "boolean" ||
        response.complete === response.truncated ||
        !Array.isArray(response.nodes) || !Array.isArray(response.edges) ||
        response.nodes.length > response.limit ||
        response.truncated !== (response.total > response.limit) ||
        (!response.truncated && response.total !== response.nodes.length)) {
        throw new Error("Invalid structural discovery response")
    }
    const ids = new Set()
    const classes = new Set()
    const nodes = response.nodes.map(node => {
        if (!node || typeof node.id !== "string" || ids.has(node.id) ||
            !["class", "instance"].includes(node.kind) ||
            !["orchestrator", "interactionComponent", "workspace"].includes(node.componentType) ||
            typeof node.classId !== "string" || typeof node.domain !== "string" ||
            (node.kind === "instance" && (typeof node.name !== "string" || !node.name))) {
            throw new Error("Invalid structural discovery node")
        }
        const expected = node.kind === "class" ? ["class", node.classId] : null
        let parsed
        try { parsed = JSON.parse(node.id) } catch { throw new Error("Invalid structural identity") }
        if (!Array.isArray(parsed) || parsed.length !== 2 ||
            (expected && JSON.stringify(parsed) !== JSON.stringify(expected)) ||
            (node.kind === "instance" && parsed[0] !== "instance")) {
            throw new Error("Invalid structural identity")
        }
        ids.add(node.id)
        if (node.kind === "class") classes.add(node.id)
        return Object.freeze({
            id: node.id, kind: node.kind, classId: node.classId.slice(0, 160),
            componentType: node.componentType, domain: node.domain.slice(0, 160),
            ...(node.kind === "instance" ? {name: node.name.slice(0, 120)} : {}),
            provenance: "authorized structure"
        })
    })
    const edges = response.edges.map(edge => {
        if (!edge || !ids.has(edge.from) || !ids.has(edge.to) ||
            !["owns", "instanceOf", "declaredOwns"].includes(edge.kind) ||
            (edge.kind === "instanceOf" && !classes.has(edge.to)) ||
            (edge.kind === "declaredOwns" && (!classes.has(edge.from) || !classes.has(edge.to)))) {
            throw new Error("Invalid structural relationship")
        }
        return Object.freeze({
            id: JSON.stringify([edge.from, edge.kind, edge.to]),
            from: edge.from, to: edge.to, kind: edge.kind,
            provenance: "authorized structure"
        })
    })
    return Object.freeze({
        revision: response.revision, nodes: Object.freeze(nodes),
        edges: Object.freeze(edges), truncated: response.truncated,
        total: response.total, complete: response.complete,
        limitations: Object.freeze([
            ...(response.truncated ? ["Structural discovery incomplete: " + nodes.length +
                " of " + response.total + " component records returned."] : []),
            "Only explicit registered runtime and declared ownership is shown; endpoints denied by policy are not inferred.",
            "Structural identity does not authorize semantic inspection or execution."
        ])
    })
}
