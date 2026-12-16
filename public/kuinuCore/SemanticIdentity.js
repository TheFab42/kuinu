/**
 * @kuinuComponent
 * @name SemanticIdentity
 * @file public/kuinuCore/SemanticIdentity.js
 * @purpose
 * Construct and validate typed semantic graph identifiers.
 * @responsibilities
 * - Preserve distinct entity, registration and runtime namespaces
 * - Parse and validate concept and entity references
 * @interfaces
 * - Registry and semantic graph: canonical identifier construction
 * @architecturalContext
 * An identifier does not grant access to its referenced entity.
 * @internalStructure
 * - Identifier validation and typed key encoding
 * - Semantic reference parsing
 */
// Typed graph keys preserve registry identifiers without conflating namespaces.
const local = value => {
    if (typeof value !== "string" || !value || /[.:\s]/.test(value) ||
        ["__proto__", "constructor", "prototype"].includes(value)) throw new Error("Invalid semantic name")
    return value
}
const domain = value => {
    if (typeof value !== "string" || value.split(".")[0] !== "kuinu") throw new Error("Invalid semantic domain")
    value.split(".").forEach(local)
    return value
}
const classId = value => {
    domain(value)
    if (!value.includes(".")) throw new Error("Invalid semantic class")
    return value
}
const opaque = value => {
    if (typeof value !== "string" || !value.trim()) throw new Error("Invalid runtime identity")
    return value
}
const key = (kind, ...parts) => JSON.stringify([kind, ...parts])
export const SemanticIdentity = Object.freeze({
    domain: id => key("domain", domain(id)),
    entity: id => {
        if (typeof id !== "string" || !/^[A-Za-z_$][A-Za-z0-9_$.-]*$/.test(id)) throw new Error("Invalid entity identity")
        return key("entity", id)
    },
    concept: (id, name) => key("concept", domain(id), local(name)),
    source: (id, name) => key("source", domain(id), local(name)),
    class: id => key("class", classId(id)),
    layer: (id, layer) => key("layer", classId(id), local(layer)),
    domainCapability: (id, name) => key("domainCapability", domain(id), local(name)),
    layerCapability: (id, layer, name) => key("layerCapability", classId(id), local(layer), local(name)),
    instance: id => key("instance", opaque(id)),
    conceptReference: reference => {
        if (typeof reference !== "string") throw new Error("Invalid concept reference")
        const parts = reference.split(":")
        if (parts.length !== 2) throw new Error("Invalid concept reference")
        return Object.freeze({domain: domain(parts[0]), name: local(parts[1])})
    },
    entityReference: reference => {
        if (typeof reference !== "string") throw new Error("Invalid entity reference")
        if (reference.includes(":")) {
            const parts = reference.split(":")
            if (parts.length !== 2) throw new Error("Invalid entity reference")
            return Object.freeze({domain: domain(parts[0]), name: local(parts[1]), qualified: true})
        }
        if (!/^[A-Za-z_$][A-Za-z0-9_$.-]*$/.test(reference)) throw new Error("Invalid entity reference")
        return Object.freeze({id: reference, qualified: false})
    }
})
