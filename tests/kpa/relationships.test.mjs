import test from "node:test"
import assert from "node:assert/strict"
import { fileURLToPath } from "node:url"
import { ProtocolAnalyzer } from "../../tools/kpa/engine/ProtocolAnalyzer.js"

test("extracts real layout composition and layer-specific fulfillment", async () => {
    const result = await new ProtocolAnalyzer().analyze({root: fileURLToPath(new URL("../../", import.meta.url))})
    const site = result.graph.nodes.find(node => node.type === "symbolicUISite" && node.owner === "kuinu.demo.proofOfConcepts.layouts.LayoutComponent" && node.name === "derivedComponent")
    assert.ok(site)
    assert.equal(site.targetClassId, "kuinu.demo.proofOfConcepts.collections.DerivedComponent")
    const fulfillment = result.graph.relationships.find(edge => edge.type === "fulfillment" && edge.target === site.id)
    assert.ok(fulfillment.definition.entries.some(entry => entry.name === "layerContracts"))
    assert.ok(result.graph.relationships.some(edge => edge.type === "composition" && edge.target === site.id))
    assert.ok(result.coverage.uiSites > 0)
    assert.ok(result.coverage.compatibilityChecks > 0)
})
