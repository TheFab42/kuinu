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
