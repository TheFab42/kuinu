import test from "node:test"
import assert from "node:assert/strict"
import {SourceParser} from "../../tools/kpa/engine/SourceParser.js"
import {DeclarationExtractor} from "../../tools/kpa/engine/DeclarationExtractor.js"
import {InheritedContractResolver} from "../../tools/kpa/engine/InheritedContractResolver.js"

test("entity-only ancestors do not introduce functional layers or unresolved coverage", () => {
    const source = 'class Base { static declaration = {identity:{id:"Base",name:"Base",type:"Infrastructure"}} } class Child extends Base { static declaration = {identity:{id:"Child",name:"Child",type:"InteractionComponent"},layer:{stateMachine:{defaultState:"Default",rules:{Default:{definition:{priority:-1},actions:{}}}}}} }'
    const parsed = new SourceParser().parse({source,file:"fixture.js"})
    const classes = new DeclarationExtractor().extract(parsed).classes
    const nodes = classes.map(declaration => ({id:declaration.name,declaration}))
    nodes.push({id:"registered",type:"registeredClass",classId:"Child",className:"Child",file:"fixture.js"})
    const findings = []
    const contracts = new InheritedContractResolver().resolve({graph:{toJSON:()=>({nodes,relationships:[{type:"inheritance",source:"Child",target:"Base"}]})},diagnostics:{add:f=>findings.push(f)}})
    assert.equal(contracts[0].status,"resolved")
    assert.deepEqual(contracts[0].layers.map(l=>l.name),["Child"])
    assert.equal(contracts[0].layers[0].declaration.stateMachine.rules.Default.definition.priority,-1)
    assert.equal(findings.filter(f=>f.code==="KPA-LAYERS").length,0)
})
