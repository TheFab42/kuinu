import test from "node:test"
import assert from "node:assert/strict"
import {Gate} from "../public/kuinuCore/Gate.js"
import {ModuleRegistry} from "../public/kuinuCore/ModuleRegistry.js"
import {InstanceLifecycle} from "../public/kuinuCore/InstanceLifecycle.js"
import {SemanticResolver} from "../public/kuinuCore/SemanticResolver.js"
import {SemanticIdentity as id} from "../public/kuinuCore/SemanticIdentity.js"

test("registry-backed discovery filters private domains and rejects unregistered callers", async () => {
    const host = {id:"host"}, token = {}
    const gate = new Gate({parent:host,parentClass:"Kuinu",accessToken:token,
        accept:{connectRegistry2Kuinu:{localId:"registry",level:"instance"}}})
    host.accept = connection=>gate.accept({accessToken:token,connection})
    const lifecycle = new InstanceLifecycle()
    const registry = new ModuleRegistry({kuinu:host,instanceLifecycle:lifecycle})
    const invoke = (functionname,args)=>gate.invoke({entity:registry,service:"registry",functionname,args})
    const originalFetch = globalThis.fetch
    globalThis.fetch = async ()=>({ok:true,url:"https://fixture.invalid/domain.json",json:async()=>({
        discovery:{read:"global"},domains:{hidden:{},visible:{discovery:{read:"global"}}}
    })})
    try { await invoke("loadKuinuDomainModel",{path:"https://fixture.invalid/domain.json"}) }
    finally { globalThis.fetch = originalFetch }
    const caller = {id:"caller"}
    await invoke("registerInstance",{entity:caller,owner:host,moduleId:"kuinu.Workspace"})
    const resolver = new SemanticResolver({readSnapshot:()=>invoke("semanticSnapshot",{}),
        canRead:({requester},node)=>invoke("authorizeSemanticRead",{requester,semanticId:node.id})})
    const visible = await resolver.discover({requester:caller},{kind:"domain"})
    assert.deepEqual(new Set(visible.map(node=>node.id)),new Set([id.domain("kuinu"),id.domain("kuinu.visible")]))
    assert.deepEqual(await resolver.discover({requester:{id:"caller"}}),[])
    assert.deepEqual(await resolver.describe({requester:caller},{semanticId:id.domain("kuinu.hidden")}),{status:"unavailable"})
    await invoke("unregisterInstance",{entity:caller})
    assert.deepEqual(await resolver.discover({requester:caller}),[])
})
