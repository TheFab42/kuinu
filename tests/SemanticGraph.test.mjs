import test from "node:test"
import assert from "node:assert/strict"
import { SemanticGraph } from "../public/kuinuCore/SemanticGraph.js"
import { SemanticIdentity as id } from "../public/kuinuCore/SemanticIdentity.js"

test("projects declarations and distinct live incarnations without executing components", () => {
    const graph = new SemanticGraph({
        domains: [{id:"kuinu",parent:null,metadata:{knowledge:{concepts:{pizza:{description:"Pizza"}}}}}],
        classes: [{id:"kuinu.Bakery",domain:"kuinu",type:"interactionComponent",declarations:{
            Bakery:{semantics:{concepts:["kuinu:pizza"],capabilities:{bake:{intent:"bake"}}},
                intentContract:{inbound:{bake:{}}}}
        }}],
        instances: [{id:"one",classId:"kuinu.Bakery",ownerId:null,lifecycle:"Alive"},
            {id:"two",classId:"kuinu.Bakery",ownerId:"one",lifecycle:"Alive"}]
    }).snapshot()
    assert.equal(graph.nodes.filter(node => node.kind === "instance").length, 2)
    assert.ok(graph.edges.some(edge => edge.from === id.instance("one") && edge.type === "owns" && edge.to === id.instance("two")))
    assert.ok(graph.edges.some(edge => edge.type === "represents" && edge.to === id.concept("kuinu","pizza")))
    assert.ok(graph.edges.some(edge => edge.type === "providesCapability"))
    assert.ok(Object.isFrozen(graph.nodes))
    assert.ok(Object.isFrozen(graph.edges))
})

 test("projects directed cross-domain concept relations", () => {
    const graph = new SemanticGraph({domains:[{id:"kuinu.pizza",metadata:{knowledge:{concepts:{pizza:{description:"Pizza"}}}}},{id:"kuinu.demo",metadata:{knowledge:{concepts:{factory:{relations:[{type:"produces",target:"kuinu.pizza:pizza"}]}}}}}],classes:[],instances:[]}).snapshot()
    assert.ok(graph.edges.some(edge => edge.from === id.concept("kuinu.demo","factory") && edge.type === "produces" && edge.to === id.concept("kuinu.pizza","pizza")))
    assert.ok(!graph.edges.some(edge => edge.from === id.concept("kuinu.pizza","pizza") && edge.type === "produces"))
})
