import test from "node:test"
import assert from "node:assert/strict"
import { SemanticIdentity as identity } from "../public/kuinuCore/SemanticIdentity.js"

test("semantic namespaces never collide", () => {
    const keys = [
        identity.domain("kuinu.demo"),
        identity.class("kuinu.demo"),
        identity.concept("kuinu", "demo"),
        identity.source("kuinu", "demo"),
        identity.domainCapability("kuinu", "demo"),
        identity.layer("kuinu.demo", "demo"),
        identity.layerCapability("kuinu.demo", "demo", "demo"),
        identity.instance("kuinu.demo")
    ]
    assert.equal(new Set(keys).size, keys.length)
})
test("qualified references are exact and immutable", () => {
    const reference = identity.conceptReference("kuinu.pizza:vegan")
    assert.deepEqual(reference, {domain: "kuinu.pizza", name: "vegan"})
    assert.ok(Object.isFrozen(reference))
    assert.notEqual(identity.concept("kuinu.pizza", "vegan"), identity.concept("kuinu.other", "vegan"))
})
test("invalid and unsafe identifiers are rejected", () => {
    for (const value of ["pizza:vegan", "kuinu::vegan", "kuinu:__proto__", "kuinu:bad name", "kuinu..pizza:vegan"]) {
        assert.throws(() => identity.conceptReference(value))
    }
    assert.throws(() => identity.instance(""))
})
