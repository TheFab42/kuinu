/**
 * @kuinuComponent
 * @name SubscriptionDeclaration
 * @file public/kuinuCore/SubscriptionDeclaration.js
 * @purpose
 * Normalize declared communication subscriptions.
 * @responsibilities
 * - Validate subscription target, scope, direction and intent names
 * @interfaces
 * - LayerDeclaration and Messenger: normalized subscription declarations
 * @architecturalContext
 * A declaration does not itself authorize or establish communication.
 * @internalStructure
 * - Subscription validation and normalization
 */
export class SubscriptionDeclaration {
    static declaration = {
        "identity": {
            "id": "SubscriptionDeclaration",
            "name": "SubscriptionDeclaration",
            "type": "Infrastructure"
        },
        "semantics": {
            "purpose": "Normalize intended communication",
            "description": "Validates target references, scope, direction and intent lists; declaration does not itself authorize or establish communication."
        },
        "properties": {},
        "relations": {
            "normalizes": [
                "declaration"
            ],
            "distinguishesFrom": [
                "authorization"
            ]
        }
    }

    static normalize(declarations = {}) {
        if (!declarations || typeof declarations !== "object" || Array.isArray(declarations)) {
            throw new Error("SubscriptionDeclaration | declarations must be a record")
        }
        const normalized = {}
        for (const [name, source] of Object.entries(declarations)) {
            if (!name.trim() || !source || typeof source !== "object" || Array.isArray(source)) {
                throw new Error("SubscriptionDeclaration | invalid declaration: " + name)
            }
            if (!source.target || typeof source.target !== "object" || Array.isArray(source.target)) {
                throw new Error("SubscriptionDeclaration | missing target: " + name)
            }
            const targetKeys = Object.keys(source.target).filter(key =>
                ["composition", "entity", "instance"].includes(key))
            if (targetKeys.length !== 1) throw new Error("SubscriptionDeclaration | exactly one target reference required: " + name)
            const reference = targetKeys[0]
            if (typeof source.target[reference] !== "string" || !source.target[reference].trim()) {
                throw new Error("SubscriptionDeclaration | invalid target reference: " + name)
            }

            const scope = source.scope ?? (Object.hasOwn(source.target, "composition") ? "owned" : undefined)
            if (!["owned", "descendants", "instance", "context"].includes(scope)) {
                throw new Error("SubscriptionDeclaration | invalid scope: " + name)
            }

            let direction
            let intents
            if (source.direction !== undefined) {
                direction = source.direction
                intents = source.intents
            } else if (Object.hasOwn(source, "inbound") || Object.hasOwn(source, "outbound")) {
                const inbound = source.inbound ?? []
                const outbound = source.outbound ?? []
                if (inbound.length && outbound.length) throw new Error("SubscriptionDeclaration | mutual declarations are not implicit: " + name)
                if (inbound.length) { direction = "inbound"; intents = inbound }
                else { direction = "outbound"; intents = outbound }
            } else {
                throw new Error("SubscriptionDeclaration | missing communication direction: " + name)
            }
            if (!["inbound", "outbound"].includes(direction)) {
                throw new Error("SubscriptionDeclaration | invalid communication direction: " + name)
            }
            if (!Array.isArray(intents) || !intents.length ||
                intents.some(intent => typeof intent !== "string" || !intent.trim()) ||
                new Set(intents).size !== intents.length) {
                throw new Error("SubscriptionDeclaration | invalid intents: " + name)
            }
            normalized[name] = Object.freeze({
                name,
                target: Object.freeze({[reference]: source.target[reference]}),
                scope,
                direction,
                intents: Object.freeze([...intents])
            })
        }
        return Object.freeze(normalized)
    }

    static validate(declarations, composition = {}) {
        const normalized = this.normalize(declarations)
        for (const declaration of Object.values(normalized)) {
            if (declaration.target.composition !== undefined &&
                !Object.hasOwn(composition, declaration.target.composition)) {
                throw new Error("SubscriptionDeclaration | unresolved composition target: " + declaration.target.composition)
            }
        }
        return normalized
    }
}
