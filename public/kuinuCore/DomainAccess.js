// Domain access policies are relative to the target module's domain.
export function normalizeAccess(access = {}) {
    if (!access || typeof access !== "object" || Array.isArray(access)) throw new Error("Registry | invalid access policy")
    const scopes = ["self", "descendants", "ancestors", "branch", "global", "explicit"]
    for (const key of Object.keys(access)) {
        if (!["instantiate", "receiveIntents"].includes(key)) throw new Error("Registry | unknown access operation: " + key)
    }
    const normalize = policy => {
        if (typeof policy === "string" && scopes.includes(policy) && policy !== "explicit") return policy
        if (policy && policy.scope === "explicit" && Array.isArray(policy.domains) &&
            policy.domains.length && policy.domains.every(domain => typeof domain === "string" && /^kuinu(?:\\.[^.\\s]+)*$/.test(domain)) &&
            Object.keys(policy).every(key => ["scope", "domains"].includes(key))) {
            return Object.freeze({scope: "explicit", domains: Object.freeze([...new Set(policy.domains)])})
        }
        throw new Error("Registry | invalid domain access scope")
    }
    return Object.freeze({
        instantiate: normalize(Object.hasOwn(access, "instantiate") ? access.instantiate : "self"),
        receiveIntents: normalize(Object.hasOwn(access, "receiveIntents") ? access.receiveIntents : "self")
    })
}

export function allowsDomainAccess({sourceDomain, targetDomain, policy}) {
    const valid = domain => typeof domain === "string" && /^kuinu(?:\\.[^.\\s]+)*$/.test(domain)
    if (!valid(sourceDomain) || !valid(targetDomain)) return false
    const within = (domain, ancestor) => domain === ancestor || domain.startsWith(ancestor + ".")
    switch (policy) {
        case "self": return sourceDomain === targetDomain
        case "descendants": return within(sourceDomain, targetDomain)
        case "ancestors": return within(targetDomain, sourceDomain)
        case "branch": return within(sourceDomain, targetDomain.split(".").slice(0, -1).join(".") || "kuinu")
        case "global": return true
        default: return policy?.scope === "explicit" && Array.isArray(policy.domains) && policy.domains.includes(sourceDomain)
    }
}
