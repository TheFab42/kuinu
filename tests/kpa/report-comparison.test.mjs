import test from "node:test"
import assert from "node:assert/strict"
import {compareReports} from "../../tools/kpa/engine/ReportComparison.js"
const f=(message,status,line=1)=>({code:"KPA-TEST",message,status,evidence:{file:"a.js",line,column:1},relationship:'site:["x",{"file":"a.js","line":'+line+',"column":1}]'})
const report=(findings,coverage={checks:findings.length})=>({schemaVersion:1,scope:{class:null},coverage,diagnostics:{findings}})
test("comparison ignores position shifts and detects replacement incompatibilities",()=>{
    const r=compareReports(report([f("old","incompatible"),f("same","compatible")]),report([f("new","incompatible"),f("same","compatible",20)]))
    assert.equal(r.summary.unchanged,1)
    assert.equal(r.summary.newIncompatible,1)
    assert.equal(r.removed.length,1)
})
test("comparison distinguishes status changes and ambiguous repeated sites",()=>{
    const r=compareReports(report([f("a","indeterminate"),f("b","compatible"),f("b","compatible",2)]),report([f("a","compatible"),f("b","incompatible"),f("b","compatible",3)],{checks:4}))
    assert.equal(r.changed.length,1)
    assert.equal(r.ambiguous.length,1)
    assert.equal(r.summary.newIncompatible,1)
    assert.equal(r.coverageChanges.length,1)
    assert.throws(()=>compareReports({},report([])))
    assert.throws(()=>compareReports(report([]),{...report([]),scope:{class:"x"}}))
})
