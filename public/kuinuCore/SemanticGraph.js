import { SemanticIdentity as identity } from "./SemanticIdentity.js"

// Internal projection only. Consumer access requires a separate authorization boundary.
export class SemanticGraph {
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
        for (const domain of snapshot.domains) {
            const id = identity.domain(domain.id)
            add(id, "domain", {qualifiedId: domain.id, metadata: domain.metadata, source: domain.source})
            for (const [name, concept] of Object.entries(domain.metadata?.knowledge?.concepts ?? {})) {
                add(identity.concept(domain.id, name), "concept", {name, declaration: concept})
            }
            for (const [name, capability] of Object.entries(domain.metadata?.semantics?.capabilities ?? {})) {
                add(identity.domainCapability(domain.id, name), "domainCapability", {name, declaration: capability})
            }
        }
        for (const component of snapshot.classes) {
            add(identity.class(component.id), "class", {qualifiedId: component.id, componentType: component.componentType ?? component.type})
            for (const [layer, declaration] of Object.entries(component.declarations)) {
                add(identity.layer(component.id, layer), "layer", {name: layer, declaration})
                for (const [name, capability] of Object.entries(declaration.semantics?.capabilities ?? {})) {
                    add(identity.layerCapability(component.id, layer, name), "layerCapability",
                        {name, declaration: capability, contract: declaration.intentContract.inbound[capability.intent]})
                }
            }
        }
        for (const instance of snapshot.instances) {
            add(identity.instance(instance.id), "instance", {runtimeId: instance.id, name: instance.name, lifecycle: instance.lifecycle})
        }
        for (const domain of snapshot.domains) {
            const id = identity.domain(domain.id)
            if (domain.parent) link(identity.domain(domain.parent), "contains", id)
            for (const [name, concept] of Object.entries(domain.metadata?.knowledge?.concepts ?? {})) {
                const conceptId = identity.concept(domain.id, name)
                link(id, "contains", conceptId)
                for (const relation of concept.relations ?? []) {
                    if (typeof relation.type !== "string" || !/^[a-z][a-zA-Z0-9]*$/.test(relation.type)) throw new Error("Invalid concept relation type")
                    const target = identity.conceptReference(relation.target)
                    link(conceptId, relation.type, identity.concept(target.domain, target.name))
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

    // Only for trusted infrastructure; this is not a discovery API.
    snapshot() {
        const ordered = values => Object.freeze([...values].sort((a, b) => {
            const left = JSON.stringify(a), right = JSON.stringify(b)
            return left < right ? -1 : left > right ? 1 : 0
        }))
        return Object.freeze({nodes: ordered(this.#nodes.values()), edges: ordered(this.#edges.values())})
    }
}
