import test from "node:test"
import assert from "node:assert/strict"
import {fileURLToPath} from "node:url"
import {existsSync, readFileSync} from "node:fs"
import {resolve} from "node:path"
import {ProtocolAnalyzer} from "../../tools/kpa/engine/ProtocolAnalyzer.js"
import {KnowledgeCatalog} from "../../tools/kpa/engine/KnowledgeCatalog.js"
import {briefKnowledge} from "../../tools/kpa/engine/ReportView.js"

const root = fileURLToPath(new URL("../../", import.meta.url))
const prefix = "kuinu.development.learning:"
const roles = ["FrameworkArchitect", "FrameworkEngineer", "ApplicationDesigner", "ImplementationEngineer", "RequirementsEngineer"]

test("five roles resolve distinct ordered pathways, skills, prerequisites and scoped knowledge", async () => {
    const report = await new ProtocolAnalyzer().analyze({root, knowledgeOnly: true})
    const catalog = new KnowledgeCatalog(report)
    function exact(reference, expectedKind) {
        const entries = catalog.resolve(reference)
        assert.equal(entries.length, 1, reference)
        const entry = entries[0]
        assert.equal(catalog.kind(entry), expectedKind, reference)
        assert.equal(entry.identity.type, "Concept")
        assert.ok(catalog.describe(reference).relationships.every(r => r.status === "resolved"), reference)
        return entry
    }
    const academy = exact(prefix + "kuinuAcademy", "academy")
    const allTracks = academy.properties.tracks.value.flatMap(track => track.concepts)
    assert.deepEqual(new Set(academy.relations.refersTo), new Set(allTracks))
    assert.equal(academy.properties.tracks.value.length, 8)
    const sequences = []
    for (const roleName of roles) {
        const role = exact(prefix + "academyRole" + roleName, "engineeringRole")
        assert.equal(role.relations.requires.length, 1)
        assert.equal(role.relations.requires[0], prefix + "academyPath" + roleName)
        assert.ok(role.relations.refersTo.includes("executionAuthorization"))
        assert.ok(role.relations.refersTo.includes("aiKnowledgeMaintenance"))
        assert.match(role.semantics.guidance, /neither role selection nor completion grants permissions/)
        assert.deepEqual(Object.keys(role.properties), ["knowledgeKind"])
        const path = exact(role.relations.requires[0], "learningPath")
        const moduleRefs = path.properties.moduleReferences.value
        assert.deepEqual(moduleRefs, path.relations.requires)
        assert.equal(new Set(moduleRefs).size, moduleRefs.length)
        assert.ok(moduleRefs.includes(prefix + "academyModuleFraternity"))
        sequences.push(moduleRefs.join("|"))
        const completed = new Set()
        for (const moduleRef of moduleRefs) {
            const module = exact(moduleRef, "learningModule")
            for (const prerequisite of module.relations.requires ?? []) {
                assert.ok(completed.has(prerequisite), moduleRef + " requires earlier " + prerequisite)
            }
            for (const source of module.properties.lesson.value.example?.sources ?? []) {
                assert.ok(existsSync(resolve(root, source)), source)
            }
            completed.add(moduleRef)
        }
        assert.ok(path.properties.caseReferences.value.length)
        assert.deepEqual(path.properties.caseReferences.value, path.relations.refersTo)
        for (const caseRef of path.properties.caseReferences.value) exact(caseRef, "learningCase")
        for (const skillRef of role.relations.refersTo.filter(ref => ref.startsWith(prefix))) {
            const skill = exact(skillRef, "learningSkill")
            assert.ok(skill.properties.assessmentCriterion.value)
            for (const moduleRef of skill.relations.requires) assert.ok(completed.has(moduleRef), skillRef + " needs " + moduleRef)
        }
    }
    // A single curriculum is not automatically dumped on every role.
    assert.equal(new Set(sequences).size, roles.length)
    const requirements = catalog.describe("Kuinu Requirements Engineer")
    assert.equal(requirements.entry.identity.id, "academyRoleRequirementsEngineer")
    const found = catalog.discover("Kuinu Requirements Engineer", 3, "engineeringRole")
    assert.equal(found.matches[0].identity.id, "academyRoleRequirementsEngineer")
    assert.equal(catalog.describe("Kuinu Framework Architect").status, "resolved")
    const fraternity = exact(prefix + "academyModuleFraternity", "learningModule")
    // An external application must not have to register the website's characters
    // just to use the framework Academy. Optional culture is supplied by its owner.
    assert.deepEqual(fraternity.relations.refersTo, ["knowledgeSovereignty", "executionAuthorization"])
    const culture = exact("kuinu.characters.culture:academyFraternityContext", "learningContext")
    assert.ok(culture.relations.refersTo.includes(prefix + "academyModuleFraternity"))
    assert.ok(culture.relations.refersTo.includes("kuinu.characters.culture:holyOven"))
    assert.ok(culture.relations.refersTo.includes("kuinu.pizza:pizza"))
    assert.ok(culture.relations.refersTo.includes("kuinu.characters.language:fauAlgebra"))
    assert.ok(catalog.describe(prefix + "academyModuleFraternity").incomingRelationships.some(r =>
        r.source.identity.id === "academyFraternityContext"))
    assert.ok(exact(prefix + "academyCompetency", "learningGuidance").relations.refersTo.includes("executionAuthorization"))
})

