import test from "node:test"
import assert from "node:assert/strict"
import {Gate} from "../public/kuinuCore/Gate.js"
import {ModuleRegistry} from "../public/kuinuCore/ModuleRegistry.js"
import {InstanceLifecycle} from "../public/kuinuCore/InstanceLifecycle.js"
import {SemanticIdentity as identity} from "../public/kuinuCore/SemanticIdentity.js"
import {buildDomainModelProjection} from "../public/domains/demo/runtimeExplorer/authorizedProjection.js"
import {buildDomainTreeLayout} from "../public/domains/demo/runtimeExplorer/domainModelLayout.js"

const fixtureUrl = new URL("./fixtures/DeclaredOwnershipComponents.mjs",import.meta.url).href
const component = (access = {}) => ({path:fixtureUrl,access})
async function setup() {
    const host={id:"test-host"},token={}
    const gate=new Gate({parent:host,parentClass:"Kuinu",accessToken:token,
        accept:{connectRegistry2Kuinu:{localId:"registry",level:"instance"}}})
    host.accept=connection=>gate.accept({accessToken:token,connection})
    const registry=new ModuleRegistry({kuinu:host,instanceLifecycle:new InstanceLifecycle()})
    const invoke=(functionname,args={})=>gate.invoke({entity:registry,service:"registry",functionname,args})
    const model={
        discovery:{structure:{scope:"explicit",domains:["kuinu.demo"]}},
        infrastructure:{Viewer:component({receiveIntents:"global"})},
        domains:{
            demo:{
                discovery:{structure:"self"},
                infrastructure:{
                    Viewer:component({receiveIntents:"self"}),
                    External:component({receiveIntents:"descendants"}),
                    Secret:component({receiveIntents:"self"})
                },
                domains:{
                    child:{
                        discovery:{structure:"ancestors"},
                        infrastructure:{Viewer:component({instantiate:"self",receiveIntents:"ancestors"})},
                        domains:{grandchild:{infrastructure:{Viewer:component({receiveIntents:"branch"})}}}
                    },
                    sibling:{
                        discovery:{structure:"ancestors"},
                        infrastructure:{Viewer:component({receiveIntents:"branch"})}
                    },
                    empty:{discovery:{structure:"ancestors"},domains:{deeper:{domains:{}}}},
                    private:{discovery:{structure:"self"},infrastructure:{Viewer:component({receiveIntents:"global"})}}
                }
            },
            outside:{
                discovery:{structure:{scope:"explicit",domains:["kuinu.demo"]}},
                infrastructure:{
                    Viewer:component({receiveIntents:{scope:"explicit",domains:["kuinu.demo"]}}),
                    External:component({receiveIntents:"global"})
                }
            }
        }
    }
    const previousFetch=globalThis.fetch
    globalThis.fetch=async url=>({ok:true,url:String(url),json:async()=>model})
    try {await invoke("loadKuinuDomainModel",{path:"https://fixture.invalid/domain.json"})}
    finally {globalThis.fetch=previousFetch}
    const viewer={id:"viewer"}
    await invoke("registerInstance",{entity:viewer,owner:host,moduleId:"kuinu.demo.Viewer"})
    return {host,viewer,invoke}
}
const get=(projection,id)=>projection.nodes.find(node=>node.id===id)
const permits=(projection,from,to,operation="receiveIntents")=>projection.authorization.some(edge=>
    edge.from===identity.class(from)&&edge.to===identity.class(to)&&edge.operation===operation)

