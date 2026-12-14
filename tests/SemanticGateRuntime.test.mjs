import test from "node:test"
import assert from "node:assert/strict"
import {Gate} from "../public/kuinuCore/Gate.js"
import {SemanticResolver} from "../public/kuinuCore/SemanticResolver.js"
import {SemanticIdentity as id} from "../public/kuinuCore/SemanticIdentity.js"

test("real Gate binds semantic query to actual caller rather than supplied identity", async () => {
    const trusted = {id:"trusted"}, denied = {id:"denied"}, host = {id:"host"}
    const snapshot = {domains:[{id:"kuinu",parent:null,metadata:{}}],classes:[],instances:[]}
    const resolver = new SemanticResolver({readSnapshot:()=>snapshot,
        canRead:({requester})=>requester===trusted})
    const hostToken = {}
    const hostGate = new Gate({parent:host,parentClass:"Kuinu",accessToken:hostToken,
        expose:{read:{discover:(args,caller)=>resolver.discover({requester:caller},{kind:args.kind})}}})
    function connect(entity) {
        const token = {}
        const gate = new Gate({parent:entity,parentClass:"Orchestrator",accessToken:token,
            accept:{read:{localId:"host",level:"instance"}}})
        entity.accept = connection=>gate.accept({accessToken:token,connection})
        hostGate.expose({entity,service:"read",accessToken:hostToken})
        return args=>gate.invoke({entity:host,service:"host",functionname:"discover",args})
    }
    const readTrusted = connect(trusted), readDenied = connect(denied)
    assert.deepEqual(await readTrusted({kind:"domain"}), [{id:id.domain("kuinu"),kind:"domain",provenance:{origin:"declared",revision:null}}])
    assert.deepEqual(await readDenied({kind:"domain",requester:trusted}), [])
})
