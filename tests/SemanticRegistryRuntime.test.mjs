import test from "node:test"
import assert from "node:assert/strict"
import {readFileSync} from "node:fs"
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

test("file-backed concepts preserve semantic identity and inline knowledge", async () => {
    const host = {id:"host"}, token = {}
    const gate = new Gate({parent:host,parentClass:"Kuinu",accessToken:token,
        accept:{connectRegistry2Kuinu:{localId:"registry",level:"instance"}}})
    host.accept = connection=>gate.accept({accessToken:token,connection})
    const registry = new ModuleRegistry({kuinu:host,instanceLifecycle:new InstanceLifecycle()})
    const invoke = (functionname,args)=>gate.invoke({entity:registry,service:"registry",functionname,args})
    const originalFetch = globalThis.fetch
    const requests = []
    globalThis.fetch = async url => {
        requests.push(String(url))
        return {ok:true,url:String(url),json:async()=>String(url).endsWith("pizza.json")
            ? {description:"Pizza factory"}
            : {knowledge:{concepts:{pizzaFactory:{path:"./pizza.json"},inline:{description:"Inline"}}}}}
    }
    try { await invoke("loadKuinuDomainModel",{path:"https://fixture.invalid/domain.json"}) }
    finally { globalThis.fetch = originalFetch }
    assert.ok(requests.includes("https://fixture.invalid/pizza.json"))
    const snapshot = await invoke("semanticSnapshot",{})
    assert.deepEqual(snapshot.domains[0].metadata.knowledge.concepts,
        {pizzaFactory:{description:"Pizza factory"},inline:{description:"Inline"}})
    const resolver = new SemanticResolver({readSnapshot:()=>snapshot,canRead:()=>true})
    const result = await resolver.describe({}, {semanticId:id.concept("kuinu","pizzaFactory")})
    assert.equal(result.node.description,"Pizza factory")
})

