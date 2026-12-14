import test from "node:test"
import assert from "node:assert/strict"
import {fileURLToPath} from "node:url"
import {ProtocolAnalyzer} from "../../tools/kpa/engine/ProtocolAnalyzer.js"
test("extracts real navigation class subscriptions and matches declared intents",async()=>{
    const report=await new ProtocolAnalyzer().analyze({root:fileURLToPath(new URL("../../",import.meta.url))})
    assert.ok(report.coverage.intentChecks>0)
    assert.ok(report.graph.relationships.some(edge=>edge.type==="subscription"&&edge.source==="kuinu.widgets.navigation.NavigationInteractionComponent"&&edge.target==="kuinu.widgets.navigation.NavItem"))
    assert.ok(report.diagnostics.findings.some(finding=>finding.code==="KPA-INTENT"&&finding.intentType==="activate"&&finding.status==="compatible"))
})
