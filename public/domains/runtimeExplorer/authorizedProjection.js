/**
 * Normalize the existing caller-authorized REQ-001 discover/describe responses.
 * This is a pure DTO guard, NOT a replacement authorization or graph authority.
 * Unknown/changed discovery descriptions fail closed; no raw declaration metadata
 * or instance references are serialized to any InteractionComponent.
 */
export function buildAuthorizedProjection(discovered, descriptions, {limit = 100} = {}) {
    if (!Array.isArray(discovered) || !Array.isArray(descriptions) || discovered.length > limit ||
        descriptions.length !== discovered.length || limit < 1 || limit > 700) {
        throw new Error("Invalid authorized projection response")
    }
    const supported = new Set(["domain", "concept", "domainCapability", "class", "layer", "layerCapability", "instance", "entity"])
    const permittedEdges = new Set(["contains", "owns", "instanceOf", "represents", "importsKnowledge",
        "exposesCapability", "providesCapability", "delegatesCapability", "registeredAs", "relationType"])
    const nodes = [], ids = new Set(), kinds = new Map()
    for (let index = 0; index < discovered.length; index++) {
        const node = discovered[index], description = descriptions[index]
        if (!node || typeof node.id !== "string" || !supported.has(node.kind) ||
            !description || description.status !== "resolved" ||
            description.node?.id !== node.id || description.node?.kind !== node.kind ||
            ids.has(node.id)) continue
        ids.add(node.id)
        kinds.set(node.id, node.kind)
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
            if (!edge || !ids.has(edge.from) || !ids.has(edge.to) || !(permittedEdges.has(edge.type) || (["concept","entity"].includes(kinds.get(edge.from)) && ["concept","entity"].includes(kinds.get(edge.to)) && typeof edge.type === "string" && /^[a-z][a-zA-Z0-9]{0,63}$/.test(edge.type)))) continue
            const id = JSON.stringify([edge.from, edge.type, edge.to])
            if (edgesById.size >= 3500 && !edgesById.has(id)) break
            edgesById.set(id, Object.freeze({
                id, from: edge.from, to: edge.to, kind: edge.type, provenance: "authorized resolver"
            }))
        }
    }
    return Object.freeze({
        revision: null, nodes: Object.freeze(nodes), edges: Object.freeze([...edgesById.values()]),
        truncated: discovered.length === limit || edgesById.size === 3500,
        limitations: Object.freeze([
            "Live instance identities may be visible; presentation status and current behavioral state are not exposed by this adapter.",
            "Consumer-visible revision, subscription and protocol-activity feeds are unavailable.",
            "This view is bounded to 100 discovered nodes per semantic kind and 3500 typed relationships."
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
            !["orchestrator", "interactionComponent", "workspace", "api"].includes(node.componentType) ||
            typeof node.classId !== "string" || typeof node.domain !== "string" ||
            (node.kind === "instance" && (typeof node.name !== "string" || !node.name)) ||
            (node.kind === "class" && (!Array.isArray(node.composition) ||
                node.composition.some(entry => !entry || typeof entry.name !== "string" ||
                    typeof entry.entity !== "string" || typeof entry.cardinality !== "string" ||
                    typeof entry.layer !== "string" || typeof entry.targetClassId !== "string"))) ||
            (node.kind === "instance" && (node.compositionMember !== undefined &&
                (typeof node.compositionMember !== "string" || typeof node.compositionLayer !== "string")))) {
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
            ...(node.kind === "instance" ? {
                name: node.name.slice(0, 120),
                ...(node.compositionMember !== undefined ? {
                    compositionMember: node.compositionMember,
                    compositionLayer: node.compositionLayer
                } : {})
            } : {
                composition: Object.freeze(node.composition.map(entry => Object.freeze({
                    name: entry.name, entity: entry.entity, cardinality: entry.cardinality,
                    layer: entry.layer, targetClassId: entry.targetClassId
                })))
            }),
            provenance: "authorized structure"
        })
    })
    const edges = response.edges.map(edge => {
        if (!edge || !ids.has(edge.from) || !ids.has(edge.to) ||
            !["owns", "parentOf", "instanceOf", "declaredOwns", "declaredSubscribes", "subscribes"].includes(edge.kind) ||
            (edge.kind === "instanceOf" && !classes.has(edge.to)) ||
            (edge.kind === "parentOf" && (classes.has(edge.from) || classes.has(edge.to))) ||
            (["declaredOwns","declaredSubscribes"].includes(edge.kind) && (!classes.has(edge.from) || !classes.has(edge.to))) ||
            (edge.kind === "subscribes" && (classes.has(edge.from) || classes.has(edge.to)))) {
            throw new Error("Invalid structural relationship")
        }
        if (edge.compositionMember !== undefined &&
            (typeof edge.compositionMember !== "string" || typeof edge.compositionLayer !== "string")) {
            throw new Error("Invalid structural composition provenance")
        }
        const id = edge.compositionMember !== undefined ?
            JSON.stringify([edge.from, edge.kind, edge.to, edge.compositionLayer, edge.compositionMember]) :
            JSON.stringify([edge.from, edge.kind, edge.to])
        return Object.freeze({
            id,
            from: edge.from, to: edge.to, kind: edge.kind,
            ...(edge.compositionMember !== undefined ? {
                compositionMember: edge.compositionMember,
                compositionLayer: edge.compositionLayer,
                ...(typeof edge.cardinality === "string" ? {cardinality: edge.cardinality} : {}),
                ...(typeof edge.entity === "string" ? {entity: edge.entity} : {})
            } : {}),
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


/**
 * Validate the independent registry-authorized Domain Model DTO.
 * This performs boundary validation only; permissions originate in ModuleRegistry.
 */
export function buildDomainModelProjection(response) {
    if (!response || response.revision !== null ||
        !Number.isSafeInteger(response.limit) || response.limit < 1 || response.limit > 2000 ||
        !Number.isSafeInteger(response.total) || response.total < 0 ||
        typeof response.truncated !== "boolean" || typeof response.complete !== "boolean" ||
        response.complete === response.truncated || typeof response.authorizationTruncated !== "boolean" ||
        !Array.isArray(response.nodes) || !Array.isArray(response.edges) ||
        !Array.isArray(response.authorization) || response.nodes.length > response.limit ||
        response.truncated !== (response.total > response.limit) ||
        (!response.truncated && response.nodes.length !== response.total) ||
        response.authorization.length > 12000) {
        throw new Error("Invalid authorized domain projection")
    }
    const ids = new Set(), byId = new Map()
    const nodes = response.nodes.map(node => {
        if (!node || typeof node.id !== "string" || ids.has(node.id) ||
            !["domain","class","instance"].includes(node.kind) ||
            typeof node.domain !== "string" || node.domain.length > 160) {
            throw new Error("Invalid domain node")
        }
        let parts
        try { parts = JSON.parse(node.id) } catch { throw new Error("Invalid domain identity") }
        if (!Array.isArray(parts) || parts.length !== 2 || parts[0] !== node.kind ||
            (node.kind === "domain" && parts[1] !== node.domain) ||
            (node.kind === "class" && parts[1] !== node.classId) ||
            (node.kind === "instance" && typeof node.name !== "string") ||
            (node.kind !== "domain" && (!["orchestrator","interactionComponent","workspace","api"].includes(node.componentType) ||
                typeof node.classId !== "string" || !node.classId.startsWith(node.domain+".")))) {
            throw new Error("Invalid domain identity fields")
        }
        const projected = Object.freeze(node.kind === "domain" ? {
            id: node.id, kind: node.kind, domain: node.domain,
            parentId: typeof node.parentId === "string" ? node.parentId : null,
            counts: Object.freeze({
                classes: node.counts?.classes, instances: node.counts?.instances
            })
        } : {
            id: node.id, kind: node.kind, domain: node.domain,
            classId: node.classId.slice(0,160), componentType: node.componentType,
            ...(node.kind === "instance" ? {name: node.name.slice(0,120)} : {})
        })
        if (node.kind === "domain" && (!Number.isSafeInteger(projected.counts.classes) ||
            !Number.isSafeInteger(projected.counts.instances) ||
            projected.counts.classes < 0 || projected.counts.instances < 0)) {
            throw new Error("Invalid domain counts")
        }
        ids.add(node.id)
        byId.set(node.id, projected)
        return projected
    })
    const edges = response.edges.map(edge => {
        if (!edge || !ids.has(edge.from) || !ids.has(edge.to) ||
            !["domainContains","domainMember"].includes(edge.kind) ||
            byId.get(edge.from).kind !== "domain" ||
            (edge.kind === "domainContains" && (byId.get(edge.to).kind !== "domain" ||
                byId.get(edge.to).parentId !== edge.from)) ||
            (edge.kind === "domainMember" && (byId.get(edge.to).kind === "domain" ||
                byId.get(edge.from).domain !== byId.get(edge.to).domain))) {
            throw new Error("Invalid domain hierarchy edge")
        }
        return Object.freeze({id: JSON.stringify([edge.from,edge.kind,edge.to]),
            from: edge.from, to: edge.to, kind: edge.kind})
    })
    const authorization = response.authorization.map(edge => {
        if (!edge || !ids.has(edge.from) || !ids.has(edge.to) ||
            !["receiveIntents","instantiate"].includes(edge.operation) ||
            !["class","instance"].includes(byId.get(edge.from).kind) ||
            byId.get(edge.from).kind !== byId.get(edge.to).kind) {
            throw new Error("Invalid domain authorization endpoint")
        }
        return Object.freeze({id: JSON.stringify([edge.from,edge.operation,edge.to]),
            from: edge.from, to: edge.to, operation: edge.operation})
    })
    return Object.freeze({
        revision: null, nodes: Object.freeze(nodes), edges: Object.freeze(edges),
        authorization: Object.freeze(authorization),
        truncated: response.truncated, authorizationTruncated: response.authorizationTruncated,
        limitations: Object.freeze([
            ...(response.truncated ? ["Domain discovery bounded: " + nodes.length + " of " + response.total + " nodes shown."] : []),
            ...(response.authorizationTruncated ? ["Authorized relationship projection bounded to 12000 relationships."] : []),
            "Authorization is a possible domain policy permission, not a subscription or successful communication.",
            "Live instances update on Refresh or page activation; no push-based revision feed exists."
        ])
    })
}
