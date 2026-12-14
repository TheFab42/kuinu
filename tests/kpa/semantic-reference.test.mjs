import test from "node:test"
import assert from "node:assert/strict"
import {SemanticReferenceAnalyzer} from "../../tools/kpa/engine/SemanticReferenceAnalyzer.js"

test("semantic references distinguish registered and missing concepts", async () => {
    const findings = []
    const catalog = {domains: [{id: "kuinu.demo", file: "model.json", concepts: {
        source: {identity: {id: "source", name: "Source", type: "Concept"}, relations: {represents: ["kuinu.demo:target", "kuinu.demo:missing"]}},
        target: {identity: {id: "target", name: "Target", type: "Concept"}}
    }}]}
    const coverage = await new SemanticReferenceAnalyzer().analyze({
        graph: {toJSON: () => ({nodes: [{id: "unresolved", type: "registeredClass"}]})},
        catalog, loader: {}, diagnostics: {add: finding => findings.push(finding)}
    })
    assert.equal(coverage.semanticReferenceChecks, 2)
    assert.equal(findings.find(f => f.message.includes("source.represents -> kuinu.demo:target")).status, "compatible")
    assert.equal(findings.find(f => f.message.includes("source.represents -> kuinu.demo:missing")).status, "incompatible")
    assert.ok(findings.some(f => f.status === "indeterminate"))
})