test("full permitted recursive hierarchy preserves empty domains and declared classes without instantiation",async()=>{
    const {viewer,invoke}=await setup()
    const first=await invoke("discoverDomainModel",{requester:viewer})
    const p=buildDomainModelProjection(first)
    assert.deepEqual(first,await invoke("discoverDomainModel",{requester:viewer}))
    assert.equal(p.revision,null)
    for (const domain of ["kuinu","kuinu.demo","kuinu.demo.child","kuinu.demo.child.grandchild",
        "kuinu.demo.empty","kuinu.demo.empty.deeper","kuinu.demo.sibling","kuinu.outside"]) {
        assert.ok(get(p,identity.domain(domain)),domain)
    }
    assert.equal(get(p,identity.domain("kuinu.demo.private")),undefined)
    assert.equal(get(p,identity.class("kuinu.demo.private.Viewer")),undefined)
    assert.equal(get(p,identity.domain("kuinu.demo.empty")).counts.classes,0)
    assert.ok(p.edges.some(edge=>edge.kind==="domainContains"&&
        edge.from===identity.domain("kuinu.demo.child")&&edge.to===identity.domain("kuinu.demo.child.grandchild")))
    assert.ok(p.edges.some(edge=>edge.kind==="domainMember"&&
        edge.from===identity.domain("kuinu.demo.child")&&edge.to===identity.class("kuinu.demo.child.Viewer")))
    assert.ok(get(p,identity.class("kuinu.demo.child.Viewer")))
    assert.ok(!p.nodes.some(node=>node.kind==="instance"&&node.domain==="kuinu.demo.child"))
    assert.ok(p.nodes.every(node=>!Object.hasOwn(node,"entity")&&!Object.hasOwn(node,"policy")&&
        !Object.hasOwn(node,"declarations")&&!Object.hasOwn(node,"metadata")))
    assert.ok(p.authorization.every(edge=>
        p.nodes.some(node=>node.id===edge.from)&&p.nodes.some(node=>node.id===edge.to)))
    assert.deepEqual(get(p,identity.domain("kuinu.demo.empty.deeper")).counts,{classes:0,instances:0})
})

test("authorization respects actual registry access operations and all policy directions",async()=>{
    const {viewer,invoke}=await setup()
    const p=buildDomainModelProjection(await invoke("discoverDomainModel",{requester:viewer}))
    const demo="kuinu.demo.Viewer",child="kuinu.demo.child.Viewer",
        grandchild="kuinu.demo.child.grandchild.Viewer",
        sibling="kuinu.demo.sibling.Viewer",outside="kuinu.outside.Viewer"
    assert.equal(permits(p,demo,child),true,"ancestors: source is ancestor of receiver")
    assert.equal(permits(p,child,demo),false,"self: child sender denied for demo Viewer")
    assert.equal(permits(p,child,"kuinu.demo.External"),true,"descendants: child sender permitted")
    assert.equal(permits(p,outside,"kuinu.demo.External"),false)
    assert.equal(permits(p,child,sibling),true,"branch: sibling domain within parent subtree")
    assert.equal(permits(p,outside,sibling),false,"branch excludes external domain")
    assert.equal(permits(p,demo,outside),true,"explicit permits named source domain")
    assert.equal(permits(p,child,outside),false,"explicit excludes child source domain")
    assert.equal(permits(p,child,"kuinu.outside.External"),true,"global permits other domains")
    assert.equal(permits(p,demo,child,"instantiate"),false,"instantiate is separate from intent")
    assert.equal(permits(p,child,child,"instantiate"),true)
    assert.equal(permits(p,grandchild,child),false,"ancestors is not descendants")
    assert.equal(permits(p,demo,grandchild),false,"branch does not include parent ancestors")
    assert.equal(permits(p,child,grandchild),true,"branch includes its parent subtree")
    assert.ok(permits(p,demo,"kuinu.Root")===false)
    const backward=permits(p,demo,child),forward=permits(p,child,demo)
    assert.notEqual(backward,forward,"direction is not inferred bidirectionally")
})

