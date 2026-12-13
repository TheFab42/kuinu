import test from "node:test"
import assert from "node:assert/strict"
import { fileURLToPath } from "node:url"
import { ProtocolAnalyzer } from "../../tools/kpa/engine/ProtocolAnalyzer.js"

test("preserves autonomous inherited contract layers in real derived components", async () => {
    const result = await new ProtocolAnalyzer().analyze({root: fileURLToPath(new URL("../../", import.meta.url))})
    const contract = result.contracts.find(item => item.moduleId === "kuinu.demo.proofOfConcepts.collections.DoubleDerivedComponent")
    assert.ok(contract)
    assert.equal(contract.status, "resolved", contract.issues.join("; "))
    const names = contract.layers.map(layer => layer.name)
    assert.deepEqual(names.filter(name => ["NestedComponent", "DerivedComponent", "DoubleDerivedComponent"].includes(name)), ["NestedComponent", "DerivedComponent", "DoubleDerivedComponent"])
    for (const name of ["NestedComponent", "DerivedComponent", "DoubleDerivedComponent"]) {
        assert.equal(contract.layers.find(layer => layer.name === name).declaration.dataContract.input.value.width.dataType, "number")
    }
})
