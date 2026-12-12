import test from "node:test"
import assert from "node:assert/strict"
import {spawnSync} from "node:child_process"
import {fileURLToPath} from "node:url"
const cli = fileURLToPath(new URL("../../tools/kpa/analyze.mjs",import.meta.url))
test("CLI emits scoped JSON and rejects unknown classes",()=>{
    const result=spawnSync(process.execPath,[cli,"--class","kuinu.demo.PizzaSelector","--dependencies","--format","json"],{encoding:"utf8"})
    assert.ok([0,1].includes(result.status),result.stderr)
    const report=JSON.parse(result.stdout)
    assert.ok(report.scope.selectedClasses.includes("kuinu.demo.ActiveInactiveItem"))
    assert.ok(report.coverage.compatibilityChecks>0)
    const invalid=spawnSync(process.execPath,[cli,"--class","unknown"],{encoding:"utf8"})
    assert.equal(invalid.status,2)
})
