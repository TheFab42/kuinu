import test from "node:test"
import assert from "node:assert/strict"
import {Gate} from "../public/kuinuCore/Gate.js"
import {ModuleRegistry} from "../public/kuinuCore/ModuleRegistry.js"
import {InstanceLifecycle} from "../public/kuinuCore/InstanceLifecycle.js"
import {SemanticResolver} from "../public/kuinuCore/SemanticResolver.js"
import {SemanticIdentity as identity} from "../public/kuinuCore/SemanticIdentity.js"
import {buildStructuralProjection} from "../public/domains/runtimeExplorer/authorizedProjection.js"

const setup = async () => {
    const host = {id:"host"}, token = {}
    const gate = new Gate({parent:host,parentClass:"Kuinu",accessToken:token,
        accept:{connectRegistry2Kuinu:{localId:"registry",level:"instance"}}})
    host.accept = connection => gate.accept({accessToken:token,connection})
    const lifecycle = new InstanceLifecycle()
    const registry = new ModuleRegistry({kuinu:host,instanceLifecycle:lifecycle})
    const invoke = (functionname,args) => gate.invoke({entity:registry,service:"registry",functionname,args})
    const originalFetch = globalThis.fetch
    const workspacePath = new URL("../public/kuinuCore/Workspace.js",import.meta.url).href
    const workspace = overrides => ({path:workspacePath,...overrides})
    const model = {
        discovery:{structure:"self"},
        infrastructure:{Workspace:workspace()},
        domains:{
            demo:{
                discovery:{structure:"ancestors"},
                infrastructure:{Workspace:workspace()},
                domains:{
                    nested:{infrastructure:{Workspace:workspace()}},
                    private:{discovery:{structure:"self"},infrastructure:{Workspace:workspace()}},
                    override:{infrastructure:{Workspace:workspace({discovery:{structure:"self"}})}}
                }
            }
        }
    }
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
    const child = {id:"demo-child",parent:null}
    const nested = {id:"nested-child"}
    const privateChild = {id:"private-child"}
    const overridden = {id:"overridden-child"}
    child.parent = viewer
    await invoke("registerInstance",{entity:child,owner:viewer,moduleId:"kuinu.demo.Workspace"})
    await invoke("registerInstance",{entity:nested,owner:child,moduleId:"kuinu.demo.nested.Workspace"})
    await invoke("registerInstance",{entity:privateChild,owner:viewer,moduleId:"kuinu.demo.private.Workspace"})
    await invoke("registerInstance",{entity:overridden,owner:viewer,moduleId:"kuinu.demo.override.Workspace"})
    const response = await invoke("discoverStructure",{requester:viewer,limit:500})
    assert.equal(response.complete,true)
    assert.equal(response.truncated,false)
    assert.equal(response.revision,null, "unauthorized global mutations must not leak through revision")
    assert.ok(response.nodes.some(node => node.kind === "instance" && node.name === "viewer"))
    assert.ok(response.nodes.some(node => node.kind === "instance" && node.name === "demo-child"))
    assert.ok(response.nodes.some(node => node.kind === "instance" && node.name === "nested-child"),
        "closest ancestor domain policy must be inherited")
    assert.ok(!response.nodes.some(node => node.kind === "instance" &&
        ["private-child","overridden-child"].includes(node.name)),
        "nested domain and component overrides must deny independently of inherited access")
    const visibleOwner = response.nodes.find(node => node.name === "viewer").id
    const visibleChild = response.nodes.find(node => node.name === "demo-child").id
    assert.ok(response.edges.some(edge => edge.kind === "owns" &&
        edge.from === visibleOwner && edge.to === visibleChild))
    assert.ok(response.edges.some(edge => edge.kind === "parentOf" &&
        edge.from === visibleOwner && edge.to === visibleChild))
    assert.ok(!response.edges.some(edge => edge.to === identity.instance("hidden-id")))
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

test("structural discovery never exposes hidden parent identities", async () => {
    const {host,invoke} = await setup()
    const viewer = {id:"viewer"}
    const hiddenParent = {id:"hidden-parent"}
    const child = {id:"visible-child",parent:hiddenParent}
    await invoke("registerInstance",{entity:viewer,owner:host,moduleId:"kuinu.Workspace"})
    await invoke("registerInstance",{entity:hiddenParent,owner:viewer,moduleId:"kuinu.demo.private.Workspace"})
    await invoke("registerInstance",{entity:child,owner:viewer,moduleId:"kuinu.demo.Workspace"})
    const response = await invoke("discoverStructure",{requester:viewer,limit:500})
    const visibleChild = response.nodes.find(node => node.name === "visible-child")
    assert.ok(visibleChild)
    assert.ok(!response.nodes.some(node => node.name === "hidden-parent"))
    assert.ok(response.nodes.every(node => !Object.hasOwn(node,"parentId") && !Object.hasOwn(node,"ownerId")))
    assert.ok(!response.edges.some(edge => edge.kind === "parentOf" && edge.to === visibleChild.id))
    assert.ok(response.edges.some(edge => edge.kind === "owns" && edge.to === visibleChild.id))
})