test("foundation full and brief are derived from canonical modules and cases without storing duplicate exercises", async () => {
    const report = await new ProtocolAnalyzer().analyze({root, knowledgeOnly: true})
    const catalog = new KnowledgeCatalog(report)
    const declaration = JSON.parse(readFileSync(resolve(root, "public/kuinuCore/concepts/development/learning/aiArchitectureLearningPath.json"), "utf8"))
    assert.equal(declaration.properties.modules, undefined)
    assert.equal(declaration.properties.advancedCases, undefined)
    const result = catalog.describe(prefix + "aiArchitectureLearningPath")
    assert.equal(result.status, "resolved")
    const modules = result.entry.properties.modules.value
    assert.equal(modules.length, 8)
    for (const [index, reference] of declaration.properties.moduleReferences.value.entries()) {
        const module = catalog.describe(reference).entry
        assert.deepEqual(modules[index], {...module.properties.lesson.value, id: module.properties.moduleId.value,
            objective: module.semantics.description, concepts: module.relations.refersTo})
    }
    const brief = briefKnowledge(result)
    assert.equal(brief.advancedCases.length, 13)
    assert.ok(brief.modules.every(module => module.example === undefined))
    assert.ok(brief.modules.find(m => m.id === "engineering").concepts.includes("agentPermissionReview"))
    assert.ok(brief.modules.find(m => m.id === "visualDesign").concepts.includes("visualDesignSpecimen"))
    assert.ok(catalog.describe("nestedComposition").entry.relations.refersTo.includes("callbackLookupResolution"))
    assert.ok(brief.advancedCases.some(c => c.id === "collectionItemExposureAndRefresh"))
    assert.ok(brief.advancedCases.some(c => c.id === "autonomousApplicationEngineering"))
    // Updating a canonical module changes both views, with the reference-only path unchanged.
    const foundation = report.knowledgeEntries.find(entry => entry.identity.id === "academyModuleMentalModel")
    foundation.semantics.description = "Updated teaching objective"
    const changed = new KnowledgeCatalog(report).describe(prefix + "aiArchitectureLearningPath")
    assert.equal(changed.entry.properties.modules.value[0].objective, "Updated teaching objective")
    assert.equal(briefKnowledge(changed).modules[0].objective, "Updated teaching objective")
})

test("legacy projection refuses missing, ambiguous, malformed, duplicated or cyclic/out-of-order references", () => {
    const typed = (dataType, value) => ({dataType, value})
    const entry = (id, kind, properties = {}, relations = {}) => ({
        identity: {id, name: id, type: "Concept"}, registrations: [prefix + id], source: id,
        semantics: {description: id}, properties: {knowledgeKind: typed("string", kind), ...properties}, relations
    })
    const first = entry("first", "learningModule", {moduleId: typed("string", "first"), lesson: typed("object", {misconception: "example"})}, {refersTo: ["knowledge"]})
    const second = entry("second", "learningModule", {moduleId: typed("string", "second"), lesson: typed("object", {misconception: "example"})}, {refersTo: ["knowledge"], requires: [prefix + "first"]})
    const caseEntry = entry("case", "learningCase", {track: typed("string", "architecture"), exercise: typed("object", {question: "Question?"})})
    const knowledge = entry("knowledge", "concept")
    const path = entry("aiArchitectureLearningPath", "learningPath", {
        moduleReferences: typed("array", [prefix + "first", prefix + "second"]),
        caseReferences: typed("array", [prefix + "case"])
    }, {refersTo: [prefix + "first", prefix + "second", prefix + "case"]})
    function check(change, expected) {
        const report = {knowledgeEntries: structuredClone([path, first, second, caseEntry, knowledge]), contracts: []}
        change(report.knowledgeEntries)
        const result = new KnowledgeCatalog(report).describe(prefix + "aiArchitectureLearningPath")
        assert.equal(result.status, "unresolved")
        assert.ok(result.learningPathIssues.some(issue => issue.status === expected))
        assert.equal(result.entry, undefined)
        assert.deepEqual(briefKnowledge(result).learningPathIssues, result.learningPathIssues)
    }
    check(entries => entries.splice(1, 1), "unresolved")
    check(entries => entries.push({...entries[1], source: "duplicate"}), "ambiguous")
    check(entries => entries[1].properties.knowledgeKind.value = "engineeringRole", "invalid")
    check(entries => entries[0].properties.moduleReferences.value.push(prefix + "first"), "invalid")
    check(entries => entries[0].properties.moduleReferences.value.reverse(), "invalid")
    check(entries => entries[1].relations.requires = [prefix + "second"], "invalid")
    check(entries => entries[0].relations.refersTo.pop(), "invalid")
    check(entries => entries.pop(), "unresolved")
})