test("live membership and scoped counts refresh after registration/removal; unauthorized mutation stays invisible",async()=>{
    const {viewer,invoke}=await setup()
    const before=buildDomainModelProjection(await invoke("discoverDomainModel",{requester:viewer}))
    const child={id:"created"},hidden={id:"private"}
    await invoke("registerInstance",{entity:child,owner:viewer,moduleId:"kuinu.demo.child.Viewer"})
    await invoke("registerInstance",{entity:hidden,owner:viewer,moduleId:"kuinu.demo.private.Viewer"})
    const after=buildDomainModelProjection(await invoke("discoverDomainModel",{requester:viewer}))
    assert.ok(after.nodes.some(node=>node.kind==="instance"&&node.name==="created"))
    assert.ok(!after.nodes.some(node=>node.kind==="instance"&&node.name==="private"))
    assert.equal(get(after,identity.domain("kuinu.demo.child")).counts.instances,
        get(before,identity.domain("kuinu.demo.child")).counts.instances+1)
    assert.equal(get(after,identity.domain("kuinu.demo.private")),undefined)
    assert.equal(after.revision,null)
    assert.ok(after.authorization.some(edge=>edge.operation==="receiveIntents"&&
        edge.from===get(after,identity.instance(JSON.parse(after.nodes.find(n=>n.name==="viewer").id)[1])).id&&
        edge.to===after.nodes.find(n=>n.name==="created").id))
    await invoke("unregisterInstance",{entity:child})
    const removed=buildDomainModelProjection(await invoke("discoverDomainModel",{requester:viewer}))
    assert.ok(!removed.nodes.some(node=>node.name==="created"))
    assert.equal(get(removed,identity.domain("kuinu.demo.child")).counts.instances,0)
})

test("limited or forged requests fail closed; pure layout is deterministic, nested and collapsible",async()=>{
    const {viewer,invoke}=await setup()
    await assert.rejects(()=>invoke("discoverDomainModel",{requester:{id:"forged"}}),/denied/)
    await assert.rejects(()=>invoke("discoverDomainModel",{requester:viewer,limit:2001}),/limit/)
    const bounded=await invoke("discoverDomainModel",{requester:viewer,limit:1})
    assert.equal(bounded.truncated,true)
    assert.ok(!bounded.edges.length)
    assert.ok(bounded.authorization.every(edge=>edge.from===bounded.nodes[0].id &&
        edge.to===bounded.nodes[0].id),"bounded view cannot reveal another endpoint")
    const p=buildDomainModelProjection(await invoke("discoverDomainModel",{requester:viewer}))
    const a=buildDomainTreeLayout(p,{mode:"Declared"})
    const b=buildDomainTreeLayout(p,{mode:"Declared"})
    assert.deepEqual([...a.positions],[...b.positions])
    assert.ok(a.positions.get(identity.domain("kuinu.demo.child.grandchild")).x >
        a.positions.get(identity.domain("kuinu.demo.child")).x)
    const live=buildDomainTreeLayout(p,{mode:"Live",expandedGroups:new Set(p.nodes.filter(n=>n.kind==="instance").map(n=>JSON.stringify(["componentGroup",n.domain,n.componentType])))})
    assert.ok(live.nodes.some(n=>n.kind==="instance"))
    assert.ok(!live.nodes.some(n=>n.kind==="class"))
    const hidden=buildDomainTreeLayout(p,{mode:"Declared",collapsed:new Set([identity.domain("kuinu.demo")])})
    assert.ok(!hidden.positions.has(identity.domain("kuinu.demo.child")))
    const filtered=buildDomainTreeLayout(p,{mode:"Declared",filter:"grandchild"})
    assert.ok(filtered.positions.has(identity.domain("kuinu.demo.child.grandchild")))
    assert.ok(filtered.positions.has(identity.domain("kuinu.demo.child")))
    assert.ok(!filtered.positions.has(identity.domain("kuinu.outside")))
})

test("DTO guard rejects unauthorized endpoints and malformed authorizations",async()=>{
    const {viewer,invoke}=await setup()
    const raw=await invoke("discoverDomainModel",{requester:viewer})
    const hidden=structuredClone(raw)
    hidden.authorization.push({from:identity.class("kuinu.demo.private.Viewer"),
        to:identity.class("kuinu.demo.Viewer"),operation:"receiveIntents"})
    assert.throws(()=>buildDomainModelProjection(hidden),/authorization endpoint/)
    const corrupted=structuredClone(raw)
    corrupted.nodes.find(node=>node.kind==="domain").counts.classes=-1
    assert.throws(()=>buildDomainModelProjection(corrupted),/domain counts/)
})