test("parallel Pizza Ordering, Runtime Explorer and Academy domains survive a recoverable defect", async () => {
    const host = {id:"host"}, token = {}
    const gate = new Gate({parent:host,parentClass:"Kuinu",accessToken:token,
        accept:{connectRegistry2Kuinu:{localId:"registry",level:"instance"}}})
    host.accept = connection=>gate.accept({accessToken:token,connection})
    const registry = new ModuleRegistry({kuinu:host,instanceLifecycle:new InstanceLifecycle()})
    const invoke = (functionname,args)=>gate.invoke({entity:registry,service:"registry",functionname,args})
    const dataModule = source => "data:text/javascript," + encodeURIComponent(source)
    const concept = name => ({identity:{id:name,name,type:"Concept"},semantics:{description:name}})
    const frameworkUrl = "https://fixture.invalid/framework.json"
    const modelUrl = "https://fixture.invalid/parallel.json"
    const model = {
        pizzaOrdering:{
            semantics:{knowledgeImports:["kuinu.runtimeExplorer","kuinu.notRegistered"]},
            knowledge:{concepts:{
                healthy:concept("healthy"),
                malformed:{identity:{id:"malformed",name:"Malformed",type:"NotConcept"}},
                brokenRelation:{...concept("brokenRelation"),relations:{unknownVocabulary:["healthy"]}},
                missingTarget:{...concept("missingTarget"),relations:{uses:["notRegistered"]}},
                referencesRejected:{...concept("referencesRejected"),relations:{uses:["brokenRelation"]}},
                shared:concept("shared")
            }},
            infrastructure:{
                PizzaOrderingService:{path:dataModule("export class PizzaOrderingService { static type = 'Infrastructure' }")},
                MissingExport:{path:dataModule("export const Other = 1")},
                BrokenModule:{path:dataModule("export class {")},
                MissingPath:{path:""},
                MissingModule:{path:"./missing-module.js"},
                InvalidDeclaration:{path:dataModule("export class InvalidDeclaration { static type = 'Workspace'; static declaration = { layer: 'InvalidDeclaration', ownership: { children: [{}] } } }")}
            }
        },
        runtimeExplorer:{
            knowledge:{concepts:{shared:concept("shared")}},
            infrastructure:{RuntimeExplorerService:{path:dataModule("export class RuntimeExplorerService { static type = 'Infrastructure' }")}}
        },
        development:{domains:{learning:{
            knowledge:{concepts:{aiArchitectureLearningPath:concept("aiArchitectureLearningPath")}},
            infrastructure:{AcademyService:{path:dataModule("export class AcademyService { static type = 'Infrastructure' }")}}
        }}}
    }
    const originalFetch = globalThis.fetch
    globalThis.fetch = async url => {
        const href = String(url)
        if (href === frameworkUrl) return {ok:true,url:href,json:async()=>({domains:{}})}
        if (href === modelUrl) return {ok:true,url:href,json:async()=>model}
        if (href.endsWith("not-registered.json")) return {ok:false,status:404,url:href,json:async()=>({})}
        return {ok:false,status:404,url:href,json:async()=>({})}
    }
    try {
        await invoke("loadKuinuDomainModel",{path:frameworkUrl})
        await invoke("loadDomainModel",{path:modelUrl})
    } finally { globalThis.fetch = originalFetch }

    const snapshot = await invoke("semanticSnapshot",{})
    const domains = new Map(snapshot.domains.map(node=>[node.id,node]))
    const pizza = domains.get("kuinu.pizzaOrdering")
    assert.deepEqual(Object.keys(pizza.metadata.knowledge.concepts),["healthy"])
    assert.equal(pizza.knowledgeStatus.complete,false)
    assert.equal(domains.get("kuinu.runtimeExplorer").metadata.knowledge.concepts.shared,undefined)
    assert.equal(domains.get("kuinu.runtimeExplorer").knowledgeStatus.complete,false)
    assert.equal(domains.get("kuinu.development.learning").knowledgeStatus.complete,true)
    assert.equal(domains.get("kuinu.development.learning").metadata.knowledge.concepts.aiArchitectureLearningPath.identity.id,
        "aiArchitectureLearningPath")
    assert.deepEqual(new Set(snapshot.classes.map(entry=>entry.id)),new Set([
        "kuinu.pizzaOrdering.PizzaOrderingService",
        "kuinu.runtimeExplorer.RuntimeExplorerService",
        "kuinu.development.learning.AcademyService"
    ]))
    assert.ok(snapshot.registrationDiagnostics.some(entry=>entry.entity==="kuinu.pizzaOrdering.BrokenModule"))
    assert.ok(snapshot.registrationDiagnostics.some(entry=>entry.entity==="kuinu.pizzaOrdering.MissingPath"))
    assert.ok(snapshot.registrationDiagnostics.some(entry=>entry.entity==="kuinu.pizzaOrdering.MissingModule"))
    assert.ok(snapshot.registrationDiagnostics.some(entry=>entry.entity==="kuinu.pizzaOrdering.InvalidDeclaration"))
    assert.ok(!snapshot.classes.some(entry=>entry.id==="kuinu.pizzaOrdering.InvalidDeclaration"))
    assert.ok(snapshot.registrationDiagnostics.some(entry=>entry.entity==="kuinu.pizzaOrdering.MissingExport"))
    assert.ok(snapshot.registrationDiagnostics.some(entry=>entry.entity==="kuinu.pizzaOrdering:referencesRejected"))
    assert.ok(snapshot.registrationDiagnostics.some(entry=>entry.entity==="kuinu.pizzaOrdering:shared"))
})

const entityModule = source => "data:text/javascript," + encodeURIComponent(source)

async function loadIdentityModel(model) {
    const host = {id:"host"}, token = {}
    const gate = new Gate({parent:host,parentClass:"Kuinu",accessToken:token,
        accept:{connectRegistry2Kuinu:{localId:"registry",level:"instance"}}})
    host.accept = connection => gate.accept({accessToken:token,connection})
    const registry = new ModuleRegistry({kuinu:host,instanceLifecycle:new InstanceLifecycle()})
    const invoke = (functionname,args = {}) => gate.invoke({entity:registry,service:"registry",functionname,args})
    const originalFetch = globalThis.fetch
    globalThis.fetch = async url => ({ok:true,url:String(url),json:async()=>model})
    try { await invoke("loadKuinuDomainModel",{path:"https://fixture.invalid/domain.json"}) }
    finally { globalThis.fetch = originalFetch }
    return {host,invoke}
}

