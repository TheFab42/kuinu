import test from "node:test"
import assert from "node:assert/strict"
import {fileURLToPath} from "node:url"
import {ProtocolAnalyzer} from "../../tools/kpa/engine/ProtocolAnalyzer.js"
import {explainDiagnostic} from "../../tools/kpa/engine/DiagnosticKnowledge.js"
test("explain preserves actual findings and resolves diagnostic guidance",async()=>{
    const report=await new ProtocolAnalyzer().analyze({root:fileURLToPath(new URL("../../",import.meta.url))})
    const result=explainDiagnostic(report,"KPA-INTENT")
    assert.equal(result.status,"resolved")
    assert.deepEqual(result.findings,report.diagnostics.findings.filter(f=>f.code==="KPA-INTENT"&&f.status!=="compatible"))
    assert.equal(result.playbooks[0].identity.id,"diagnoseIntent")
    assert.ok(result.playbooks[0].properties.investigationSteps.value.length)
    assert.equal(explainDiagnostic(report,"UNKNOWN").status,"unresolved")
    assert.equal(explainDiagnostic(report,"KPA-EXPORT").status,"resolved")
})
