/**
 * @kuinuComponent
 * @name CompositionDeclaration
 * @file public/kuinuCore/CompositionDeclaration.js
 * @purpose
 * Validate and plan declared composition.
 * @responsibilities
 * - Validate members, cardinality and subscription references
 * - Resolve a unique registration for a named member
 * @interfaces
 * - ModuleRegistry: composition validation and planning
 * @architecturalContext
 * Planning does not instantiate components or grant authorization.
 * @internalStructure
 * - Composition validation and cardinality bounds
 * - Registration and subscription planning
 */
// Pure composition planning. Does not instantiate or grant authorization.
export class CompositionDeclaration {
    static declaration = {
        "identity": {
            "id": "CompositionDeclaration",
            "name": "CompositionDeclaration",
            "type": "Infrastructure"
        },
        "semantics": {
            "purpose": "Validate and plan composition",
            "description": "Checks named members, cardinality and subscription references; plans membership without instantiating or granting authority."
        },
        "properties": {},
        "relations": {
            "validates": [
                "composition",
                "cardinality"
            ],
            "distinguishesFrom": [
                "authorization"
            ]
        }
    }

    static validate(composition = {}, subscriptions = {}) {
        const record = value => value !== null && typeof value === "object" && !Array.isArray(value)
        const fail = message => {throw new Error("CompositionDeclaration | " + message)}
        if (!record(composition) || !record(subscriptions)) fail("expected records")
        for (const [name, member] of Object.entries(composition)) {
            if (!name.trim() || !record(member) || typeof member.entity !== "string" || !member.entity.trim()) fail("invalid member: " + name)
            this.bounds(member.cardinality)
        }
        for (const [name, subscription] of Object.entries(subscriptions)) {
            if (!record(subscription) || !record(subscription.target)) fail("invalid subscription: " + name)
            if (subscription.target.composition !== undefined &&
                !Object.hasOwn(composition, subscription.target.composition)) fail("unknown composition target: " + name)
            const intents = subscription.intents ?? [
                ...(subscription.inbound ?? []),
                ...(subscription.outbound ?? [])
            ]
            if (!Array.isArray(intents) || intents.some(intent => typeof intent !== "string" || !intent.trim()) ||
                new Set(intents).size !== intents.length) fail("invalid intents: " + name)
        }
    }

    static bounds(cardinality) {
        if (typeof cardinality !== "string" || !/^(0|[1-9][0-9]*)(\.\.(0|[1-9][0-9]*|n))?$/.test(cardinality)) throw new Error("CompositionDeclaration | invalid cardinality")
        const [lower, upper = lower] = cardinality.split("..")
        const min = Number(lower), max = upper === "n" ? Infinity : Number(upper)
        if (!Number.isSafeInteger(min) || (max !== Infinity && !Number.isSafeInteger(max)) || max < min) throw new Error("CompositionDeclaration | invalid cardinality bounds")
        return {min, max}
    }

    static plan({composition, subscriptions = {}, member, registrations, liveCount = 0, pendingCount = 0}) {
        this.validate(composition, subscriptions)
        if (!Object.hasOwn(composition, member)) throw new Error("CompositionDeclaration | unknown member: " + member)
        const definition = composition[member]
        if (![liveCount,pendingCount].every(count => Number.isSafeInteger(count) && count >= 0)) throw new Error("CompositionDeclaration | invalid count")
        if (liveCount + pendingCount >= this.bounds(definition.cardinality).max) throw new Error("CompositionDeclaration | cardinality exceeded: " + member)
        const candidates = registrations.filter(registration => registration.entity === definition.entity)
        if (candidates.length !== 1) throw new Error("CompositionDeclaration | missing or ambiguous registration: " + definition.entity)
        return {
            registration: candidates[0],
            subscriptions: Object.values(subscriptions).filter(subscription => subscription.target.composition === member)
        }
    }
}