test("one class has one entity and independently authorized domain registrations", async () => {
    const path = entityModule(`export class Shared {
        static type = "Workspace"
        static declaration = {identity:{id:"Shared",name:"Shared",type:"Workspace"}}
    }`)
    const {host,invoke} = await loadIdentityModel({domains:{
        alpha:{discovery:{read:"self"},infrastructure:{Shared:{path,discovery:{structure:"self",read:"self"}}}},
        beta:{infrastructure:{Shared:{path,discovery:{structure:"global",read:"self"},access:{instantiate:"global"}}}}
    }})
    const snapshot = await invoke("semanticSnapshot")
    const shared = snapshot.entities.filter(entry => entry.entityId === "Shared")
    assert.equal(shared.length,1)
    assert.deepEqual(shared[0].registrations,["kuinu.alpha.Shared","kuinu.beta.Shared"])
    assert.ok(!snapshot.registrationDiagnostics.some(entry => entry.reason.includes("duplicate entity identity")))
    const alpha = {id:"alpha"}, beta = {id:"beta"}
    await invoke("registerInstance",{entity:alpha,owner:host,moduleId:"kuinu.alpha.Shared"})
    await invoke("registerInstance",{entity:beta,owner:host,moduleId:"kuinu.beta.Shared"})
    const alphaView = await invoke("discoverStructure",{requester:alpha})
    const betaView = await invoke("discoverStructure",{requester:beta})
    assert.ok(alphaView.nodes.some(node => node.classId === "kuinu.alpha.Shared"))
    assert.ok(alphaView.nodes.some(node => node.classId === "kuinu.beta.Shared"))
    assert.ok(!betaView.nodes.some(node => node.classId === "kuinu.alpha.Shared"))
    assert.equal(await invoke("authorizeSemanticRead",{requester:alpha,semanticId:id.class("kuinu.beta.Shared")}),false)
    assert.equal(await invoke("authorizeSemanticRead",{requester:beta,semanticId:id.class("kuinu.beta.Shared")}),true)
    const resolver = new SemanticResolver({readSnapshot:()=>invoke("semanticSnapshot"),
        canRead:({requester},node)=>invoke("authorizeSemanticRead",{requester,semanticId:node.id})})
    const entities = await resolver.discover({requester:alpha},{kind:"entity"})
    assert.deepEqual(entities.find(entry => entry.entityId === "Shared").registrations,["kuinu.alpha.Shared"])
    await assert.rejects(() => invoke("getModule",{className:"Shared",domain:"kuinu.alpha",requestor:beta}),/instantiation denied/)
    assert.equal((await invoke("getModule",{className:"Shared",domain:"kuinu.beta",requestor:alpha})).id,"kuinu.beta.Shared")
})

