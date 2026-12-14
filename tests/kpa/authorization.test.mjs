import test from "node:test"
import assert from "node:assert/strict"
import {fileURLToPath} from "node:url"
import {DomainAuthorizationAnalyzer} from "../../tools/kpa/engine/DomainAuthorizationAnalyzer.js"
import {ProtocolAnalyzer} from "../../tools/kpa/engine/ProtocolAnalyzer.js"
const analyzer=new DomainAuthorizationAnalyzer()
const domains=[{id:"kuinu",parent:null},{id:"kuinu.a",parent:"kuinu"},{id:"kuinu.a.child",parent:"kuinu.a"},{id:"kuinu.b",parent:"kuinu"}]
const allows=(sourceDomain,targetDomain,policy)=>analyzer.allows({domains,sourceDomain,targetDomain,policy})
test("matches all six registry access policies and their direction",()=>{
    assert.equal(allows("kuinu.a","kuinu.a","self"),true)
    assert.equal(allows("kuinu.b","kuinu.a","self"),false)
    assert.equal(allows("kuinu.a.child","kuinu.a","descendants"),true)
    assert.equal(allows("kuinu.a","kuinu.a.child","descendants"),false)
    assert.equal(allows("kuinu.a","kuinu.a.child","ancestors"),true)
    assert.equal(allows("kuinu.a.child","kuinu.a","ancestors"),false)
    assert.equal(allows("kuinu.b","kuinu.a","branch"),true)
    assert.equal(allows("kuinu.b","kuinu.a.child","branch"),false)
    assert.equal(allows("kuinu.b","kuinu.a.child","global"),true)
    assert.equal(allows("unknown","kuinu.a","global"),false)
    assert.equal(allows("kuinu.a","kuinu.b",{scope:"explicit",domains:["kuinu.a"]}),true)
    assert.equal(allows("kuinu.a.child","kuinu.b",{scope:"explicit",domains:["kuinu.a"]}),false)
})
test("emits separate authorization edges for real symbolic UI and class subscriptions",async()=>{
    const report=await new ProtocolAnalyzer().analyze({root:fileURLToPath(new URL("../../",import.meta.url))})
    assert.ok(report.coverage.authorizationChecks>=report.coverage.uiSites)
    assert.ok(report.graph.relationships.some(edge=>edge.type==="authorization"&&edge.operation==="receiveIntents"))
    assert.ok(report.graph.relationships.some(edge=>edge.type==="authorization"&&edge.operation==="instantiate"&&edge.source==="kuinu.Collection"))
})
