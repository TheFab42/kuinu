// Pure composition planning. Does not instantiate or grant authorization.
export class CompositionDeclaration {
    static validate(composition = {}, subscriptions = {}) {
        const record = value => value !== null && typeof value === "object" && !Array.isArray(value)
        const fail = message => {throw new Error("CompositionDeclaration | " + message)}
        if (!record(composition) || !record(subscriptions)) fail("expected records")
        for (const [name, member] of Object.entries(composition)) {
            if (!name.trim() || !record(member) || typeof member.entity !== "string" || !member.entity.trim()) fail("invalid member: " + name)
            this.bounds(member.cardinality)
        }
        for (const [name, subscription] of Object.entries(subscriptions)) {
            if (!record(subscription) || !record(subscription.target) ||
                !Object.hasOwn(composition, subscription.target.composition)) fail("unknown composition target: " + name)
            for (const direction of ["inbound", "outbound"]) {
                const intents = subscription[direction] ?? []
                if (!Array.isArray(intents) || intents.some(intent => typeof intent !== "string" || !intent.trim()) ||
                    new Set(intents).size !== intents.length) fail("invalid intents: " + name)
            }
        }
    }

    static bounds(cardinality) {
        if (typeof cardinality !== "string" || !/^(0|[1-9][0-9]*)(\.\.(0|[1-9][0-9]*|n))?$/.test(cardinality)) throw new Error("CompositionDeclaration | invalid cardinality")
        const [lower, upper = lower] = cardinality.split("..")
        const min = Number(lower), max = upper === "n" ? Infinity : Number(upper)
        if (!Number.isSafeInteger(min) || (max !== Infinity && !Number.isSafeInteger(max)) || max < min) throw new Error("CompositionDeclaration | invalid cardinality bounds")
        return {min, max}
    }

    static validateCount(cardinality, count) {
        if (!Number.isSafeInteger(count) || count < 0) throw new Error("CompositionDeclaration | invalid count")
        const bounds = this.bounds(cardinality)
        if (count < bounds.min || count > bounds.max) {
            throw new Error("CompositionDeclaration | cardinality exceeded")
        }
        return bounds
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
