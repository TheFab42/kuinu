import test from "node:test"
import assert from "node:assert/strict"
import { KnowledgeResolver } from "../public/kuinuCore/KnowledgeResolver.js"

test("authorized graph projection reads once, excludes denied endpoints and reports bounds", async () => {
    let reads = 0
    const resolver = new KnowledgeResolver({
        readSnapshot: () => { reads++; return {domains: [{id:"kuinu",metadata:{}},{id:"kuinu.visible",parent:"kuinu",metadata:{}},{id:"kuinu.hidden",parent:"kuinu",metadata:{}}],classes:[],instances:[]} },
        canRead: (_, node) => !node.id.includes("hidden")
    })
    const result = await resolver.discover({}, {projection:true,limit:2000})
    assert.equal(reads,1)
    assert.equal(result.nodes.length,2)
    assert.equal(result.truncated,false)
    assert.ok(result.edges.every(edge => result.nodes.some(node => node.id === edge.from) && result.nodes.some(node => node.id === edge.to)))
    assert.equal((await resolver.discover({}, {projection:true,limit:1})).truncated,true)
    await assert.rejects(resolver.discover({}, {projection:true,limit:2001}))
})
