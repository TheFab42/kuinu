import test from "node:test"
import assert from "node:assert/strict"
import { semanticAttraction, buildSemanticConstellation } from "../public/domains/runtimeExplorer/semanticConstellationLayout.js"

test("vocabulary edges exert weak gravity and hub normalization is symmetric", () => {
    assert.equal(semanticAttraction("relationType", 1, 1), .05)
    assert.equal(semanticAttraction("owns", 1, 1), 1)
    assert.equal(semanticAttraction("owns", 100, 1), .1)
    assert.equal(semanticAttraction("owns", 1, 100), .1)
    assert.ok(semanticAttraction("relationType", 100, 1) < semanticAttraction("refersTo", 100, 1))
})

test("layout retains vocabulary nodes and is deterministic", () => {
    const nodes = [{id:"architecture"},{id:"vocabulary"},{id:"component"}]
    const edges = [{from:"architecture",to:"vocabulary",kind:"relationType"},{from:"architecture",to:"component",kind:"represents"}]
    const first = buildSemanticConstellation(nodes, edges, () => "domain")
    assert.equal(first.positions.size, 3)
    assert.deepEqual(first, buildSemanticConstellation([...nodes].reverse(), [...edges].reverse(), () => "domain"))
})
