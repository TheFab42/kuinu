/**
 * @kuinuComponent
 * @name KnowledgeResolver
 * @file public/kuinuCore/KnowledgeResolver.js
 * @purpose
 * Resolve authorized semantic knowledge.
 * @responsibilities
 * - Filter graph nodes and edges by read authorization
 * - Discover and describe knowledge and resolve properties and capabilities
 * @interfaces
 * - SemanticGraph: trusted graph projection
 * - Registry callbacks: snapshot and caller-bound authorization
 * @architecturalContext
 * Knowledge resolution does not grant execution authority.
 * @internalStructure
 * - Authorized graph filtering
 * - Knowledge and property resolution
 */
import { SemanticGraph } from "./SemanticGraph.js"
import { SemanticIdentity } from "./SemanticIdentity.js"
import { ValueDeclaration } from "./ValueDeclaration.js"

// Authorized, deterministic entity knowledge resolution.
// This does not grant execution authority or perform application behavior.
export class KnowledgeResolver {
    static declaration = {
        "identity": {
            "id": "KnowledgeResolver",
            "name": "KnowledgeResolver",
            "type": "Infrastructure"
        },
        "semantics": {
            "purpose": "Resolve authorized entity knowledge",
            "description": "Projects the supplied snapshot, filters nodes and edges by consumer read authorization, resolves properties and capabilities, and preserves provenance and unresolved evidence. Does not execute application behavior."
        },
        "properties": {},
        "relations": {
            "implements": [
                "knowledgeResolution"
            ],
            "uses": [
                "semanticProjection",
                "provenance"
            ],
            "requires": [
                "authorization"
            ]
        }
    }

    #readSnapshot
    #canRead
    constructor({readSnapshot, canRead = () => false}) {
        if (typeof readSnapshot !== "function" || typeof canRead !== "function") {
            throw new Error("Invalid knowledge resolver dependencies")
        }
        this.#readSnapshot = readSnapshot
        this.#canRead = canRead
    }

    async #visible(context) {
        const snapshot = await this.#readSnapshot()
        const graph = new SemanticGraph(snapshot).snapshot()
        const nodes = []
        for (const node of graph.nodes) {
            if (await this.#canRead(context, node) === true) nodes.push(node)
        }
        const ids = new Set(nodes.map(node => node.id))
        return {
            revision: snapshot.revision ?? null,
            nodes,
            edges: graph.edges.filter(edge => ids.has(edge.from) && ids.has(edge.to))
        }
    }

