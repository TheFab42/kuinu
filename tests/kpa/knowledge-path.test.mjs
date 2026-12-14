import test from "node:test"
import assert from "node:assert/strict"
import {fileURLToPath} from "node:url"
import {ProtocolAnalyzer} from "../../tools/kpa/engine/ProtocolAnalyzer.js"
import {KnowledgeCatalog} from "../../tools/kpa/engine/KnowledgeCatalog.js"
const root=fileURLToPath(new URL("../../",import.meta.url))
test("knowledge path preserves catalog and normalized contracts without compatibility checks",async()=>{
 const analyzer=new ProtocolAnalyzer()
 const full=await analyzer.analyze({root})
 let timing
 const knowledge=await analyzer.analyze({root,knowledgeOnly:true,onTiming:value=>timing=value})
 assert.deepEqual(knowledge.knowledgeEntries,full.knowledgeEntries)
 assert.deepEqual(knowledge.contracts,full.contracts)
 assert.deepEqual(new KnowledgeCatalog(knowledge).describe("Workspace"),new KnowledgeCatalog(full).describe("Workspace"))
 assert.deepEqual(knowledge.diagnostics.findings.filter(f=>f.code==="KPA-SEMANTIC-REFERENCE"),full.diagnostics.findings.filter(f=>f.code==="KPA-SEMANTIC-REFERENCE"))
 assert.equal(knowledge.coverage.phase,"knowledge")
 assert.equal(timing.mode,"knowledge")
 assert.equal(timing.stages.compatibilityValidation,undefined)
 assert.ok(timing.totalMs>=0)
})
test("full timing is opt-in and does not change report",async()=>{
 const analyzer=new ProtocolAnalyzer()
 const baseline=await analyzer.analyze({root})
 let timing
 const measured=await analyzer.analyze({root,onTiming:value=>timing=value})
 assert.deepEqual(measured,baseline)
 assert.equal(timing.mode,"full")
 assert.ok(timing.stages.compatibilityValidation>=0)
})
