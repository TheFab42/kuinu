import test from "node:test"
import assert from "node:assert/strict"
import {fileURLToPath} from "node:url"
import {ProtocolAnalyzer} from "../../tools/kpa/engine/ProtocolAnalyzer.js"
import {KnowledgeCatalog} from "../../tools/kpa/engine/KnowledgeCatalog.js"
import {briefKnowledge} from "../../tools/kpa/engine/ReportView.js"

const root = fileURLToPath(new URL("../../", import.meta.url))
const prefix = "kuinu.development.learning:"
const roles = ["FrameworkArchitect", "FrameworkEngineer", "ApplicationDesigner", "ImplementationEngineer", "RequirementsEngineer"]

test("all roles resolve mandatory revision-local knowledge, independently of graduation", async () => {
    const report = await new ProtocolAnalyzer().analyze({root, knowledgeOnly: true})
    const catalog = new KnowledgeCatalog(report)
    const rules = report.catalog.domains.find(domain => domain.id === "kuinu.framework.architectureRules")
    const widgetModules = report.catalog.modules.filter(module => module.domain === "kuinu.widgets" || module.domain.startsWith("kuinu.widgets."))
    for (const role of roles) {
        const result = catalog.describe(prefix + "academyRole" + role)
        assert.equal(result.status, "resolved", JSON.stringify(result.mandatoryRefresher?.issues))
        const refresher = result.mandatoryRefresher
        assert.equal(refresher.mandatory, true)
        assert.equal(refresher.trigger, "everyAssignment")
        assert.equal(refresher.graduationExemption, false)
        const ids = new Set(refresher.knowledge.map(item => item.identity.id))
        const registrations = new Set(refresher.knowledge.flatMap(item => item.registrations))
        assert.equal(ids.size, refresher.knowledge.length)
        assert.ok(refresher.knowledge.every(item => item.evidence.file && item.reasons.length))
        for (const id of Object.keys(rules.concepts)) assert.ok(registrations.has(rules.id + ":" + id), role + " missing " + id)
        const path = catalog.resolve(result.entry.relations.requires[0])[0]
        for (const ref of path.properties.moduleReferences.value) {
            assert.ok(registrations.has(ref))
            const module = catalog.resolve(ref)[0]
            for (const target of module.relations.refersTo) assert.ok(ids.has(catalog.resolve(target)[0].identity.id))
        }
        assert.deepEqual(briefKnowledge(result).mandatoryRefresher, refresher)
        if (role !== "RequirementsEngineer") for (const module of widgetModules) assert.ok(registrations.has(module.id))
    }
    const architect = catalog.describe(prefix + "academyRoleFrameworkArchitect").mandatoryRefresher
    for (const domainId of ["architecture", "relationships", "behavior"]) {
        const domain = report.catalog.domains.find(item => item.id === "kuinu.framework." + domainId)
        for (const id of Object.keys(domain.concepts)) assert.ok(architect.knowledge.some(item => item.registrations.includes(domain.id + ":" + id)))
    }
    assert.ok(architect.knowledge.some(item => item.identity.id === "architectureRule047"))
    const requirements = catalog.describe(prefix + "academyRoleRequirementsEngineer").mandatoryRefresher
    assert.ok(architect.knowledge.length > requirements.knowledge.length)
    assert.ok(architect.knowledge.some(item => item.identity.id === "NavItem"))
    assert.ok(!requirements.knowledge.some(item => item.identity.id === "NavItem"))
})

test("newly registered architecture rules are acquired; missing or empty scope declarations fail closed", async () => {
    const report = await new ProtocolAnalyzer().analyze({root, knowledgeOnly: true})
    const domain = report.catalog.domains.find(item => item.id === "kuinu.framework.architectureRules")
    const id = "futureArchitectureRuleForTest"
    const registration = domain.id + ":" + id
    domain.concepts[id] = {path:"./futureArchitectureRuleForTest.json"}
    const query = prefix + "academyRoleFrameworkArchitect"
    const missing = new KnowledgeCatalog(report).describe(query)
    assert.equal(missing.status, "unresolved")
    assert.ok(missing.mandatoryRefresher.issues.some(item => item.reference === registration))
    report.knowledgeEntries.push({
        identity:{id,name:id,type:"Concept"}, registrations:[registration], source:registration,
        evidence:{file:"fixture/futureArchitectureRuleForTest.json"}, semantics:{description:"Test addition"}, relations:{}, properties:{}
    })
    const added = new KnowledgeCatalog(report).describe(query)
    assert.equal(added.status, "resolved")
    assert.ok(added.mandatoryRefresher.knowledge.some(item => item.registrations.includes(registration)))
    const widgets = report.catalog.domains.find(item => item.id === "kuinu.widgets")
    const widgetId = widgets.id + ".FutureWidgetForTest"
    report.catalog.modules.push({id:widgetId, domain:widgets.id})
    const widgetMissing = new KnowledgeCatalog(report).describe(query)
    assert.equal(widgetMissing.status, "unresolved")
    assert.ok(widgetMissing.mandatoryRefresher.issues.some(item => item.reference === widgetId))
    report.catalog.modules.pop()
    const role = report.knowledgeEntries.find(item => item.registrations.includes(query))
    role.relations.requiresRefresher = []
    const invalid = new KnowledgeCatalog(report).describe(query)
    assert.equal(invalid.status, "unresolved")
    assert.ok(invalid.mandatoryRefresher.issues.some(item => item.reason.includes("mandatory refresher scopes")))
})
