/**
 * @kuinuComponent
 * @name SemanticGraph
 * @file public/kuinuCore/SemanticGraph.js
 * @purpose
 * Project trusted registry snapshots into semantic nodes and relationships.
 * @responsibilities
 * - Build entity, registration, domain and instance nodes
 * - Connect declared semantic and registration relationships
 * @interfaces
 * - KnowledgeResolver: graph projection for authorized filtering
 * - SemanticIdentity: typed graph identifiers
 * @architecturalContext
 * Graph construction is trusted and does not authorize disclosure.
 * @internalStructure
 * - Immutable node and edge indexes
 * - Declaration and registration projection
 */
import { SemanticIdentity as identity } from "./SemanticIdentity.js"

// Trusted infrastructure projection of the common entity catalog.
// Consumer authorization remains a separate boundary.
export class SemanticGraph {
    static declaration = {
        "identity": {
            "id": "SemanticGraph",
            "name": "SemanticGraph",
            "type": "Infrastructure"
        },
        "semantics": {
            "purpose": "Project authoritative semantic entities",
            "description": "Builds a trusted internal graph of entities, domains, registrations, layers, capabilities and instances. Consumer authorization is applied separately."
        },
        "properties": {},
        "relations": {
            "implements": [
                "semanticProjection"
            ],
            "uses": [
                "semanticIdentityUtility"
            ],
            "distinguishesFrom": [
                "authorization"
            ]
        }
    }

    #nodes = new Map()
    #edges = new Map()

