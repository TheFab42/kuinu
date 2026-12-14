import test from "node:test"
import assert from "node:assert/strict"
import {ValueDeclaration} from "../public/kuinuCore/ValueDeclaration.js"
import {ContractHandler} from "../public/kuinuCore/ContractHandler.js"

test("nullable is explicit and legacy null defaults remain compatible", () => {
    assert.equal(ContractHandler.validateValue(null,{dataType:"string",nullable:true}),true)
    assert.equal(ContractHandler.validateValue(null,{dataType:"string",nullable:false,defaultValue:null}),false)
    assert.equal(ContractHandler.validateValue(null,{dataType:"string",defaultValue:null}),true)
    assert.equal(ContractHandler.validateValue(null,{dataType:"string"}),false)
})
test("omission, default and explicit values are distinct", () => {
    const resolve = (provided,definition)=>ValueDeclaration.resolveInput({provided,name:"compact",definition})
    const rule={dataType:"boolean",optional:true,defaultValue:false}
    assert.deepEqual(resolve({},rule),{present:true,value:false})
    assert.deepEqual(resolve({compact:true},rule),{present:true,value:true})
    assert.deepEqual(resolve({}, {dataType:"boolean",optional:true}),{present:false})
    assert.throws(()=>resolve({}, {dataType:"boolean"}),/missing/)
    assert.throws(()=>resolve({compact:undefined},rule),/invalid value/)
    assert.throws(()=>resolve({}, {...rule,defaultValue:"false"}),/invalid default/)
})
test("legacy format and enum constraints remain enforced", () => {
    assert.equal(ContractHandler.validateValue([{name:"pizza"}],{dataType:"array",format:{name:"string"}}),true)
    assert.equal(ContractHandler.validateValue([{name:1}],{dataType:"array",format:{name:"string"}}),false)
    assert.equal(ContractHandler.validateValue("other",{dataType:"string",enum:["pizza"]}),false)
})
