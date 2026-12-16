import test from "node:test"
import assert from "node:assert/strict"
import {agentPerspectiveView, applyEngineeringPerspective} from "../../tools/kpa/engine/EngineeringPerspective.js"
import {compareReports} from "../../tools/kpa/engine/ReportComparison.js"

const report = findings => ({
    schemaVersion: 1,
    scope: {class: null},
    coverage: {checks: findings.length},
    catalog: {
        domains: ["kuinu.pizza", "kuinu.shared", "kuinu.unrelated"].map(id => ({id})),
        modules: [
            {id: "kuinu.pizza.Ordering", domain: "kuinu.pizza", file: "public/pizza/Ordering.js"},
            {id: "kuinu.shared.Payments", domain: "kuinu.shared", file: "public/shared/Payments.js"},
            {id: "kuinu.unrelated.Legacy", domain: "kuinu.unrelated", file: "public/unrelated/Legacy.js"}
        ]
    },
    diagnostics: {summary: {compatible: 0, incompatible: findings.length, indeterminate: 0}, findings},
    knowledgeEntries: [
        {identity: {id: "executionAuthorization"}, semantics: {description: "scope and authority"}},
        {identity: {id: "kpaFindingSemantics"}, semantics: {description: "architectural validity"}}
    ]
})
const perspective = {
    assignment: {
        id: "pizza-work",
        scope: {domains: ["kuinu.pizza"], includeSubdomains: true, components: [], files: []},
        executionAuthority: {
            implementation: true,
            contractEvolution: {components: ["kuinu.pizza.Ordering"]},
            externalCorrection: {policy: "report-only"}
        },
        objective: {requiredParticipants: ["kuinu.shared.Payments"]}
    }
}
const finding = (moduleId, status = "incompatible", other = {}) => ({
    code: "KPA-TEST",
    message: "test finding",
    status,
    evidence: {moduleId},
    ...other
})

test("perspective classifies responsibility without changing architectural status", () => {
    const raw = report([
        finding("kuinu.pizza.Ordering"),
        finding("kuinu.pizza.Ordering", "incompatible", {consumer: "kuinu.shared.Payments"}),
        finding("kuinu.shared.Payments"),
        finding("kuinu.unrelated.Legacy"),
        {code: "KPA-TEST", message: "unknown", status: "indeterminate", evidence: {file: "not-indexed.js"}}
    ])
    const result = applyEngineeringPerspective(raw, perspective)
    const classifications = result.diagnostics.findings.map(item => item.responsibility.classification)
    assert.deepEqual(classifications, [
        "in-scope-defect", "integration-defect", "external-blocker",
        "unrelated-external-defect", "indeterminate"
    ])
    assert.deepEqual(result.diagnostics.findings.map(item => item.status), raw.diagnostics.findings.map(item => item.status))
    assert.equal(result.diagnostics.findings[0].responsibility.actionable, true)
    assert.equal(result.diagnostics.findings[2].responsibility.actionable, false)
    assert.equal(result.diagnostics.findings[0].responsibility.contractEvolutionAuthorized, true)
    assert.equal(result.perspective.guidance.executionAuthorization.semantics.description, "scope and authority")
    const agent = agentPerspectiveView(result)
    assert.equal(agent.actionableCorrections.count, 2)
    assert.equal(agent.externalBlockers.count, 1)
    assert.equal(agent.indeterminateAssessments.count, 1)
})

test("external correction is granted only for explicit delegated or authorized targets", () => {
    const raw = report([finding("kuinu.shared.Payments"), finding("kuinu.unrelated.Legacy")])
    const blocking = structuredClone(perspective)
    blocking.assignment.executionAuthority.externalCorrection = {
        policy: "blocking-corrections",
        delegatedComponents: ["kuinu.shared.Payments"]
    }
    const blocked = applyEngineeringPerspective(raw, blocking)
    assert.equal(blocked.diagnostics.findings[0].responsibility.actionable, true)
    assert.equal(blocked.diagnostics.findings[1].responsibility.actionable, false)

    const authorized = structuredClone(perspective)
    authorized.assignment.executionAuthority.externalCorrection = {
        policy: "authorized-corrections",
        authorizedDomains: ["kuinu.unrelated"]
    }
    const result = applyEngineeringPerspective(raw, authorized)
    assert.equal(result.diagnostics.findings[0].responsibility.actionable, false)
    assert.equal(result.diagnostics.findings[1].responsibility.classification, "authorized-external-defect")
    assert.equal(result.diagnostics.findings[1].responsibility.actionable, true)
})