test("missing external knowledge is unavailable during framework bootstrap and rejected after application load", async () => {
    const path = entityModule(`export class Shared {
        static type = "Workspace"
        static declaration = {identity:{id:"Shared",name:"Shared",type:"Workspace"},
            relations:{represents:["kuinu.external:missing"]}}
    }`)
    const invalid = entityModule(`export class Invalid {
        static type = "Workspace"
        static declaration = {identity:{id:"Invalid",name:"Invalid",type:"Workspace"},
            relations:{represents:["kuinu.external:missing","Missing"]}}
    }`)
    const mixed = entityModule(`export class Mixed {
        static type = "Workspace"
        static declaration = {identity:{id:"Mixed",name:"Mixed",type:"Workspace"},
            relations:{represents:["kuinu.external:missing"],uses:["Invalid"]}}
    }`)
    const model = {domains:{
        alpha:{infrastructure:{Shared:{path},Mixed:{path:mixed},Invalid:{path:invalid}}},
        beta:{infrastructure:{Shared:{path}}}
    }}
    const {invoke} = await loadIdentityModel(model)
    const bootstrap = await invoke("semanticSnapshot")
    assert.deepEqual(bootstrap.classes.map(entry => entry.id),["kuinu.alpha.Shared","kuinu.beta.Shared"])
    assert.ok(!bootstrap.entities.some(entry => entry.entityId === "Shared"))
    assert.ok(bootstrap.registrationDiagnostics.some(entry => entry.entity === "kuinu.alpha.Invalid" &&
        entry.status === "unavailable" && entry.reason.includes("Missing")))
    assert.ok(bootstrap.registrationDiagnostics.some(entry => entry.entity === "kuinu.alpha.Mixed" &&
        entry.status === "unavailable" && entry.reason.includes("Invalid")))
    for (const entity of ["kuinu.alpha.Shared","kuinu.beta.Shared"]) {
        assert.ok(bootstrap.registrationDiagnostics.some(entry => entry.entity === entity && entry.status === "incomplete"))
    }
    const originalFetch = globalThis.fetch
    globalThis.fetch = async url => ({ok:true,url:String(url),json:async()=>({})})
    try { await invoke("loadDomainModel",{path:"https://fixture.invalid/application.json"}) }
    finally { globalThis.fetch = originalFetch }
    const complete = await invoke("semanticSnapshot")
    assert.deepEqual(complete.classes,[])
    for (const entity of ["kuinu.alpha.Shared","kuinu.beta.Shared"]) {
        assert.ok(complete.registrationDiagnostics.some(entry => entry.entity === entity && entry.status === "unavailable"))
    }
})

test("conflicting sources and rejected relationships remain contained across repeated registrations", async () => {
    const shared = entityModule(`export class Shared {
        static type = "Workspace"
        static declaration = {identity:{id:"Conflict",name:"Conflict",type:"Workspace"}}
    }`)
    const other = entityModule(`export class Other {
        static type = "Workspace"
        static declaration = {identity:{id:"Conflict",name:"Conflict",type:"Workspace"}}
    }`)
    const broken = entityModule(`export class Broken {
        static type = "Workspace"
        static declaration = {identity:{id:"Broken",name:"Broken",type:"Workspace"},relations:{uses:["Missing"]}}
    }`)
    const healthy = entityModule(`export class Healthy {
        static type = "Workspace"
        static declaration = {identity:{id:"Healthy",name:"Healthy",type:"Workspace"}}
    }`)
    const owner = entityModule(`export class Owner {
        static type = "Workspace"
        static declaration = {identity:{id:"Owner",name:"Owner",type:"Workspace"},
            layer:{serviceContract:{health:{parameters:{}}},composition:{child:{entity:"Healthy",cardinality:"1"}}}}
    }`)
    const concept = (name,target) => ({identity:{id:name,name,type:"Concept"},relations:{uses:[target]}})
    const {invoke} = await loadIdentityModel({
        infrastructure:{Owner:{path:owner}},
        knowledge:{concepts:{dependsConflict:concept("dependsConflict","Conflict"),dependsBroken:concept("dependsBroken","Broken")}},
        domains:{
            alpha:{infrastructure:{Shared:{path:shared},Broken:{path:broken},Healthy:{path:healthy}}},
            beta:{infrastructure:{Shared:{path:shared},Other:{path:other},Broken:{path:broken},Healthy:{path:healthy}}}
        }
    })
    const snapshot = await invoke("semanticSnapshot")
    assert.deepEqual(snapshot.classes.map(entry => entry.id).sort(),["kuinu.alpha.Healthy","kuinu.beta.Healthy"])
    for (const entity of ["kuinu.alpha.Shared","kuinu.beta.Shared","kuinu.beta.Other"]) {
        assert.ok(snapshot.registrationDiagnostics.some(entry => entry.entity === entity && entry.reason.includes("duplicate entity identity")))
    }
    for (const entity of ["kuinu.alpha.Broken","kuinu.beta.Broken","kuinu:dependsConflict","kuinu:dependsBroken"]) {
        assert.ok(snapshot.registrationDiagnostics.some(entry => entry.entity === entity))
    }
    assert.ok(snapshot.registrationDiagnostics.some(entry => entry.entity === "kuinu.Owner" &&
        entry.reason.includes("mandatory composition participant unavailable")))
    assert.ok(!snapshot.entities.some(entry => ["Conflict","Broken","dependsConflict","dependsBroken"].includes(entry.entityId)))
    assert.deepEqual(snapshot.entities.find(entry => entry.entityId === "Healthy").registrations,
        ["kuinu.alpha.Healthy","kuinu.beta.Healthy"])
})

