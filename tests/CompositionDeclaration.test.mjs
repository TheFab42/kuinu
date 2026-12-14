import test from "node:test"
import assert from "node:assert/strict"
import {CompositionDeclaration as C} from "../public/kuinuCore/CompositionDeclaration.js"
const composition={bakery:{entity:"Bakery",cardinality:"1"}, consumers:{entity:"HungryKuinu",cardinality:"0..n"}}
const subscriptions={bakery:{target:{composition:"bakery"},outbound:["bakePizza"],inbound:["pizzaAvailable"]}}
const registrations=[{entity:"Bakery",id:"kuinu.demo.Bakery"}]
test("composition plan resolves a unique registration and intended subscriptions",()=>{
    assert.deepEqual(C.plan({composition,subscriptions,member:"bakery",registrations}),{registration:registrations[0],subscriptions:[subscriptions.bakery]})
    assert.throws(()=>C.plan({composition,member:"bakery",registrations,pendingCount:1}),/cardinality exceeded/)
    assert.throws(()=>C.plan({composition,member:"bakery",registrations:[...registrations,...registrations]}),/ambiguous/)
    assert.throws(()=>C.plan({composition,member:"unknown",registrations}),/unknown member/)
})
test("invalid cardinality and subscription references are rejected",()=>{
    assert.deepEqual(C.bounds("0..n"),{min:0,max:Infinity})
    assert.throws(()=>C.bounds("2..1"),/bounds/)
    assert.throws(()=>C.validate(composition,{bad:{target:{composition:"missing"}}}),/unknown composition target/)
})
