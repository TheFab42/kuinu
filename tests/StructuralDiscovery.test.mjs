import test from "node:test"
import assert from "node:assert/strict"
import {Gate} from "../public/kuinuCore/Gate.js"
import {ModuleRegistry} from "../public/kuinuCore/ModuleRegistry.js"
import {InstanceLifecycle} from "../public/kuinuCore/InstanceLifecycle.js"
import {SemanticResolver} from "../public/kuinuCore/SemanticResolver.js"
import {SemanticIdentity as identity} from "../public/kuinuCore/SemanticIdentity.js"
import {buildStructuralProjection} from "../public/domains/demo/runtimeExplorer/authorizedProjection.js"

const setup = async () => {
    const host = {id:"host"}, token = {}
    const gate = new Gate({parent:host,parentClass:"Kuinu",accessToken:token,
        accept:{connectRegistry2Kuinu:{localId:"registry",level:"instance"}}})
    host.accept = connection => gate.accept({accessToken:token,connection})
    const lifecycle = new InstanceLifecycle()
    const registry = new ModuleRegistry({kuinu:host,instanceLifecycle:lifecycle})
    const invoke = (functionname,args) => gate.invoke({entity:registry,service:"registry",functionname,args})
    const originalFetch = globalThis.fetch
    const model = {
        discovery:{structure:{scope:"explicit",domains:["kuinu.viewer"]}},
        infrastructure:{Workspace:{path:"./Workspace.js"}},
        domains:{
            viewer:{discovery:{structure:"self"}},
            demo:{
                discovery:{structure:{scope:"explicit",domains:["kuinu.viewer"]}},
                domains:{
                    nested:{},
                    private:{discovery:{structure:"self"}},
                    override:{discovery:{structure:"self"}}
                }
            }
        }
    }
    // This fixture supplies domain metadata but no external module loading:
    // load first, then register Workspace instances using the built-in identity.
    delete model.infrastructure.Workspace
    globalThis.fetch = async () => ({ok:true,url:"https://fixture.invalid/domain.json",
        json:async () => model})
    try { await invoke("loadKuinuDomainModel",{path:"https://fixture.invalid/domain.json"}) }
    finally { globalThis.fetch = originalFetch }
    return {host,registry,invoke,lifecycle}
}

test("structural discovery is caller-bound, domain inheritance is validated and lifecycle records remain bounded", async () => {
    const {host,invoke} = await setup()
    const viewer = {id:"viewer"}, unauthorized = {id:"unauthorized"}
    await invoke("registerInstance",{entity:viewer,owner:host,moduleId:"kuinu.Workspace"})
    await invoke("registerInstance",{entity:unauthorized,owner:host,moduleId:"kuinu.Workspace"})
    const response = await invoke("discoverStructure",{requester:viewer,limit:500})
    assert.equal(response.complete,true)
    assert.equal(response.truncated,false)
    assert.ok(response.nodes.some(node => node.kind === "instance" && node.name === "viewer"))
    assert.ok(response.nodes.every(node => !Object.hasOwn(node,"entity") &&
        !Object.hasOwn(node,"owner") && !Object.hasOwn(node,"discovery") &&
        !Object.hasOwn(node,"semantics") && !Object.hasOwn(node,"declarations")))
    assert.ok(response.edges.every(edge =>
        response.nodes.some(node => node.id === edge.from) &&
        response.nodes.some(node => node.id === edge.to)))
    const projected = buildStructuralProjection(response)
    assert.equal(projected.nodes.length,response.nodes.length)
    assert.ok(projected.nodes.every(node => !Object.hasOwn(node,"lifecycle")))
    assert.rejects(() => invoke("discoverStructure",{requester:{id:"forged"}}),/denied/)
    assert.rejects(() => invoke("discoverStructure",{requester:viewer,limit:2001}),/limit/)
    const bounded = await invoke("discoverStructure",{requester:viewer,limit:1})
    assert.equal(bounded.truncated,true)
    assert.ok(bounded.total > bounded.nodes.length)
    assert.match(buildStructuralProjection(bounded).limitations.join(" "),/incomplete/)
    await invoke("unregisterInstance",{entity:unauthorized})
    assert.ok(!(await invoke("discoverStructure",{requester:viewer})).nodes.some(node => node.name === "unauthorized"))
    await invoke("unregisterInstance",{entity:viewer})
    assert.rejects(() => invoke("discoverStructure",{requester:viewer}),/denied/)
})

test("structural authorization does not expand semantic discovery", async () => {
    const {host,invoke} = await setup()
    const viewer = {id:"viewer"}
    await invoke("registerInstance",{entity:viewer,owner:host,moduleId:"kuinu.Workspace"})
    const resolver = new SemanticResolver({
        readSnapshot:() => invoke("semanticSnapshot",{}),
        canRead:({requester},node) => invoke("authorizeSemanticRead",{requester,semanticId:node.id})
    })
    const structural = await invoke("discoverStructure",{requester:viewer})
    assert.ok(structural.nodes.some(node => node.kind === "class" && node.classId === "kuinu.Workspace"))
    assert.deepEqual(await resolver.discover({requester:viewer},{kind:"class"}),[])
})
