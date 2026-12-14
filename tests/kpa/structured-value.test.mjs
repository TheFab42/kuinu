import test from "node:test"
import assert from "node:assert/strict"
import {StructuredValueValidator} from "../../tools/kpa/engine/StructuredValueValidator.js"
const validator=new StructuredValueValidator()
const literal=value=>({kind:"literal",value})
const object=entries=>({kind:"object",entries:Object.entries(entries).map(([name,value])=>({kind:"property",name,value}))})
const array=(...items)=>({kind:"array",items})
test("checks primitive array formats including JavaScript typeof semantics",()=>{
    assert.equal(validator.validate({expression:array(literal("a")),format:"string"}),"compatible")
    assert.equal(validator.validate({expression:array(literal(1)),format:"string"}),"incompatible")
    assert.equal(validator.validate({expression:array(literal(null),array()),format:"object"}),"compatible")
    assert.equal(validator.validate({expression:array(),format:"string"}),"compatible")
})
test("checks structured formats without requiring unrelated properties",()=>{
    const format={name:"string",count:"number"}
    assert.equal(validator.validate({expression:object({name:literal("pizza"),count:literal(42),extra:literal(true)}),format}),"compatible")
    assert.equal(validator.validate({expression:object({name:literal("pizza")}),format}),"incompatible")
    assert.equal(validator.validate({expression:object({name:literal("pizza"),count:{kind:"unresolved"}}),format}),"indeterminate")
    assert.equal(validator.validate({expression:array(object({name:literal("pizza"),count:literal("42")})),format}),"incompatible")
    assert.equal(validator.validate({expression:{kind:"object",entries:[{kind:"unresolved"}]},format}),"indeterminate")
})
