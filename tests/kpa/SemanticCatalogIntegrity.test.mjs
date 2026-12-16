import test from "node:test"
import assert from "node:assert/strict"
import { SemanticReferenceAnalyzer } from "../../tools/kpa/engine/SemanticReferenceAnalyzer.js"

const entity = (id, relations = {}) => ({identity: {id, name: id, type: "Concept"}, relations})
async function analyze(concepts) {
    const findings = []
    const knowledgeEntries = []
    const coverage = await new SemanticReferenceAnalyzer().analyze({
        graph: {toJSON: () => ({nodes: []})},
        catalog: {domains: [{id: "kuinu.test", file: "model.json", concepts}]},
        loader: {resolveReference: ({reference}) => reference, loadJSON: async () => {throw new Error("Missing file")}},
        diagnostics: {add: finding => findings.push(finding)},
        knowledgeEntries
    })
    return {findings, coverage, knowledgeEntries}
}
test("valid reciprocal relationship vocabulary", async () => {
    const {findings} = await analyze({a: entity("a", {inverseOf: ["b"]}), b: entity("b", {inverseOf: ["a"]}), c: entity("c", {a: ["b"]})})
    assert.equal(findings.filter(f => f.status !== "compatible").length, 0)
})
test("unknown vocabulary and nonreciprocal inverse are reported", async () => {
    const {findings, knowledgeEntries} = await analyze({a: entity("a", {inverseOf: ["b"]}), b: entity("b", {unknownVerb: ["a"]})})
    assert.ok(findings.some(f => f.status === "incompatible" && f.message.includes("Non-reciprocal")))
    assert.ok(findings.some(f => f.status === "incompatible" && f.message.includes("Unknown or ambiguous")))
    assert.deepEqual(knowledgeEntries,[])
})
test("invalid concept identity and missing registered file are not silently skipped", async () => {
    const {findings, coverage} = await analyze({wrong: entity("other"), missing: {path: "missing.json"}})
    assert.equal(findings.filter(f => f.status === "incompatible").length, 2)
    assert.equal(coverage.semanticCatalogIncomplete, true)
})