test("implementation authority cannot extend beyond the declared engineering scope", () => {
    const raw = report([finding("kuinu.unrelated.Legacy")])
    const declaration = structuredClone(perspective)
    declaration.assignment.executionAuthority.implementation = false
    declaration.assignment.executionAuthority.implementationDomains = ["kuinu.unrelated"]
    const result = applyEngineeringPerspective(raw, declaration)
    assert.equal(result.diagnostics.findings[0].responsibility.implementationAuthorized, false)
    assert.equal(result.diagnostics.findings[0].responsibility.actionable, false)
})

test("parallel engineering acceptance preserves Pizza, Runtime Explorer and Academy responsibility", () => {
    const integrated = {
        ...report([
            finding("kuinu.webPage.frameworkDocumentation.PizzaOrderingOrchestrator"),
            finding("kuinu.runtimeExplorer.RuntimeGraphIC", "compatible"),
            {code: "KPA-TEST", message: "Academy knowledge defect", status: "incompatible",
                evidence: {domainId: "kuinu.development.learning"}}
        ]),
        catalog: {
            domains: ["kuinu.webPage.frameworkDocumentation", "kuinu.runtimeExplorer",
                "kuinu.development.learning"].map(id => ({id})),
            modules: [
                {id: "kuinu.webPage.frameworkDocumentation.PizzaOrderingOrchestrator",
                    domain: "kuinu.webPage.frameworkDocumentation", className: "PizzaOrderingOrchestrator",
                    file: "public/domains/webPage/frameworkDocumentation/PizzaOrderingOrchestrator.js"},
                {id: "kuinu.runtimeExplorer.RuntimeGraphIC", domain: "kuinu.runtimeExplorer",
                    className: "RuntimeGraphIC", file: "public/domains/runtimeExplorer/RuntimeGraphIC.js"}
            ]
        }
    }
    const assignment = {
        assignment: {
            scope: {domains: ["kuinu.webPage.frameworkDocumentation"], includeSubdomains: true,
                components: [], files: []},
            executionAuthority: {
                implementation: ["kuinu.webPage.frameworkDocumentation.PizzaOrderingOrchestrator"],
                contractEvolution: {},
                externalCorrection: {policy: "report-only"}
            },
            requiredParticipants: ["kuinu.runtimeExplorer.RuntimeGraphIC", "kuinu.development.learning"]
        }
    }
    const result = applyEngineeringPerspective(integrated, assignment)
    const agent = agentPerspectiveView(result)
    assert.equal(result.diagnostics.findings[0].responsibility.classification, "in-scope-defect")
    assert.equal(result.diagnostics.findings[0].responsibility.actionable, true)
    assert.equal(result.diagnostics.findings[1].responsibility.classification, "external-dependency-finding")
    assert.equal(result.diagnostics.findings[2].responsibility.classification, "external-blocker")
    assert.equal(result.diagnostics.findings[2].responsibility.actionable, false)
    assert.equal(agent.actionableCorrections.count, 1)
    assert.equal(agent.externalBlockers.count, 1)
    assert.ok(agent.informationalFindings.findings.some(item => item.participants.some(participant =>
        participant.id === "kuinu.runtimeExplorer.RuntimeGraphIC")))
})

test("agent perspective output bounds repeated findings and distinguishes compatible integration", () => {
    const raw = report(Array.from({length: 25}, () => ({
        ...finding("kuinu.pizza.Ordering", "compatible"),
        consumer: "kuinu.shared.Payments"
    })))
    const result = applyEngineeringPerspective(raw, perspective)
    assert.ok(result.diagnostics.findings.every(item =>
        item.responsibility.classification === "integration-finding"))
    const agent = agentPerspectiveView(result)
    assert.equal(agent.integrationFindings.count, 25)
    assert.equal(agent.integrationFindings.findings.length, 20)
    assert.equal(agent.integrationFindings.omitted, 5)
})

test("invalid perspective declarations make attribution indeterminate and comparison identity stays stable", () => {
    const raw = report([finding("kuinu.pizza.Ordering")])
    const invalid = applyEngineeringPerspective(raw, {assignment: {id: "missing-scope"}})
    assert.equal(invalid.perspective.status, "indeterminate")
    assert.equal(agentPerspectiveView(invalid).architecturalSummary.incompatible, 1)
    assert.equal(invalid.diagnostics.findings[0].status, "incompatible")
    assert.equal(invalid.diagnostics.findings[0].responsibility.classification, "indeterminate")

    const baseline = applyEngineeringPerspective(raw, perspective)
    const candidate = applyEngineeringPerspective(report([finding("kuinu.pizza.Ordering", "compatible")]), perspective)
    assert.equal(compareReports(baseline, candidate).summary.changed, 1)
})
