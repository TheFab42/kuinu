import test from "node:test"
import assert from "node:assert/strict"
import { fileURLToPath } from "node:url"
import { ProtocolAnalyzer } from "../../tools/kpa/engine/ProtocolAnalyzer.js"

const root = fileURLToPath(new URL("../../", import.meta.url))
test("builds real catalog with distinct registered and source identities", async () => {
    const result = await new ProtocolAnalyzer().analyze({root})
    const nodes = new Map(result.graph.nodes.map(node => [node.id, node]))
    const demo = nodes.get("kuinu.demo.proofOfConcepts.authentication.AuthOrchestrator")
    const other = nodes.get("kuinu.test.AuthOrchestrator")
    assert.ok(demo.classId)
    assert.equal(demo.classId, other.classId)
    const text = nodes.get("kuinu.widgets.TextElement")
    const pic = nodes.get("kuinu.widgets.PicElement")
    assert.ok(text.classId)
    assert.ok(pic.classId)
    assert.notEqual(text.classId, pic.classId)
    const collection = nodes.get("kuinu.Collection")
    assert.ok(result.graph.relationships.some(edge => edge.type === "inheritance" && edge.source === collection.classId && edge.target.endsWith("#InteractionComponent")))
    assert.ok(nodes.get(collection.classId).componentDocumentation.length)
    assert.ok(result.coverage.compatibilityChecks > 0)
    assert.doesNotThrow(() => JSON.stringify(result))
})
test("analysis is deterministic and isolated across runs", async () => {
    const analyzer = new ProtocolAnalyzer()
    assert.deepEqual(await analyzer.analyze({root}), await analyzer.analyze({root}))
})