test("discovering a registered Academy engineering role grants neither private read nor instantiation", async () => {
    const role = JSON.parse(readFileSync(new URL("../public/kuinuCore/concepts/development/learning/roles/academyRoleFrameworkEngineer.json", import.meta.url)))
    const concept = name => ({identity:{id:name,name,type:"Concept"}})
    const vocabulary = Object.fromEntries(["requires","requiredBy","refersTo","referredBy"].map(name => [
        name, JSON.parse(readFileSync(new URL("../public/domains/knowledge/concepts/"+name+".json", import.meta.url)))
    ]))
    const targets = Object.values(role.relations).flat()
    const learning = Object.fromEntries(targets.filter(target => target.startsWith("kuinu.development.learning:"))
        .map(target => target.split(":")[1]).map(name => [name,concept(name)]))
    // Use the real registered refresher vocabulary and scopes introduced by the role.
    // The isolated fixture still grants no application knowledge or instantiation permissions.
    const refresherDirectory = new URL("../public/kuinuCore/concepts/development/learning/refreshers/", import.meta.url)
    learning.requiresRefresher = JSON.parse(readFileSync(new URL("requiresRefresher.json", refresherDirectory)))
    for (const reference of role.relations.requiresRefresher) {
        const name = reference.split(":")[1]
        learning[name] = JSON.parse(readFileSync(new URL(name + ".json", refresherDirectory)))
    }
    const modulePath = entityModule(`export class Reader {
        static type = "Workspace"
        static declaration = {identity:{id:"Reader",name:"Reader",type:"Workspace"}}
    }`)
    const secretPath = entityModule(`export class Secret {
        static type = "Workspace"
        static declaration = {identity:{id:"Secret",name:"Secret",type:"Workspace"}}
    }`)
    const {host,invoke} = await loadIdentityModel({knowledge:{concepts:vocabulary},domains:{
        development:{domains:{learning:{discovery:{read:"global"},knowledge:{concepts:{
            ...learning,academyRoleFrameworkEngineer:role
        }}},collaboration:{knowledge:{concepts:{
            executionAuthorization:concept("executionAuthorization"),aiKnowledgeMaintenance:concept("aiKnowledgeMaintenance")
        }}}}},
        alpha:{infrastructure:{Reader:{path:modulePath}}},
        privateApp:{discovery:{read:"self"},infrastructure:{Secret:{path:secretPath,discovery:{read:"self"}}}}
    }})
    const caller = {id:"reader",academyRole:"academyRoleFrameworkEngineer"}
    await invoke("registerInstance",{entity:caller,owner:host,moduleId:"kuinu.alpha.Reader"})
    const resolver = new SemanticResolver({readSnapshot:()=>invoke("semanticSnapshot"),canRead:({requester},node)=>
        invoke("authorizeSemanticRead",{requester,semanticId:node.id})})
    const result = await resolver.describe({requester:caller},{semanticId:id.concept("kuinu.development.learning","academyRoleFrameworkEngineer")})
    assert.equal(result.status,"resolved")
    assert.equal(await invoke("authorizeSemanticRead",{requester:caller,semanticId:id.class("kuinu.privateApp.Secret")}),false)
    await assert.rejects(()=>invoke("getModule",{className:"Secret",domain:"kuinu.privateApp",requestor:caller}),/instantiation denied/)
})
