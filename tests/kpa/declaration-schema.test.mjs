import test from "node:test"
import assert from "node:assert/strict"
import {describeSchema} from "../../tools/kpa/engine/DeclarationSchema.js"
import {LayerDeclaration} from "../../public/kuinuCore/LayerDeclaration.js"
import {EntityDeclaration} from "../../public/kuinuCore/EntityDeclaration.js"
test("schema exposes shared validator allowlists and API restrictions",()=>{
    const api=describeSchema("API")
    assert.deepEqual(api.layer.allowedKeys,["serviceContract","intentContract","ownership"])
    assert.throws(()=>LayerDeclaration.normalize({dataModel:{}},{entityType:"API"}),/unsupported property/)
    assert.throws(()=>LayerDeclaration.normalize({invented:{}},{entityType:"InteractionComponent"}),/unsupported property/)
    assert.equal(describeSchema("Concept").entity.allowedKeys.includes("layer"),false)
    assert.throws(()=>EntityDeclaration.validate({identity:{id:"x",name:"x",type:"Concept"},layer:{}},{concept:true}),/concept cannot/)
    assert.throws(()=>describeSchema("Unknown"))
    assert.ok(Object.isFrozen(api.layer.allowedKeys))
})
