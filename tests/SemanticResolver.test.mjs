import test from "node:test"
import assert from "node:assert/strict"
import { SemanticResolver } from "../public/kuinuCore/SemanticResolver.js"
import { SemanticIdentity as id } from "../public/kuinuCore/SemanticIdentity.js"
const snapshot = {domains:[{id:"kuinu",parent:null,metadata:{}},{id:"kuinu.demo",parent:"kuinu",metadata:{}}],classes:[],instances:[]}
test("default resolver discloses nothing", async () => {
    const resolver = new SemanticResolver({readSnapshot:()=>snapshot})
    assert.deepEqual(await resolver.discover({}), [])
    assert.deepEqual(await resolver.describe({}, {semanticId:id.domain("kuinu")}), {status:"unavailable"})
})
test("visibility filters edges and counts before limiting", async () => {
    const resolver = new SemanticResolver({readSnapshot:()=>snapshot,canRead:(_,node)=>node.id===id.domain("kuinu.demo")})
    assert.deepEqual(await resolver.discover({}, {limit:1}), [{id:id.domain("kuinu.demo"),kind:"domain"}])
    assert.deepEqual((await resolver.describe({}, {semanticId:id.domain("kuinu.demo")})).edges, [])
    assert.deepEqual(await resolver.resolve({}, {capabilityId:"unknown"}), {status:"unavailable"})
})

test("asynchronous authorization permits only explicit true", async () => {
    const resolver = new SemanticResolver({readSnapshot:()=>snapshot,
        canRead:async (_,node)=>node.id===id.domain("kuinu.demo") ? true : undefined})
    assert.deepEqual(await resolver.discover({}), [{id:id.domain("kuinu.demo"),kind:"domain"}])
    assert.deepEqual(await resolver.describe({}, {semanticId:id.domain("kuinu")}), {status:"unavailable"})
})
