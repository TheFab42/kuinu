/**
 * @kuinuComponent
 * @name EntityDeclaration
 * @file public/kuinuCore/EntityDeclaration.js
 * @purpose
 * Validate common entity metadata.
 * @responsibilities
 * - Validate identities, properties and relation references
 * - Distinguish concept and executable declarations
 * @interfaces
 * - ModuleRegistry: entity declaration validation
 * - DeclarationConstraints: supported sections
 * @architecturalContext
 * Entity metadata does not grant execution or discovery authority.
 * @internalStructure
 * - Identity, section, relationship and property checks
 */
import { DeclarationConstraints } from "./DeclarationConstraints.js"
// Common entity metadata, independent of executable layer fulfillment.
export class EntityDeclaration {
    static declaration = {
        "identity": {
            "id": "EntityDeclaration",
            "name": "EntityDeclaration",
            "type": "Infrastructure"
        },
        "semantics": {
            "purpose": "Validate common entity metadata",
            "description": "Checks identity, semantic sections, property definitions and relation references; concepts cannot declare executable layers."
        },
        "properties": {},
        "relations": {
            "validates": [
                "entity",
                "identity",
                "property",
                "relation"
            ]
        }
    }

    static validate(declaration, {concept = false} = {}) {
        const record = value => value !== null && typeof value === "object" && !Array.isArray(value)
        const fail = message => { throw new Error("EntityDeclaration | " + message) }
        if (!record(declaration)) fail("expected declaration")
        for (const key of Object.keys(declaration)) {
            if (!DeclarationConstraints.entity.includes(key)) fail("unknown section: " + key)
        }
        const identity = declaration.identity
        if (!record(identity) || typeof identity.id !== "string" ||
            !/^[A-Za-z_$][A-Za-z0-9_$.-]*$/.test(identity.id) ||
            typeof identity.name !== "string" || !identity.name.trim() ||
            typeof identity.type !== "string" || !identity.type.trim()) fail("invalid identity")
        if (concept !== (identity.type === "Concept")) fail("identity type does not match registration")
        for (const key of ["semantics", "properties", "relations", "layer"]) {
            if (Object.hasOwn(declaration, key) && !record(declaration[key])) fail("invalid " + key)
        }
        if (concept && Object.hasOwn(declaration, "layer")) fail("concept cannot declare executable layer")
        for (const [relation, targets] of Object.entries(declaration.relations ?? {})) {
            if (!relation.trim() || !Array.isArray(targets) ||
                targets.some(target => typeof target !== "string" ||
                    !/^(?:[A-Za-z_$][A-Za-z0-9_$.-]*|kuinu(?:[.][A-Za-z_$][A-Za-z0-9_$]*)*:[A-Za-z_$][A-Za-z0-9_$.-]*)$/.test(target)) ||
                new Set(targets).size !== targets.length) fail("invalid relation: " + relation)
        }
        for (const [name, property] of Object.entries(declaration.properties ?? {})) {
            if (!name.trim() || !record(property) ||
                (property.dataType !== undefined &&
                    (typeof property.dataType !== "string" || !property.dataType.trim())) ||
                (property.resolve !== undefined &&
                    (!Array.isArray(property.resolve) || property.resolve.some(method =>
                        !record(method) || typeof method.method !== "string" ||
                        !method.method.trim())))) fail("invalid property: " + name)
        }
        return declaration
    }
}
