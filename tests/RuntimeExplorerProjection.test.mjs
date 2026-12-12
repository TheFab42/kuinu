import test from "node:test"
import assert from "node:assert/strict"
import {buildAuthorizedProjection, findAuthorizedSemanticMatches} from "../public/domains/demo/runtimeExplorer/authorizedProjection.js"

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
