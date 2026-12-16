import test from "node:test"
import assert from "node:assert/strict"
import {LayerDeclaration} from "../public/kuinuCore/LayerDeclaration.js"
test("declared behavior resolves named fulfillment and inferred input type",()=>{
    const stateMachine={defaultState:"Idle",rules:{Idle:{actions:{bake:{target:"Ready",action:"bake",guard:"ready"}}},Ready:{}}}
    const intentMapping={inbound:{bakePizza:[{action:"bake"}]}}
    const dataModel={pizza:{resolve:[{method:"value",source:"pizza"}]}}
    const intentContract={inbound:{bakePizza:{}}}
    LayerDeclaration.validate({stateMachine,intentMapping,intentContract})
    const declaration={targetBehavior:{stateMachine,intentMapping,dataModel},intentContract,dataContract:{input:{value:{pizza:{dataType:"string"}}}}}
    const bake=()=>true
    const result=LayerDeclaration.fulfill(declaration,{actions:{bake},guards:{ready:()=>true}})
    assert.equal(result.stateMachine().rules.Idle.actions.bake.action,bake)
    assert.equal(result.dataModel().pizza.dataType,"string")
    assert.throws(()=>LayerDeclaration.fulfill(declaration,{}),/missing or invalid fulfillment/)
    assert.throws(()=>LayerDeclaration.fulfill(declaration,{dataModel:{}}),/duplicate/)
    assert.throws(()=>LayerDeclaration.validate({stateMachine:{...stateMachine,defaultState:"Missing"}}),/defaultState has no rule/)
})
