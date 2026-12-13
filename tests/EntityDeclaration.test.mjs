import test from "node:test"
import assert from "node:assert/strict"
import {EntityDeclaration} from "../public/kuinuCore/EntityDeclaration.js"

test("concept metadata has stable identity without executable obligations", () => {
    const declaration = {identity:{id:"holyOven",name:"Holy Oven",type:"Concept"},
        relations:{refersTo:["pizzaOven"]}}
    assert.equal(EntityDeclaration.validate(declaration,{concept:true}), declaration)
    assert.throws(()=>EntityDeclaration.validate({...declaration,layer:{}},{concept:true}), /cannot declare/)
})

test("metadata-only component and malformed relations", () => {
    const declaration = {identity:{id:"fabElement",name:"FabElement",type:"FabElement"}}
    assert.equal(EntityDeclaration.validate(declaration),declaration)
    assert.throws(()=>EntityDeclaration.validate({...declaration,relations:{uses:["x","x"]}}), /invalid relation/)
    assert.throws(()=>EntityDeclaration.validate({...declaration,identity:{...declaration.identity,id:"bad id"}}), /invalid identity/)
})
