import test from "node:test"
import assert from "node:assert/strict"
import {reportView,briefKnowledge} from "../../tools/kpa/engine/ReportView.js"
import {KnowledgeCatalog} from "../../tools/kpa/engine/KnowledgeCatalog.js"
test("report views preserve full summary and filter without mutation",()=>{
 const report={schemaVersion:1,diagnostics:{summary:{compatible:1,incompatible:1,indeterminate:0},findings:[{status:"compatible",code:"A"},{status:"incompatible",code:"B"}]}}
 const view=reportView(report,{status:"compatible",summary:true})
 assert.equal(view.summary.incompatible,1)
 assert.equal(view.selectedSummary.compatible,1)
 assert.equal(view.findings,undefined)
 assert.equal(reportView(report,{code:"B"}).findings.length,1)
 assert.throws(()=>reportView(report,{status:"unknown"}))
})
test("lookup is forgiving but semantic references stay exact",()=>{
 const entry=id=>({identity:{id,name:id},registrations:[],source:id})
 const catalog=new KnowledgeCatalog({knowledgeEntries:[entry("correctionApproach"),entry("correctionOther")],contracts:[]})
 assert.equal(catalog.describe("CORRECTIONAPPROACH").status,"resolved")
 assert.equal(catalog.describe("correction").status,"ambiguous")
 assert.equal(catalog.resolve("CORRECTIONAPPROACH").length,0)
 assert.equal(briefKnowledge({status:"resolved",entry:entry("x"),relationships:[]}).identity.id,"x")
})