    constructor(snapshot) {
        const add = (id, kind, fields) => {
            if (this.#nodes.has(id)) throw new Error("Duplicate semantic node")
            this.#nodes.set(id, Object.freeze({id, kind, ...fields}))
        }
        const link = (from, type, to) => {
            if (!this.#nodes.has(from) || !this.#nodes.has(to)) return
            const key = JSON.stringify([from, type, to])
            this.#edges.set(key, Object.freeze({from, type, to}))
        }
        const entityById = new Map(), entityByRegistration = new Map()
        for (const entry of snapshot.entities ?? []) {
            const declaration = entry.declaration
            const entityId = declaration?.identity?.id
            if (!entityId) continue
            const id = identity.entity(entityId)
            add(id, "entity", {
                entityId, name: declaration.identity.name,
                entityType: declaration.identity.type,
                declaration, registrations: entry.registrations,
                domain: entry.domain ?? null
            })
            entityById.set(entityId, id)
            for (const registration of entry.registrations ?? []) entityByRegistration.set(registration, id)
        }
        const relationTypes = new Map()
        for (const [entityId, nodeId] of entityById) relationTypes.set(entityId, nodeId)

        for (const domain of snapshot.domains) {
            const id = identity.domain(domain.id)
            add(id, "domain", {qualifiedId: domain.id, metadata: domain.metadata, source: domain.source})
            for (const [name, concept] of Object.entries(domain.metadata?.knowledge?.concepts ?? {})) {
                const conceptId = identity.concept(domain.id, name)
                add(conceptId, "concept", {name, declaration: concept})
                const entityId = entityByRegistration.get(domain.id + ":" + name)
                if (entityId) link(entityId, "registeredAs", conceptId)
            }
            for (const [name, capability] of Object.entries(domain.metadata?.semantics?.capabilities ?? {})) {
                add(identity.domainCapability(domain.id, name), "domainCapability", {name, declaration: capability})
            }
        }
        for (const component of snapshot.classes) {
            const id = identity.class(component.id)
            add(id, "class", {
                qualifiedId: component.id, componentType: component.componentType ?? component.type,
                entityDeclaration: component.entityDeclaration
            })
            const entityId = entityByRegistration.get(component.id)
            if (entityId) link(entityId, "registeredAs", id)
            for (const [layer, declaration] of Object.entries(component.declarations)) {
                add(identity.layer(component.id, layer), "layer", {name: layer, declaration})
                for (const [name, capability] of Object.entries(declaration.semantics?.capabilities ?? {})) {
                    add(identity.layerCapability(component.id, layer, name), "layerCapability",
                        {name, declaration: capability, contract: declaration.intentContract.inbound[capability.intent]})
                }
            }
        }
        for (const instance of snapshot.instances) {
            add(identity.instance(instance.id), "instance", {
                runtimeId: instance.id, name: instance.name, lifecycle: instance.lifecycle
            })
        }

        const resolveTarget = reference => {
            try {
                const parsed = identity.entityReference(reference)
                if (parsed.qualified) {
                    const conceptId = identity.concept(parsed.domain, parsed.name)
                    const entityId = entityByRegistration.get(parsed.domain + ":" + parsed.name)
                    return entityId ?? (this.#nodes.has(conceptId) ? entityByRegistration.get(parsed.domain + ":" + parsed.name) : null)
                }
                return entityById.get(parsed.id) ?? null
            } catch {
                return null
            }
        }
        const addEntityRelations = entityNode => {
            const entity = this.#nodes.get(entityNode)
            const relations = entity?.declaration?.relations
            if (!relations || typeof relations !== "object" || Array.isArray(relations)) return
            for (const [relation, targets] of Object.entries(relations)) {
                const relationType = relationTypes.get(relation)
                if (relationType) link(entityNode, "relationType", relationType)
                for (const target of targets ?? []) {
                    const targetEntity = resolveTarget(target)
                    if (targetEntity) link(entityNode, relation, targetEntity)
                }
            }
        }
        for (const entityNode of entityById.values()) addEntityRelations(entityNode)

        for (const domain of snapshot.domains) {
            const id = identity.domain(domain.id)
            if (domain.parent) link(identity.domain(domain.parent), "contains", id)
            for (const [name, concept] of Object.entries(domain.metadata?.knowledge?.concepts ?? {})) {
                const conceptId = identity.concept(domain.id, name)
                link(id, "contains", conceptId)
                const entityId = entityByRegistration.get(domain.id + ":" + name)
                const relations = concept.relations
                if (Array.isArray(relations)) {
                    for (const relation of relations) {
                        if (typeof relation.type !== "string" || !/^[a-z][a-zA-Z0-9]*$/.test(relation.type)) {
                            throw new Error("Invalid concept relation type")
                        }
                        const target = identity.conceptReference(relation.target)
                        const targetEntity = entityByRegistration.get(target.domain + ":" + target.name)
                        const relationType = relationTypes.get(relation.type)
                        if (entityId && relationType) link(entityId, "relationType", relationType)
                        if (entityId && targetEntity) link(entityId, relation.type, targetEntity)
                    }
                }
            }
            for (const imported of domain.metadata?.semantics?.knowledgeImports ?? []) {
                link(id, "importsKnowledge", identity.domain(imported))
            }
            for (const [name, capability] of Object.entries(domain.metadata?.semantics?.capabilities ?? {})) {
                const capabilityId = identity.domainCapability(domain.id, name)
                link(id, "exposesCapability", capabilityId)
                const provider = capability.provider
                if (provider) link(capabilityId, "delegatesCapability",
                    identity.layerCapability(provider.class, provider.layer, provider.capability))
            }
        }
        for (const component of snapshot.classes) {
            const id = identity.class(component.id)
            link(identity.domain(component.domain), "contains", id)
            const entityId = entityByRegistration.get(component.id)
            if (entityId && component.entityDeclaration?.relations) {
                const relations = component.entityDeclaration.relations
                for (const [relation, targets] of Object.entries(relations)) {
                    const relationType = relationTypes.get(relation)
                    if (relationType) link(entityId, "relationType", relationType)
                    for (const target of targets ?? []) {
                        const targetEntity = resolveTarget(target)
                        if (targetEntity) link(entityId, relation, targetEntity)
                    }
                }
            }
            for (const [layer, declaration] of Object.entries(component.declarations)) {
                const layerId = identity.layer(component.id, layer)
                link(id, "contains", layerId)
                for (const reference of declaration.semantics?.concepts ?? []) {
                    const concept = identity.conceptReference(reference)
                    link(layerId, "represents", identity.concept(concept.domain, concept.name))
                }
                for (const name of Object.keys(declaration.semantics?.capabilities ?? {})) {
                    link(layerId, "providesCapability", identity.layerCapability(component.id, layer, name))
                }
            }
        }
        for (const instance of snapshot.instances) {
            const id = identity.instance(instance.id)
            link(id, "instanceOf", identity.class(instance.classId))
            if (instance.ownerId) link(identity.instance(instance.ownerId), "owns", id)
        }
    }

    snapshot() {
        const ordered = values => Object.freeze([...values].sort((a, b) => {
            const left = JSON.stringify(a), right = JSON.stringify(b)
            return left < right ? -1 : left > right ? 1 : 0
        }))
        return Object.freeze({nodes: ordered(this.#nodes.values()), edges: ordered(this.#edges.values())})
    }
}