    #contextEntries(context, kind) {
        const entries = context?.[kind]
        if (Array.isArray(entries)) return entries
        if (!entries || typeof entries !== "object") return []
        return Object.entries(entries).flatMap(([entityId, properties]) =>
            Object.entries(properties ?? {}).map(([property, value]) => ({
                entityId, property, value
            })))
    }

    #contextEvidence(context, entityId, property) {
        const evidence = []
        for (const kind of ["acquired", "observed"]) {
            for (const entry of this.#contextEntries(context, kind)) {
                if (entry.entityId === entityId && entry.property === property) {
                    evidence.push({
                        kind,
                        value: entry.value,
                        contextId: entry.contextId ?? context?.contextId ?? null,
                        revision: entry.revision ?? null
                    })
                }
            }
        }
        return evidence
    }

    #propertyDeclaration(node, property) {
        return node?.declaration?.properties?.[property]
    }

    #contractType(declaration, method) {
        const contract = declaration?.dataContract?.input?.[method.method]?.[method.source]
        return contract?.dataType
    }

    #resolveProperty(node, property, graph, context, path = []) {
        const key = node.id + "\0" + property
        if (path.includes(key)) return Object.freeze({
            status: "unresolved", reason: "circular dependency",
            provenance: Object.freeze({origin: "derived", dependencies: path, context: context?.contextId ?? null})
        })
        const declaration = this.#propertyDeclaration(node, property)
        const evidence = this.#contextEvidence(context, node.entityId, property)
        const declared = declaration !== undefined
        if (!declared && !evidence.length) return Object.freeze({
            status: "unresolved", reason: "unknown property",
            provenance: Object.freeze({origin: "declared", dependencies: [], context: null})
        })
        const contradictions = []
        const declaredValue = declaration?.value
        if (declared && declaredValue !== undefined) {
            if (declaration.dataType && !ValueDeclaration.validateValue(declaredValue, declaration)) {
                return Object.freeze({
                    status: "unresolved", reason: "invalid declared value",
                    provenance: Object.freeze({origin: "declared", dependencies: [], context: null})
                })
            }
            for (const item of evidence) {
                if (item.value !== declaredValue) contradictions.push(Object.freeze({
                    source: item.kind, contextId: item.contextId, value: item.value,
                    declaredValue
                }))
            }
            return Object.freeze({
                status: "resolved", value: declaredValue,
                provenance: Object.freeze({
                    origin: "declared", context: null, dependencies: [],
                    revision: graph.revision
                }),
                ...(contradictions.length ? {contradictions: Object.freeze(contradictions)} : {})
            })
        }
        if (declaration?.resolve?.length) {
            const dependencies = []
            for (const method of declaration.resolve) {
                if (method.method === "property") {
                    const source = graph.nodes.find(candidate =>
                        candidate.kind === "entity" && candidate.entityId === method.source)
                    if (!source) continue
                    const resolved = this.#resolveProperty(source, method.property ?? property,
                        graph, context, [...path, key])
                    if (resolved.status === "resolved") {
                        dependencies.push(method.source + "." + (method.property ?? property))
                        return Object.freeze({
                            status: "resolved", value: resolved.value,
                            provenance: Object.freeze({
                                origin: "derived", context: context?.contextId ?? null,
                                dependencies, revision: graph.revision
                            })
                        })
                    }
                } else if (method.method === "relation") {
                    const resolved = this.#resolveRelation(node, method, graph, context, [...path, key])
                    if (resolved.status === "resolved") {
                        dependencies.push(method.relation + "." + method.property)
                        return Object.freeze({
                            status: "resolved", value: resolved.value,
                            provenance: Object.freeze({
                                origin: "derived", context: context?.contextId ?? null,
                                dependencies, revision: graph.revision
                            })
                        })
                    }
                } else if (method.method === "value" && Object.hasOwn(method, "value")) {
                    return Object.freeze({
                        status: "resolved", value: method.value,
                        provenance: Object.freeze({
                            origin: "derived", context: context?.contextId ?? null,
                            dependencies: [], revision: graph.revision
                        })
                    })
                }
            }
        }
        if (evidence.length) {
            const item = evidence[0]
            for (const other of evidence.slice(1)) {
                if (other.value !== item.value) contradictions.push(Object.freeze({
                    source: other.kind, contextId: other.contextId, value: other.value,
                    comparedWith: item.value
                }))
            }
            return Object.freeze({
                status: "resolved", value: item.value,
                provenance: Object.freeze({
                    origin: item.kind, context: item.contextId,
                    dependencies: [], revision: item.revision
                }),
                ...(contradictions.length ? {contradictions: Object.freeze(contradictions)} : {})
            })
        }
        return Object.freeze({
            status: "unresolved", reason: "insufficient evidence",
            provenance: Object.freeze({origin: "derived", dependencies: path, context: context?.contextId ?? null})
        })
    }

    #resolveRelation(node, method, graph, context, path) {
        const targets = graph.edges.filter(edge => edge.from === node.id && edge.type === method.relation)
            .map(edge => graph.nodes.find(candidate => candidate.id === edge.to))
            .filter(candidate => candidate?.kind === "entity")
        if (!targets.length) return Object.freeze({status: "unresolved", reason: "no related entities"})
        const results = targets.map(target =>
            this.#resolveProperty(target, method.property, graph, context, path))
        const values = results.filter(result => result.status === "resolved").map(result => result.value)
        if (values.some(value => typeof value !== "boolean")) {
            return Object.freeze({status: "unresolved", reason: "non-boolean aggregation"})
        }
        if (method.aggregate === "all" && values.includes(false)) {
            return Object.freeze({status: "resolved", value: false})
        }
        if (method.aggregate === "any" && values.includes(true)) {
            return Object.freeze({status: "resolved", value: true})
        }
        const declaredTargets = node.declaration?.relations?.[method.relation]
        if (!Array.isArray(declaredTargets) || targets.length !== declaredTargets.length ||
            results.some(result => result.status !== "resolved")) {
            return Object.freeze({status: "unresolved", reason: "incomplete related properties"})
        }
        if (method.aggregate === "all" || method.aggregate === "any") {
            return Object.freeze({status: "resolved", value: method.aggregate === "all"})
        }
        return Object.freeze({status: "unresolved", reason: "unsupported aggregate"})
    }

    #capabilities(node) {
        const declaration = node.kind === "entity" ? node.declaration?.layer : node.declaration
        if (!declaration) return undefined
        const declared = []
        for (const name of Object.keys(declaration.serviceContract ?? {})) {
            declared.push(Object.freeze({kind: "service", name}))
        }
        for (const name of Object.keys(declaration.presentation ?? {})) {
            const presentation = declaration.presentation[name]
            declared.push(Object.freeze({kind: "presentation", name, workspace: presentation.workspace, target: presentation.target, intent: presentation.intent, policy: presentation.policy}))
        }
        for (const name of Object.keys(declaration.settingsContract ?? {})) {
            declared.push(Object.freeze({kind: "setting", name, contract: declaration.settingsContract[name]}))
        }
        for (const [direction, contract] of Object.entries(declaration.dataContract ?? {})) {
            for (const [category, entries] of Object.entries(contract ?? {})) {
                for (const name of Object.keys(entries ?? {})) {
                    declared.push(Object.freeze({kind: "data", direction, category, name}))
                }
            }
        }
        for (const [direction, entries] of Object.entries(declaration.intentContract ?? {})) {
            for (const name of Object.keys(entries ?? {})) {
                declared.push(Object.freeze({kind: "intent", direction, name}))
            }
        }
        for (const [state, rule] of Object.entries(declaration.stateMachine?.rules ?? {})) {
            for (const name of Object.keys(rule.actions ?? {})) {
                declared.push(Object.freeze({kind: "action", state, name}))
            }
        }
        for (const name of Object.keys(declaration.composition ?? {})) {
            declared.push(Object.freeze({kind: "composition", name}))
        }
        for (const name of Object.keys(declaration.subscriptions ?? {})) {
            declared.push(Object.freeze({kind: "subscription", name}))
        }
        const exposure = Object.freeze(Object.fromEntries(Object.entries(declaration.exposure ?? {}).map(([name, entry]) =>
            [name, Object.freeze({...entry, provenance: "declared"})])))
        return Object.freeze({
            layerKind: declaration.stateMachine ? "behavioral" : "service",
            declared: Object.freeze(declared),
            exposure,
            authorized: Object.freeze({status: "unresolved", reason: "execution authorization not established"}),
            available: Object.freeze({status: "unresolved", reason: "runtime availability not established"})
        })
    }

    #summary(node, graph, context) {
        // Registration nodes resolve knowledge from their authorized canonical entity.
        const canonical = node.kind === "concept" ? graph.nodes.find(candidate =>
            candidate.kind === "entity" && graph.edges.some(edge =>
                edge.type === "registeredAs" && edge.from === candidate.id && edge.to === node.id)) : null
        const declaration = canonical?.declaration ?? node.declaration
        const semantics = node.kind === "domain" ? node.metadata?.semantics :
            declaration?.semantics ?? declaration
        const purpose = semantics?.purpose
        const properties = node.kind === "entity" ?
            Object.freeze(Object.fromEntries(Object.keys(node.declaration?.properties ?? {}).map(name =>
                [name, this.#resolveProperty(node, name, graph, context)]))) : undefined
        const relations = graph.edges.filter(edge => edge.from === node.id && edge.type !== "registeredAs")
            .map(edge => {
                const target = graph.nodes.find(candidate => candidate.id === edge.to)
                return Object.freeze({
                    type: edge.type,
                    target: edge.to,
                    targetEntityId: target?.entityId ?? null
                })
            })
        const capabilities = this.#capabilities(node)
        return Object.freeze({
            id: node.id, kind: node.kind,
            ...(node.kind === "entity" ? {
                entityId: node.entityId, name: node.name, entityType: node.entityType,
                domain: node.domain, registrations: Object.freeze((node.registrations ?? []).filter(registration => {
                    const [domain, name] = registration.split(":")
                    const id = name === undefined ? SemanticIdentity.class(registration) : SemanticIdentity.concept(domain, name)
                    return graph.edges.some(edge => edge.from === node.id && edge.type === "registeredAs" && edge.to === id)
                }))
            } : {}),
            ...(node.kind === "class" && typeof node.qualifiedId === "string" ? {classId: node.qualifiedId} : {}),
            ...(node.kind === "class" && typeof node.componentType === "string" ? {componentType: node.componentType} : {}),
            ...(node.kind === "instance" && typeof node.name === "string" ? {name: node.name} : {}),
            ...(typeof purpose === "string" ? {purpose} : {}),
            ...(typeof semantics?.description === "string" ? {description: semantics.description} : {}),
            ...(typeof semantics?.userGoal === "string" ? {userGoal: semantics.userGoal} : {}),
            ...(typeof semantics?.guidance === "string" ? {guidance: semantics.guidance} : {}),
            ...(properties ? {properties} : {}),
            ...(relations.length ? {relations: Object.freeze(relations)} : {}),
            ...(capabilities ? {capabilities} : {}),
            provenance: Object.freeze({origin: "declared", revision: graph.revision})
        })
    }

    async discover(context, {kind, limit = 50, projection = false} = {}) {
        if (projection === true) {
            if (!Number.isInteger(limit) || limit < 1 || limit > 2000) throw new Error("Invalid projection limit")
            const graph = await this.#visible(context)
            const eligible = graph.nodes.filter(node => kind === undefined || node.kind === kind)
            const nodes = eligible.slice(0, limit).map(node => Object.freeze({
                id: node.id, kind: node.kind,
                label: node.name ?? node.entityId ?? node.qualifiedId ?? node.id,
                ...(node.name ? {name: node.name} : {}),
                ...(node.qualifiedId ? {classId: node.qualifiedId} : {}),
                ...(node.componentType ? {componentType: node.componentType} : {})
            }))
            const ids = new Set(nodes.map(node => node.id))
            const edges = graph.edges.filter(edge => ids.has(edge.from) && ids.has(edge.to))
            return Object.freeze({nodes: Object.freeze(nodes), edges: Object.freeze(edges.slice(0, 12000).map(edge => Object.freeze({from: edge.from, to: edge.to, type: edge.type}))), total: eligible.length, truncated: eligible.length > limit || edges.length > 12000})
        }
        if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new Error("Invalid discovery limit")
        const graph = await this.#visible(context)
        const nodes = graph.nodes.filter(node => kind === undefined || node.kind === kind).slice(0, limit)
        return Object.freeze(nodes.map(node => this.#summary(node, graph, context)))
    }

    // Only expose declared value types, never arbitrary implementation metadata.
    #publicContract(contract) {
        if (!contract || typeof contract !== "object") return undefined
        const value = declaration => {
            if (!declaration || typeof declaration !== "object") return {}
            return Object.fromEntries(["dataType", "optional", "nullable"].filter(key =>
                typeof declaration[key] === (key === "dataType" ? "string" : "boolean"))
                .map(key => [key, declaration[key]]))
        }
        return Object.freeze({
            parameters: Object.fromEntries(Object.entries(contract.parameters ?? {}).map(
                ([name, declaration]) => [name, value(declaration)])),
            ...(contract.result ? {result: value(contract.result)} : {})
        })
    }

    async describe(context, {semanticId} = {}) {
        const graph = await this.#visible(context)
        const node = graph.nodes.find(candidate => candidate.id === semanticId)
        if (!node) return Object.freeze({status: "unavailable"})
        const provider = node.kind === "domainCapability" ?
            graph.nodes.find(candidate => candidate.kind === "layerCapability" &&
                graph.edges.some(edge => edge.from === node.id &&
                    edge.type === "delegatesCapability" && edge.to === candidate.id)) :
            node.kind === "layerCapability" ? node : undefined
        const contract = this.#publicContract(provider?.contract)
        return Object.freeze({
            status: "resolved",
            ...(contract ? {contract} : {}),
            node: this.#summary(node, graph, context),
            edges: Object.freeze(graph.edges.filter(edge => edge.from === semanticId || edge.to === semanticId))
        })
    }

    async resolveKnowledge(context, {entityId, property} = {}) {
        if (typeof entityId !== "string" || typeof property !== "string") {
            throw new Error("Invalid knowledge resolution request")
        }
        const graph = await this.#visible(context)
        const node = graph.nodes.find(candidate =>
            candidate.kind === "entity" && candidate.entityId === entityId)
        if (!node) return Object.freeze({status: "unavailable"})
        return Object.freeze({
            status: "resolved",
            entityId,
            property,
            result: this.#resolveProperty(node, property, graph, context)
        })
    }

    async resolveCapability(context, {capabilityId} = {}) {
        const graph = await this.#visible(context)
        const capability = graph.nodes.find(node => node.id === capabilityId &&
            ["domainCapability", "layerCapability"].includes(node.kind))
        if (!capability) return Object.freeze({status: "unavailable"})
        const provider = capability.kind === "domainCapability" ?
            graph.edges.find(edge => edge.from === capability.id && edge.type === "delegatesCapability")?.to :
            capability.id
        const layer = graph.edges.find(edge => edge.to === provider && edge.type === "providesCapability")?.from
        const classId = graph.edges.find(edge => edge.to === layer && edge.type === "contains")?.from
        if (!classId) return Object.freeze({status: "unavailable"})
        const candidates = graph.nodes.filter(node => node.kind === "instance" &&
            node.lifecycle === "Alive" &&
            graph.edges.some(edge => edge.from === node.id && edge.to === classId && edge.type === "instanceOf"))
        if (!candidates.length) return Object.freeze({status: "unavailable"})
        if (candidates.length > 1) return Object.freeze({status: "ambiguous"})
        return Object.freeze({status: "incomplete", candidate: this.#summary(candidates[0], graph, context)})
    }
}
