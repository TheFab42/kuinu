import { explainDiagnostic } from "./DiagnosticKnowledge.js"

const policies = new Set(["report-only", "blocking-corrections", "authorized-corrections"])
const path = value => typeof value === "string" ? value.replaceAll("\\", "/").replace(/^\.\//, "") : null
const list = (value, label) => {
    if (value === undefined) return []
    if (!Array.isArray(value) || value.some(item => typeof item !== "string" || !item.trim())) {
        throw new Error("Invalid perspective " + label)
    }
    return [...new Set(value)]
}
const record = (value, label) => {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Invalid perspective " + label)
    return value
}
const keys = (value, allowed, label) => {
    if (Object.keys(value).some(key => !allowed.includes(key))) throw new Error("Unknown perspective field in " + label)
}

function normalize(declaration, report) {
    record(declaration, "declaration")
    const assignment = declaration.assignment ?? declaration
    record(assignment, "assignment")
    if (!assignment.scope) throw new Error("Incomplete perspective scope")
    const scope = assignment.scope
    const authority = assignment.executionAuthority ?? assignment.authority ?? declaration.executionAuthority ?? declaration.authority
    if (!authority) throw new Error("Incomplete perspective execution authority")
    record(scope, "scope")
    record(authority, "execution authority")
    keys(scope, ["domains", "includeSubdomains", "components", "files"], "scope")
    keys(authority, ["implementation", "implementationComponents", "implementationDomains", "implementationFiles",
        "contractEvolution", "externalCorrection", "protected", "frameworkChanges"], "execution authority")
    const external = authority.externalCorrection ?? {}
    record(external, "external correction policy")
    keys(external, ["policy", "delegatedDomains", "delegatedComponents", "delegatedParticipants", "delegatedFiles",
        "authorizedDomains", "authorizedComponents", "authorizedParticipants", "authorizedFiles"], "external correction policy")
    const policy = external.policy ?? "report-only"
    if (!policies.has(policy)) throw new Error("Invalid perspective external correction policy")
    const implementationDeclaration = authority.implementation
    if (typeof implementationDeclaration !== "boolean" && !Array.isArray(implementationDeclaration)) {
        throw new Error("Invalid perspective implementation authority")
    }
    const modules = [...(report.catalog?.modules ?? []), ...(report.catalog?.unavailableModules ?? [])]
    const domainIds = new Set((report.catalog?.domains ?? []).map(domain => domain.id))
    const moduleReferences = (references, label) => references.map(reference => {
        if (modules.some(module => module.id === reference)) return reference
        const participant = (declaration.participants ?? []).find(item => item.id === reference)
        const className = participant?.registration?.split(".").at(-1) ?? reference
        const matches = modules.filter(module => module.className === className)
        if (matches.length !== 1) throw new Error("Unresolved or ambiguous perspective " + label + ": " + reference)
        return matches[0].id
    })
    const participantReferences = (references, label) => references.map(reference =>
        domainIds.has(reference) ? reference : moduleReferences([reference], label)[0])
    const subdomains = scope.includeSubdomains ?? false
    if (typeof subdomains !== "boolean") throw new Error("Invalid perspective subdomain scope")
    const evolutionDeclaration = authority.contractEvolution ?? {}
    const evolution = Array.isArray(evolutionDeclaration)
        ? {
            domains: [],
            components: moduleReferences(evolutionDeclaration.map(item => item.participant), "contract evolution participant"),
            files: evolutionDeclaration.map(item => item.path)
        }
        : evolutionDeclaration
    record(evolution, "contract evolution authority")
    keys(evolution, ["domains", "components", "files"], "contract evolution authority")
    const objective = assignment.objective && typeof assignment.objective === "object"
        ? assignment.objective : {}
    if (Array.isArray(assignment.objective) || assignment.objective === null) record(objective, "objective")
    const scopeDomains = list(scope.domains, "domains")
    const scopeComponents = moduleReferences(list(scope.components, "components"), "scoped component")
    const scopeFiles = list(scope.files, "files").map(path)
    if (!scopeDomains.length && !scopeComponents.length && !scopeFiles.length) throw new Error("Incomplete perspective scope")
    const externalCorrection = {
        policy,
        delegatedDomains: list(external.delegatedDomains, "delegated domains"),
        delegatedComponents: moduleReferences([
            ...list(external.delegatedComponents, "delegated components"),
            ...list(external.delegatedParticipants, "delegated participants")
        ], "delegated component"),
        delegatedFiles: list(external.delegatedFiles, "delegated files").map(path),
        authorizedDomains: list(external.authorizedDomains, "additional authorized domains"),
        authorizedComponents: moduleReferences([
            ...list(external.authorizedComponents, "additional authorized components"),
            ...list(external.authorizedParticipants, "additional authorized participants")
        ], "additional authorized component"),
        authorizedFiles: list(external.authorizedFiles, "additional authorized files").map(path)
    }
    const delegated = externalCorrection.delegatedDomains.length + externalCorrection.delegatedComponents.length +
        externalCorrection.delegatedFiles.length
    const authorized = externalCorrection.authorizedDomains.length + externalCorrection.authorizedComponents.length +
        externalCorrection.authorizedFiles.length
    if (policy === "report-only" && (delegated || authorized)) throw new Error("Report-only perspective cannot grant external correction")
    if (policy === "blocking-corrections" && !delegated) throw new Error("Blocking corrections require explicit delegated authority")
    if (policy === "authorized-corrections" && !authorized) throw new Error("Authorized corrections require explicit additional authority")
    return {
        id: assignment.id ?? null,
        scope: {
            domains: scopeDomains,
            includeSubdomains: subdomains,
            components: scopeComponents,
            files: scopeFiles
        },
        authority: {
            implementation: typeof implementationDeclaration === "boolean" ? implementationDeclaration : implementationDeclaration.length > 0,
            implementationComponents: Array.isArray(implementationDeclaration)
                ? moduleReferences(implementationDeclaration, "implementation participant")
                : moduleReferences(list(authority.implementationComponents, "implementation components"), "implementation component"),
            implementationDomains: list(authority.implementationDomains, "implementation domains"),
            implementationFiles: list(authority.implementationFiles, "implementation files").map(path),
            contractEvolution: {
                domains: list(evolution.domains, "contract evolution domains"),
                components: moduleReferences(list(evolution.components, "contract evolution components"), "contract evolution component"),
                files: list(evolution.files, "contract evolution files").map(path)
            },
            externalCorrection
        },
        requiredParticipants: participantReferences(list(assignment.requiredParticipants ?? objective.requiredParticipants,
            "required participants"), "required participant")
    }
}

function domainInScope(domain, scope) {
    return scope.domains.some(allowed => domain === allowed ||
        scope.includeSubdomains && domain.startsWith(allowed + "."))
}

function explicitlyAllowed(entity, external) {
    if (external.policy === "report-only") return false
    const domains = external.policy === "blocking-corrections"
        ? external.delegatedDomains
        : external.authorizedDomains
    const components = external.policy === "blocking-corrections"
        ? external.delegatedComponents
        : external.authorizedComponents
    const files = external.policy === "blocking-corrections"
        ? external.delegatedFiles
        : external.authorizedFiles
    return components.includes(entity.id) || files.includes(path(entity.file)) || domains.some(domain =>
        entity.domain === domain || entity.domain.startsWith(domain + "."))
}

function collectParticipants(finding, modulesById, modulesByFile, domains) {
    const fields = [finding.provider, finding.consumer, finding.owner, finding.moduleId,
        finding.evidence?.moduleId, finding.evidence?.classId, finding.evidence?.domainId]
    const ids = new Set()
    const affectedDomains = new Set()
    for (const field of fields) {
        if (typeof field !== "string") continue
        if (modulesById.has(field)) ids.add(field)
        else if (domains.has(field)) affectedDomains.add(field)
    }
    const file = path(finding.evidence?.file)
    if (file) for (const module of modulesByFile.get(file) ?? []) ids.add(module.id)
    if (typeof finding.relationship === "string") {
        try {
            const relationship = JSON.parse(finding.relationship)
            const visit = value => {
                if (typeof value === "string" && modulesById.has(value)) ids.add(value)
                else if (Array.isArray(value)) value.forEach(visit)
                else if (value && typeof value === "object") Object.values(value).forEach(visit)
            }
            visit(relationship)
        } catch {}
    }
    return [
        ...[...ids].map(id => modulesById.get(id)),
        ...[...affectedDomains].map(id => ({id, domain: id, file: null}))
    ]
}

export function applyEngineeringPerspective(report, declaration) {
    let perspective
    try {
        perspective = normalize(declaration, report)
        const modules = [...(report.catalog?.modules ?? []), ...(report.catalog?.unavailableModules ?? [])]
        const moduleIds = new Set(modules.map(module => module.id))
        const domains = new Set((report.catalog?.domains ?? []).map(domain => domain.id))
        const references = [
            ...perspective.scope.domains,
            ...perspective.authority.contractEvolution.domains,
            ...perspective.authority.externalCorrection.delegatedDomains,
            ...perspective.authority.externalCorrection.authorizedDomains,
            ...perspective.authority.implementationDomains,
            ...perspective.requiredParticipants
        ]
        for (const reference of references) {
            if (!domains.has(reference) && !moduleIds.has(reference)) {
                throw new Error("Unresolved perspective participant: " + reference)
            }
        }
        const componentReferences = [
            ...perspective.scope.components,
            ...perspective.authority.contractEvolution.components,
            ...perspective.authority.externalCorrection.delegatedComponents,
            ...perspective.authority.externalCorrection.authorizedComponents,
            ...perspective.authority.implementationComponents
        ]
        for (const reference of componentReferences) {
            if (!moduleIds.has(reference)) throw new Error("Unresolved perspective component: " + reference)
        }
    } catch (error) {
        const findings = report.diagnostics.findings.map(finding => ({
            ...finding,
            responsibility: {classification: "indeterminate", actionable: false, reason: error.message}
        }))
        findings.push({
            code: "KPA-PERSPECTIVE",
            status: "indeterminate",
            message: error.message,
            evidence: {source: "engineering perspective"}
        })
        return {
            ...report,
            diagnostics: {summary: summarize(findings), findings},
            perspective: {status: "indeterminate", errors: [error.message]}
        }
    }

    const modules = [...(report.catalog?.modules ?? []), ...(report.catalog?.unavailableModules ?? [])]
    const modulesById = new Map(modules.map(module => [module.id, module]))
    const modulesByFile = new Map()
    for (const module of modules) {
        const file = path(module.file)
        if (file) {
            if (!modulesByFile.has(file)) modulesByFile.set(file, [])
            modulesByFile.get(file).push(module)
        }
    }
    const domains = new Set((report.catalog?.domains ?? []).map(domain => domain.id))
    const findings = report.diagnostics.findings.map(finding => {
        const participants = collectParticipants(finding, modulesById, modulesByFile, domains)
        const scoped = participants.filter(entity =>
            perspective.scope.components.includes(entity.id) ||
            perspective.scope.files.includes(path(entity.file)) ||
            domainInScope(entity.domain, perspective.scope))
        const external = participants.filter(entity => !scoped.includes(entity))
        const objectiveDependency = participants.some(entity =>
            perspective.requiredParticipants.includes(entity.id) ||
            perspective.requiredParticipants.includes(entity.domain))
        const explicitlyAuthorizedExternal = external.filter(entity =>
            perspective.authority.externalCorrection.policy === "authorized-corrections" &&
            explicitlyAllowed(entity, perspective.authority.externalCorrection))
        let classification
        if (finding.status === "indeterminate" || participants.length === 0) {
            classification = "indeterminate"
        } else if (scoped.length && external.length) {
            classification = finding.status === "incompatible" ? "integration-defect" : "integration-finding"
        } else if (scoped.length) {
            classification = finding.status === "incompatible" ? "in-scope-defect" : "in-scope-finding"
        } else if (objectiveDependency) {
            classification = finding.status === "incompatible" ? "external-blocker" : "external-dependency-finding"
        } else if (finding.status === "incompatible" && explicitlyAuthorizedExternal.length) {
            classification = "authorized-external-defect"
        } else {
            classification = finding.status === "incompatible" ? "unrelated-external-defect" : "informational"
        }
        const correctionCandidates = classification === "external-blocker" || classification === "integration-defect"
            ? external
            : classification === "in-scope-defect" ? scoped : explicitlyAuthorizedExternal
        const externallyAuthorized = correctionCandidates.some(entity => explicitlyAllowed(entity, perspective.authority.externalCorrection))
        const implementationAuthorized = scoped.some(entity =>
            perspective.authority.implementation &&
            (!perspective.authority.implementationComponents.length ||
                perspective.authority.implementationComponents.includes(entity.id)) ||
            perspective.authority.implementationDomains.includes(entity.domain) ||
            perspective.authority.implementationFiles.includes(path(entity.file)))
        const evolution = perspective.authority.contractEvolution
        const contractEvolutionAuthorized = participants.some(entity =>
            evolution.components.includes(entity.id) ||
            evolution.domains.includes(entity.domain) ||
            evolution.files.includes(path(entity.file)))
        const actionable = finding.status === "incompatible" &&
            (classification === "in-scope-defect" && implementationAuthorized ||
                classification === "integration-defect" && (implementationAuthorized || externallyAuthorized) ||
                classification === "external-blocker" && externallyAuthorized ||
                classification === "authorized-external-defect" && externallyAuthorized)
        return {
            ...finding,
            responsibility: {
                classification,
                actionable: Boolean(actionable),
                implementationAuthorized,
                contractEvolutionAuthorized,
                participants: participants.map(({id, domain}) => ({id, domain})),
                reason: classification === "external-blocker" && !externallyAuthorized
                    ? "The objective depends on this participant, but external correction authority is not granted."
                    : classification === "unrelated-external-defect"
                        ? "Report this external defect; it is outside the objective and correction scope."
                        : classification === "indeterminate"
                            ? "Perspective attribution is incomplete; preserve the architectural finding and investigate."
                            : undefined
            }
        }
    })
    const guidance = {}
    for (const identity of ["executionAuthorization", "kpaFindingSemantics", "diagnosticWorkflow"]) {
        const entry = report.knowledgeEntries?.find(item => item.identity?.id === identity)
        if (entry) guidance[identity] = {identity: entry.identity, semantics: entry.semantics}
    }
    return {
        ...report,
        diagnostics: {summary: summarize(findings), findings},
        perspective: {
            status: "resolved",
            id: perspective.id,
            scope: perspective.scope,
            authority: perspective.authority,
            requiredParticipants: perspective.requiredParticipants,
            guidance
        }
    }
}

export function agentPerspectiveView(report) {
    if (report.perspective?.status !== "resolved") {
        return {
            schemaVersion: report.schemaVersion,
            mode: "agentPerspective",
            perspective: report.perspective ?? {status: "indeterminate"},
            architecturalSummary: report.diagnostics.summary,
            indeterminateAssessments: compactSection(report.diagnostics.findings.filter(
                f => f.responsibility?.classification === "indeterminate"))
        }
    }
    const findings = report.diagnostics.findings
    const actionableCorrections = findings.filter(f => f.responsibility?.actionable)
    const externalBlockers = findings.filter(f => f.responsibility?.classification === "external-blocker")
    const unrelatedExternalDefects = findings.filter(f =>
        f.responsibility?.classification === "unrelated-external-defect")
    const inScopeFindings = findings.filter(f =>
        ["in-scope-defect", "in-scope-finding"].includes(f.responsibility?.classification))
    const informationalFindings = findings.filter(f =>
        ["informational", "external-dependency-finding"].includes(f.responsibility?.classification))
    const indeterminateAssessments = findings.filter(f => f.responsibility?.classification === "indeterminate")
    const integrationFindings = findings.filter(f =>
        ["integration-defect", "integration-finding"].includes(f.responsibility?.classification))
    const explanations = [...new Set([...actionableCorrections, ...externalBlockers].map(f => f.code))]
        .map(code => explainDiagnostic(report, code))
    return {
        schemaVersion: report.schemaVersion,
        revision: report.revision,
        mode: "agentPerspective",
        perspective: report.perspective,
        architecturalSummary: report.diagnostics.summary,
        actionableCorrections: compactSection(actionableCorrections),
        integrationFindings: compactSection(integrationFindings),
        externalBlockers: compactSection(externalBlockers),
        unrelatedExternalDefects: compactSection(unrelatedExternalDefects),
        inScopeFindings: compactSection(inScopeFindings),
        informationalFindings: compactSection(informationalFindings),
        indeterminateAssessments: compactSection(indeterminateAssessments),
        explanations
    }
}

function compactSection(findings) {
    const limit = 20
    return {
        count: findings.length,
        findings: findings.slice(0, limit).map(compactFinding),
        omitted: Math.max(0, findings.length - limit)
    }
}

function compactFinding(finding) {
    return {
        code: finding.code,
        message: finding.message,
        status: finding.status,
        classification: finding.responsibility?.classification,
        actionable: finding.responsibility?.actionable ?? false,
        implementationAuthorized: finding.responsibility?.implementationAuthorized ?? false,
        contractEvolutionAuthorized: finding.responsibility?.contractEvolutionAuthorized ?? false,
        participants: finding.responsibility?.participants ?? [],
        source: finding.evidence?.source ?? finding.evidence?.file ?? null,
        domain: finding.evidence?.domainId ?? null,
        line: finding.evidence?.line ?? null,
        reason: finding.responsibility?.reason
    }
}

function summarize(findings) {
    const result = {compatible: 0, incompatible: 0, indeterminate: 0}
    for (const finding of findings) result[finding.status]++
    return result
}
