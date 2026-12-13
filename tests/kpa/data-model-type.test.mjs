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

test("infers types from a Nadira static functional layer", () => {
    const literal = value => ({kind: "literal", value})
    const object = entries => ({kind: "object", entries: Object.entries(entries).map(([name, value]) => ({kind: "property", name, value}))})
    const sourceClass = {
        declaration: {declarations: [{value: object({
            identity: object({id: literal("Example")}),
            layer: object({dataModel: object({height: object({dataType: literal("string"), defaultValue: literal("65px")})})})
        })}]},
        resolvedLayerDefinitions: [{field: "ic", status: "extracted", properties: [{name: "layer", status: "resolved", value: literal("Example")}]}]
    }
    const resolver = new DataModelTypeResolver()
    const expression = {kind: "unresolved", source: "await this.#ic.data('height')"}
    const result = resolver.resolve({expression, sourceClass})
    assert.equal(result.status, "inferred")
    assert.equal(result.dataType, "string")
    assert.equal(result.nullable, false)
    sourceClass.resolvedLayerDefinitions[0].properties[0].value = literal("Other")
    assert.equal(resolver.resolve({expression, sourceClass}).status, "indeterminate")
})
