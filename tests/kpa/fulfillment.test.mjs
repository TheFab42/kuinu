import test from "node:test"
import assert from "node:assert/strict"
import { FulfillmentAnalyzer } from "../../tools/kpa/engine/FulfillmentAnalyzer.js"
import { ProtocolGraph } from "../../tools/kpa/engine/ProtocolGraph.js"
import { DiagnosticReport } from "../../tools/kpa/engine/DiagnosticReport.js"

const object = entries => ({kind: "object", entries: Object.entries(entries).map(([name,value]) => ({kind:"property",name,value}))})
const literal = value => ({kind:"literal",value})
test("checks inherited fulfillment, mandatory defaults and unknown dynamic values", () => {
    const graph = new ProtocolGraph()
    graph.addNode({id:"owner",type:"registeredClass"})
    graph.addNode({id:"site",type:"symbolicUISite",targetClassId:"consumer"})
    graph.addRelationship({id:"f",type:"fulfillment",source:"owner",target:"site",definition:object({value:object({width:literal("102"), dynamic:{kind:"unresolved"}}),layerContracts:object({Base:object({value:object({width:literal(101)})})})})})
    const contracts = [{moduleId:"consumer",status:"resolved",layers:[
        {name:"Base",declaration:{dataContract:{input:{value:{width:{dataType:"number"}}}}}},
        {name:"Derived",declaration:{dataContract:{input:{value:{width:{dataType:"number"},dynamic:{dataType:"string"},missing:{dataType:"number",defaultValue:0}}}}}}
    ]}]
    const diagnostics = new DiagnosticReport()
    const coverage = new FulfillmentAnalyzer().analyze({graph,contracts,diagnostics})
    assert.equal(coverage.compatibilityChecks,4)
    assert.deepEqual(diagnostics.toJSON().summary,{compatible:1,incompatible:2,indeterminate:1})
})
