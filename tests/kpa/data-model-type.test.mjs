import test from "node:test"
import assert from "node:assert/strict"
import {fileURLToPath} from "node:url"
import {ProtocolAnalyzer} from "../../tools/kpa/engine/ProtocolAnalyzer.js"
import {DataModelTypeResolver} from "../../tools/kpa/engine/DataModelTypeResolver.js"

test("infers actual navigation height declaration without executing the component",async()=>{
    const report=await new ProtocolAnalyzer().analyze({root:fileURLToPath(new URL("../../",import.meta.url))})
    const finding=report.diagnostics.findings.find(item=>item.consumer==="kuinu.widgets.navigation.NavItem" && item.attribute==="itemHeight")
    assert.equal(finding.status,"compatible")
    assert.equal(finding.actual,"string")
    assert.equal(finding.inference.basis,"declaredDataModel")
    assert.equal(finding.inference.attribute,"height")
})
test("does not infer unawaited or unresolved data accesses",()=>{
    const resolver=new DataModelTypeResolver()
    for(const source of ["this.#ic.data('height')","await this.#ic.data(variable)","await this.#ic.data('height')"]){
        assert.equal(resolver.resolve({expression:{kind:"unresolved",source}}).status,"indeterminate")
    }
})
