// Static engineering knowledge navigation, not the Academy Entrance or an authorization decision.
const policyRegistration = "kuinu.development.learning:academyRefresherPolicy"

export function projectAcademyRefresher(role, catalog) {
    if (catalog.kind(role) !== "engineeringRole") return null
    // Historical revisions without the refresher policy retain their original Describe view.
    const policies = catalog.resolve(policyRegistration)
    if (!policies.length && !role.relations?.requiresRefresher) return null
    const issues = []
    const knowledge = new Map()
    const scopes = []
    const issue = (reference, reason) => issues.push({reference, reason})

    function exact(reference, expectedKind) {
        if (typeof reference !== "string" || !reference.trim()) {
            issue(reference, "invalidReference")
            return null
        }
        const matches = catalog.resolve(reference)
        if (matches.length !== 1) {
            issue(reference, matches.length ? "ambiguous" : "unresolved")
            return null
        }
        const entry = matches[0]
        if (expectedKind && catalog.kind(entry) !== expectedKind) {
            issue(reference, "expected " + expectedKind)
            return null
        }
        return entry
    }

    function include(reference, reason, expectedKind) {
        const entry = exact(reference, expectedKind)
        if (!entry) return null
        if (!entry.evidence?.file || !entry.registrations?.length) {
            issue(reference, "sourceProvenanceUnavailable")
            return null
        }
        let item = knowledge.get(entry.identity.id)
        if (item && !item.registrations.some(registration => entry.registrations.includes(registration))) {
            issue(reference, "ambiguous entity identity")
            return null
        }
        if (!item) {
            item = {...catalog.reference(entry), reasons: []}
            knowledge.set(entry.identity.id, item)
        }
        if (!item.reasons.includes(reason)) item.reasons.push(reason)
        return entry
    }

    function references(value, owner, label, allowEmpty = false) {
        if (!Array.isArray(value) || (!allowEmpty && !value.length) ||
            value.some(ref => typeof ref !== "string" || !ref) || new Set(value).size !== value.length) {
            issue(owner, "invalid " + label)
            return []
        }
        return value
    }

    const policy = include(policyRegistration, "assignment policy", "learningGuidance")
    if (policy?.properties?.trigger?.value !== "everyAssignment" ||
        policy?.properties?.graduationExemption?.value !== false) issue(policyRegistration, "invalid refresher policy")
    if (policy) for (const reference of references(policy.relations?.refersTo, policyRegistration, "policy knowledge")) {
        include(reference, policyRegistration)
    }
    const roleId = role.identity.id
    const pathways = references(role.relations?.requires, roleId, "required pathway")
    if (pathways.length !== 1) issue(roleId, "expected one required pathway")
    const path = pathways.length === 1 ? include(pathways[0], "role pathway", "learningPath") : null
    const moduleReferences = path ? references(path.properties?.moduleReferences?.value, path.identity.id, "ordered modules") : []
    if (path && JSON.stringify(path.relations?.requires) !== JSON.stringify(moduleReferences)) {
        issue(path.identity.id, "pathway prerequisite order differs from module references")
    }
    const completed = new Set()
    for (const reference of moduleReferences) {
        const module = include(reference, "pathway module", "learningModule")
        if (!module) continue
        const prerequisites = references(module.relations?.requires ?? [], reference, "module prerequisites", true)
        for (const prerequisite of prerequisites) if (!completed.has(prerequisite)) issue(prerequisite, "missing or out-of-order module prerequisite")
        completed.add(reference)
        for (const target of references(module.relations?.refersTo, reference, "module knowledge")) {
            include(target, reference)
        }
    }
    for (const reference of references(role.relations?.refersTo, roleId, "role knowledge")) {
        const entry = include(reference, "role knowledge")
        if (entry && catalog.kind(entry) === "learningSkill") {
            for (const prerequisite of references(entry.relations?.requires, reference, "skill prerequisites")) {
                if (!completed.has(prerequisite)) issue(prerequisite, "missing required skill module")
            }
        }
    }

    const registry = catalog.report.catalog
    // Enumerate the declared registry, not just available knowledge entries; missing
    // required declarations are blockers, not silently filtered from the projection.
    for (const scopeReference of references(role.relations?.requiresRefresher, roleId, "mandatory refresher scopes")) {
        const scope = include(scopeReference, "role refresher scope", "refresherScope")
        if (!scope) continue
        const selectors = scope.properties?.domainSelectors?.value
        scopes.push({reference: scopeReference, selectors, evidence: scope.evidence})
        if (!Array.isArray(selectors) || !selectors.length || !registry) {
            issue(scopeReference, "domain selectors or registry unavailable")
            continue
        }
        for (const selector of selectors) {
            if (!selector || typeof selector.domain !== "string" ||
                !["concept", "component"].includes(selector.kind) ||
                typeof selector.includeDescendants !== "boolean" ||
                Object.keys(selector).some(key => !["domain", "kind", "includeDescendants"].includes(key))) {
                issue(scopeReference, "invalid domain selector")
                continue
            }
            if (!registry.domains.some(domain => domain.id === selector.domain)) {
                issue(selector.domain, "unknown required domain")
                continue
            }
            const inScope = domainId => domainId === selector.domain ||
                (selector.includeDescendants && domainId.startsWith(selector.domain + "."))
            const domains = registry.domains.filter(domain => inScope(domain.id))
            const selected = selector.kind === "concept"
                ? domains.flatMap(domain => Object.keys(domain.concepts ?? {}).map(id => domain.id + ":" + id))
                : [...registry.modules, ...(registry.unavailableModules ?? [])].filter(module => inScope(module.domain)).map(module => module.id)
            if (!selected.length) issue(selector.domain, "empty required domain selection")
            for (const reference of [...new Set(selected)].sort()) {
                const entry = include(reference, scopeReference)
                if (entry && (selector.kind === "concept") !== (entry.identity.type === "Concept")) {
                    issue(reference, "wrong declaration type for selector")
                }
            }
        }
    }

    return {
        status: issues.length ? "unresolved" : "resolved",
        mandatory: true,
        trigger: "everyAssignment",
        graduationExemption: false,
        scopes,
        knowledge: [...knowledge.values()],
        issues,
        guidance: "Read each authoritative source at the current assignment revision. A resolved manifest proves neither consumption, currency after a revision change, authorization nor competence. Assignment-specific application context and exercises remain separate."
    }
}
