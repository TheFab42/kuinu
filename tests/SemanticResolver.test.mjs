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
    assert.deepEqual(await resolver.discover({}, {limit:1}), [{id:id.domain("kuinu.demo"),kind:"domain",provenance:{origin:"declared",revision:null}}])
    assert.deepEqual((await resolver.describe({}, {semanticId:id.domain("kuinu.demo")})).edges, [])
    assert.deepEqual(await resolver.resolve({}, {capabilityId:"unknown"}), {status:"unavailable"})
})

test("asynchronous authorization permits only explicit true", async () => {
    const resolver = new SemanticResolver({readSnapshot:()=>snapshot,
        canRead:async (_,node)=>node.id===id.domain("kuinu.demo") ? true : undefined})
    assert.deepEqual(await resolver.discover({}), [{id:id.domain("kuinu.demo"),kind:"domain",provenance:{origin:"declared",revision:null}}])
    assert.deepEqual(await resolver.describe({}, {semanticId:id.domain("kuinu")}), {status:"unavailable"})
})

test("domain capability exposes only authorized provider contract fields", async () => {
    const classId = "kuinu.demo.Factory", layer = "Factory", name = "read"
    const capabilityId = id.domainCapability("kuinu.demo",name)
    const providerId = id.layerCapability(classId,layer,name)
    const data = {domains:[{id:"kuinu.demo",metadata:{semantics:{capabilities:{read:{
        purpose:"Read pizza",provider:{class:classId,layer,capability:name}}}}}}],
        classes:[{id:classId,domain:"kuinu.demo",declarations:{Factory:{
            semantics:{capabilities:{read:{intent:"read"}}},
            intentContract:{inbound:{read:{result:{dataType:"object",secret:"not exposed"}}}}
        }}}],instances:[]}
    const resolver = new SemanticResolver({readSnapshot:()=>data,canRead:(_,node)=>node.id===capabilityId || node.id===providerId})
    const result = await resolver.describe({}, {semanticId:capabilityId})
    assert.equal(result.node.purpose,"Read pizza")
    assert.deepEqual(result.contract,{parameters:{},result:{dataType:"object"}})
    const hidden = new SemanticResolver({readSnapshot:()=>data,canRead:(_,node)=>node.id===capabilityId})
    const restricted = await hidden.describe({}, {semanticId:capabilityId})
    assert.equal(restricted.contract,undefined)
    assert.deepEqual(restricted.edges,[])
})

test("candidate resolution never selects between equally visible live incarnations", async () => {
    const classId = "kuinu.demo.Factory", layer = "Factory"
    const capabilityId = id.layerCapability(classId,layer,"read")
    const data = {domains:[{id:"kuinu.demo",metadata:{}}],
        classes:[{id:classId,domain:"kuinu.demo",declarations:{Factory:{
            semantics:{capabilities:{read:{intent:"read"}}},intentContract:{inbound:{read:{}}}
        }}}],instances:[
            {id:"first",classId,lifecycle:"Alive"},
            {id:"second",classId,lifecycle:"Alive"},
            {id:"destroyed",classId,lifecycle:"Destroyed"}
        ]}
    const resolver = new SemanticResolver({readSnapshot:()=>data,canRead:()=>true})
    assert.deepEqual(await resolver.resolve({}, {capabilityId}),{status:"ambiguous"})
    const scoped = new SemanticResolver({readSnapshot:()=>data,canRead:(_,node)=>node.id!==id.instance("second")})
    assert.deepEqual(await scoped.resolve({}, {capabilityId}),{status:"incomplete",candidate:{id:id.instance("first"),kind:"instance",provenance:{origin:"declared",revision:null},relations:[{type:"instanceOf",target:id.class(classId),targetEntityId:null}]}})
    const hidden = new SemanticResolver({readSnapshot:()=>data,canRead:(_,node)=>node.kind!=="instance"})
    assert.deepEqual(await hidden.resolve({}, {capabilityId}),{status:"unavailable"})
})

test("class capabilities remain discoverable without domain aliases", async () => {
    const classId = "kuinu.demo.PizzaFactoryOrchestrator", layer = "PizzaFactoryOrchestrator"
    const names = ["getFactoryState", "getCurrentPizza"]
    const data = {domains:[{id:"kuinu.demo",metadata:{knowledge:{concepts:{pizzaFactory:{description:"Factory"}}}}}],
        classes:[{id:classId,domain:"kuinu.demo",declarations:{[layer]:{
            semantics:{concepts:["kuinu.demo:pizzaFactory"],capabilities:Object.fromEntries(names.map(name=>[name,{intent:name,purpose:name,discovery:{read:"self"}}]))},
            intentContract:{inbound:Object.fromEntries(names.map(name=>[name,{result:{dataType:"object"}}]))}
        }}}],instances:[{id:"factory",classId,lifecycle:"Alive"}]}
    const resolver = new SemanticResolver({readSnapshot:()=>data,canRead:()=>true})
    assert.deepEqual(await resolver.discover({}, {kind:"domainCapability"}), [])
    assert.equal((await resolver.discover({}, {kind:"layerCapability"})).length, 2)
    for (const name of names) {
        const capabilityId = id.layerCapability(classId,layer,name)
        assert.deepEqual((await resolver.describe({}, {semanticId:capabilityId})).contract,{parameters:{},result:{dataType:"object"}})
        assert.equal((await resolver.resolve({}, {capabilityId})).status,"incomplete")
    }
    const restricted = new SemanticResolver({readSnapshot:()=>data,canRead:(_,node)=>node.kind!=="layerCapability"})
    assert.deepEqual(await restricted.discover({}, {kind:"layerCapability"}), [])
})
