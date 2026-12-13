import test from "node:test"
import assert from "node:assert/strict"
import {buildAuthorizedProjection, findAuthorizedSemanticMatches} from "../public/domains/runtimeExplorer/authorizedProjection.js"

const declared = [{id:"domain:visible",kind:"domain"}, {id:"class:visible",kind:"class"}]
const described = [
    {status:"resolved", node:declared[0], edges:[{from:"domain:visible",to:"class:visible",type:"contains"},
        {from:"domain:visible",to:"class:hidden",type:"contains"}]},
    {status:"resolved", node:declared[1], edges:[]}
]

test("authorized projection retains only visible nodes and typed edges", () => {
    const projection = buildAuthorizedProjection(declared, described)
    assert.equal(projection.nodes.length, 2)
    assert.equal(projection.edges.length, 1)
    assert.deepEqual(projection.edges[0].kind, "contains")
    assert.equal(projection.revision, null)
    assert.equal(Object.hasOwn(projection.nodes[0], "metadata"), false)
})

test("discovery/describe authorization races remove stale selections and edges", () => {
    const stale = buildAuthorizedProjection(declared, [described[0], {status:"unavailable"}])
    assert.deepEqual(stale.nodes.map(node => node.id), ["domain:visible"])
    assert.deepEqual(stale.edges, [])
})

test("malformed or oversized projections fail closed", () => {
    assert.throws(() => buildAuthorizedProjection(declared, []))
    assert.throws(() => buildAuthorizedProjection(Array.from({length:101}, () => declared[0]),
        Array.from({length:101}, () => described[0])))
    assert.deepEqual(buildAuthorizedProjection([{id:"bad",kind:"private"}],
        [{status:"resolved",node:{id:"bad",kind:"private"},edges:[]}]).nodes, [])
})

test("query matches authorized identifiers only and never executes an action", () => {
    assert.deepEqual(findAuthorizedSemanticMatches("show visible runtime", declared).map(n => n.id),
        ["domain:visible", "class:visible"])
    assert.deepEqual(findAuthorizedSemanticMatches("private password", declared), [])
})

test("authorized live incarnation labels do not imply presentation or state evidence", () => {
    const live = [{id:'["instance","runtime:42"]',kind:"instance"}]
    const descriptions = [{status:"resolved",node:{...live[0],label:"Pizza Bakery"},
        edges:[]}]
    const projection = buildAuthorizedProjection(live, descriptions)
    assert.equal(projection.nodes[0].label, "Pizza Bakery")
    assert.equal(Object.hasOwn(projection.nodes[0], "lifecycle"), false)
    assert.equal(Object.hasOwn(projection.nodes[0], "presented"), false)
    assert.match(projection.limitations.join(" "), /presentation status/)
})

test("authorized class roles, qualified identities and instance names are bounded without leaking raw metadata", () => {
    const classNode = {id:'["class","kuinu.demo.Bakery"]',kind:"class"}
    const instanceNode = {id:'["instance","visible"]',kind:"instance"}
    const projection = buildAuthorizedProjection([classNode,instanceNode],[
        {status:"resolved",node:{...classNode,componentType:"interactionComponent",
            classId:"kuinu.demo.Bakery",metadata:{secret:"never exposed"}},edges:[]},
        {status:"resolved",node:{...instanceNode,name:"Bakery instance",lifecycle:"Alive"},edges:[
            {type:"instanceOf",from:instanceNode.id,to:classNode.id},
            {type:"owns",from:'["instance","hidden"]',to:instanceNode.id}
        ]}
    ])
    assert.equal(projection.nodes[0].componentType, "interactionComponent")
    assert.equal(projection.nodes[0].classId, "kuinu.demo.Bakery")
    assert.equal(projection.nodes[1].name, "Bakery instance")
    assert.deepEqual(projection.edges.map(edge => edge.kind), ["instanceOf"])
    assert.ok(projection.nodes.every(node => !Object.hasOwn(node,"metadata") &&
        !Object.hasOwn(node,"lifecycle")))
})

 test("preserves authorized named concept relationships without admitting unknown class edges", () => {
    const nodes = [{id:"a",kind:"concept"},{id:"b",kind:"concept"},{id:"c",kind:"class"}]
    const descriptions = nodes.map(node => ({status:"resolved",node,edges:[{from:"a",to:"b",type:"produces"},{from:"a",to:"c",type:"unknownRelation"},{from:"a",to:"hidden",type:"uses"}]}))
    const projection = buildAuthorizedProjection(nodes,descriptions)
    assert.deepEqual(projection.edges.map(edge=>edge.kind),["produces"])
})
