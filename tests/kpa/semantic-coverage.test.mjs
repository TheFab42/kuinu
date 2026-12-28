import test from "node:test"
import assert from "node:assert/strict"
import {fileURLToPath} from "node:url"
import {auditNumberedCoverage, compareNumberedCoverage, extractNumberedStatements} from "../../scripts/audit-semantic-coverage.mjs"
import {ProtocolAnalyzer} from "../../tools/kpa/engine/ProtocolAnalyzer.js"
import {KnowledgeCatalog} from "../../tools/kpa/engine/KnowledgeCatalog.js"

const root = fileURLToPath(new URL("../../", import.meta.url))

test("registered numbered normative knowledge corresponds to its named source", () => {
    const report = auditNumberedCoverage(root)
    assert.ok(report.sourceStatements >= 126)
    assert.equal(report.sourceStatements, report.numberedConcepts)
    assert.equal(report.matched, report.sourceStatements)
    assert.deepEqual(report.rows.filter(row => row.status !== "matched"), [])
    assert.deepEqual(report.duplicateIdentities, [])
})

test("coverage reports missing, changed, misattributed and ambiguous statements", () => {
    const statement = (id, text = "**Must** use `Gate`.") => ({id, file: "source.md", line: 1, text})
    const concept = (id, text = "Must use Gate.", source = "source.md") =>
        ({id, source, text, entity: id, registration: "test:" + id, file: id + ".json"})
    const result = compareNumberedCoverage(
        ["ARCH-001", "ARCH-002", "ARCH-003", "ARCH-004", "ARCH-005"].map(id => statement(id)),
        [
            concept("ARCH-001"), concept("ARCH-002", "May use Gate."),
            concept("ARCH-003", "Must use Gate.", "other.md"),
            concept("ARCH-004"), concept("ARCH-004"), concept("ARCH-006")
        ]
    )
    assert.deepEqual(result.map(row => row.status), [
        "matched", "textMismatch", "sourceMismatch", "ambiguous", "conceptMissing", "sourceMissing"
    ])
})

test("source parser does not mistake fenced examples for standalone rule declarations", () => {
    const source = [
        "- ARCH-001 — Real rule", "  continued.",
        "```text", "- ARCH-002 — Example only", "```",
        "| AD-03 | Decision. |", "## ARCH-004 — Role", "", "Role description.", "## Next section"
    ].join("\n")
    assert.deepEqual(extractNumberedStatements("source.md", source).map(({id, text}) => [id, text]), [
        ["ARCH-001", "Real rule\n  continued."], ["AD-03", "Decision."], ["ARCH-004", "Role: Role description."]
    ])
})

test("architecture taxonomy and website topics resolve to core knowledge", async () => {
    const report = await new ProtocolAnalyzer().analyze({root, knowledgeOnly: true})
    const catalog = new KnowledgeCatalog(report)
    const expected = {
        frameworkArchitectureScope: ["architectureRule002", "knowledgeSovereignty"],
        frameworkArchitectureTaxonomy: ["orchestratorRole", "interactionRole", "workspaceRole", "apiRole"],
        orchestration: ["orchestratorRole", "architectureRule013"],
        interaction: ["interactionRole", "architectureRule014"],
        workspace: ["workspaceRole", "architectureRule015"],
        apiBoundary: ["apiRole", "architectureRule016"],
        frameworkDocumentation: ["frameworkArchitectureScope", "frameworkArchitectureTaxonomy"],
        architecturePrinciple: ["frameworkArchitectureScope"]
    }
    for (const [identity, targets] of Object.entries(expected)) {
        const result = catalog.describe(identity)
        assert.equal(result.status, "resolved", identity)
        const refersTo = result.entry.relations.refersTo
        for (const target of targets) assert.ok(refersTo.includes(target), identity + " -> " + target)
        assert.ok(result.relationships.every(relation => relation.status === "resolved"), identity)
    }
})
