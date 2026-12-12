import test from "node:test"
import assert from "node:assert/strict"
import {mergeSettings} from "../public/kuinuCore/RuntimeConstraints.js"

test("nested Workspace-like setting layers merge root to nearest without mutation", () => {
    const root = {layout: {density: "compact", hints: true}, selection: [1, 2], nullable: null}
    const intermediate = {layout: {density: "comfortable"}, selection: [3]}
    const nearest = {layout: {hints: false}, nullable: null}
    const combined = mergeSettings(mergeSettings(root, intermediate), nearest)
    assert.equal(combined.layout.density, "comfortable")
    assert.equal(combined.layout.hints, false)
    assert.deepEqual(combined.selection, [3])
    assert.equal(combined.nullable, null)
    assert.equal(root.layout.density, "compact")
    assert.equal(Object.isFrozen(combined.layout), true)
})

test("unsafe keys are rejected at every nested settings level", () => {
    for (const forbidden of ["__proto__", "prototype", "constructor"]) {
        const record = Object.create(null)
        record[forbidden] = {spoof: true}
        assert.throws(() => mergeSettings({}, record), /unsafe key/)
        assert.throws(() => mergeSettings({}, {nested: record}), /unsafe key/)
        assert.throws(() => mergeSettings(record, {}), /unsafe key/)
    }
    assert.equal({}.spoof, undefined)
})

test("non-serializable values and cyclic records are rejected", () => {
    assert.throws(() => mergeSettings({}, {callback: () => true}), /serializable/)
    const cyclic = {}
    cyclic.self = cyclic
    assert.throws(() => mergeSettings({}, cyclic), /cyclic value/)
})
