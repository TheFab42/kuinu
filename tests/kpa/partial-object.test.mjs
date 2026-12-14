import test from "node:test"
import assert from "node:assert/strict"
import {PartialObjectResolver} from "../../tools/kpa/engine/PartialObjectResolver.js"
const resolver=new PartialObjectResolver()
const property=name=>({kind:"property",name,value:{kind:"literal",value:name}})
test("extracts only keys safe from later dynamic overrides",()=>{
    const result=resolver.resolve({kind:"object",entries:[property("before"),{kind:"unresolved"},property("after")]})
    assert.equal(result.complete,false)
    assert.deepEqual(result.entries.map(entry=>entry.name),["after"])
})
test("preserves sole computed child as a symbolic site",()=>{
    const result=resolver.resolve({kind:"object",entries:[{kind:"unresolved",location:{line:1,column:2},computedValue:{kind:"object",entries:[]}}]})
    assert.equal(result.complete,false)
    assert.equal(result.entries[0].dynamicName,true)
})
