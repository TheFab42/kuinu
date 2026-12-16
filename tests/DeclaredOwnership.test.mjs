import test from "node:test"
import assert from "node:assert/strict"
import {Gate} from "../public/kuinuCore/Gate.js"
import {ModuleRegistry} from "../public/kuinuCore/ModuleRegistry.js"
import {InstanceLifecycle} from "../public/kuinuCore/InstanceLifecycle.js"
import {SemanticResolver} from "../public/kuinuCore/SemanticResolver.js"
import {SemanticIdentity} from "../public/kuinuCore/SemanticIdentity.js"
import {buildStructuralProjection} from "../public/domains/runtimeExplorer/authorizedProjection.js"
import {expandDeclaredOwnership} from "../public/domains/runtimeExplorer/declaredOwnershipLayout.js"

const fixtureUrl = new URL("./fixtures/DeclaredOwnershipComponents.mjs", import.meta.url).href
const module = name => ({path:fixtureUrl})
const makeModel = ({bad = false, malformed = false, mandatoryOwner = false, optionalOwner = false} = {}) => ({
    discovery:{structure:{scope:"explicit",domains:["kuinu.demo"]}},
    infrastructure:{Root:module("Root"),...(bad ? {Bad:module("Bad")} : {}),
        ...(malformed ? {Malformed:module("Malformed")} : {}),
        ...(mandatoryOwner ? {MandatoryOwner:module("MandatoryOwner")} : {}),
        ...(optionalOwner ? {OptionalOwner:module("OptionalOwner")} : {})},
    domains:{
        demo:{
            discovery:{structure:"self"},
            infrastructure:{
                Viewer:module("Viewer"),Left:module("Left"),Right:module("Right"),
                Shared:module("Shared"),Recursive:module("Recursive")
            },
            domains:{
                private:{
                    discovery:{structure:"self"},
                    infrastructure:{Secret:module("Secret")}
                }
            }
        },
        external:{
            discovery:{structure:{scope:"explicit",domains:["kuinu.demo"]}},
            infrastructure:{External:module("External")}
        }
    }
})

async function setup(options = {}) {
    const host = {id:"test-host"}, token = {}
    const gate = new Gate({parent:host,parentClass:"Kuinu",accessToken:token,
        accept:{connectRegistry2Kuinu:{localId:"registry",level:"instance"}}})
    host.accept = connection => gate.accept({accessToken:token,connection})
    const registry = new ModuleRegistry({kuinu:host,instanceLifecycle:new InstanceLifecycle()})
    const invoke = (functionname,args = {}) =>
        gate.invoke({entity:registry,service:"registry",functionname,args})
    const previousFetch = globalThis.fetch
    const model = makeModel(options)
    globalThis.fetch = async url => ({ok:true,url:String(url),json:async () =>
        String(url).includes("application") ? {} : model})
    try {
        await invoke("loadKuinuDomainModel",{path:"https://fixture.invalid/framework.json"})
        await invoke("loadDomainModel",{path:"https://fixture.invalid/application.json"})
    } finally {
        globalThis.fetch = previousFetch
    }
    const viewer = {id:"viewer"}
    await invoke("registerInstance",{entity:viewer,owner:host,moduleId:"kuinu.demo.Viewer"})
    return {host,viewer,invoke}
}
const classId = SemanticIdentity.class

test("declared class ownership exists without creating its child instances", async () => {
    const {viewer,invoke} = await setup()
    const discovery = await invoke("discoverStructure",{requester:viewer})
    const projected = buildStructuralProjection(discovery)
    assert.equal(discovery.complete,true)
    assert.equal(discovery.revision,null)
    const edges = projected.edges.filter(edge => edge.kind === "declaredOwns")
    assert.ok(edges.some(edge => edge.from === classId("kuinu.Root") &&
        edge.to === classId("kuinu.demo.Left")))
    assert.ok(edges.some(edge => edge.from === classId("kuinu.Root") &&
        edge.to === classId("kuinu.external.External")), "cross-domain edge is declared and authorized")
    assert.ok(!edges.some(edge => edge.to === classId("kuinu.demo.private.Secret")),
        "unauthorized endpoint prevents publication of its relationship")
    assert.ok(!projected.nodes.some(node => node.classId === "kuinu.demo.private.Secret"))
    assert.ok(!projected.nodes.some(node => node.kind === "instance" && node.name !== "viewer"))
    assert.ok(projected.nodes.every(node => !Object.hasOwn(node,"declarations") &&
        !Object.hasOwn(node,"ownership") && !Object.hasOwn(node,"entity")))
    assert.ok(edges.every(edge => projected.nodes.some(node => node.id === edge.from) &&
        projected.nodes.some(node => node.id === edge.to)))
    assert.deepEqual(await invoke("discoverStructure",{requester:viewer}),discovery,
        "authorized discovery must be deterministic for unchanged instance identity")
    const resolver = new SemanticResolver({
        readSnapshot:()=>invoke("semanticSnapshot"),
        canRead:({requester},node)=>invoke("authorizeSemanticRead",{requester,semanticId:node.id})
    })
    assert.deepEqual(await resolver.discover({requester:viewer},{kind:"class"}),[],
        "structural permission does not grant semantic discovery")
})

test("layers without declared composition retain ordinary instance registration", async () => {
    const {viewer,invoke} = await setup()
    await assert.doesNotReject(() => invoke("registerInstance", {
        entity: {id:"child"}, owner: viewer, moduleId:"kuinu.demo.Left", layer:"Viewer"
    }))
})

test("multiple class ownership paths and recursive composition remain bounded", async () => {
    const {viewer,invoke} = await setup()
    const projected = buildStructuralProjection(await invoke("discoverStructure",{requester:viewer}))
    const classes = new Map(projected.nodes.filter(node => node.kind === "class")
        .map(node => [node.id,{id:node.id,name:node.classId,componentType:node.componentType}]))
    const declared = projected.edges.filter(edge => edge.kind === "declaredOwns")
    const tree = expandDeclaredOwnership(classes,declared)
    const shared = classId("kuinu.demo.Shared")
    assert.equal(tree.truncated,false)
    assert.equal(tree.edges.filter(edge =>
        tree.components.get(edge.to)?.id === shared &&
        !tree.components.get(edge.to)?.recursive).length,2,
        "same class must appear underneath both declared owners")
    assert.ok(tree.recursivePaths >= 2, "each recursive branch must terminate")
    assert.ok([...tree.components.values()].some(node => node.recursive))
    const limited = expandDeclaredOwnership(classes,declared,{limit:5})
    assert.equal(limited.truncated,true)
    assert.ok(limited.components.size <= 5)
    assert.deepEqual([...tree.components.entries()],
        [...expandDeclaredOwnership(classes,[...declared].reverse()).components.entries()],
        "path layout must not depend on discovery edge order")
})

test("unresolved ownership references are rejected at registry load", async () => {
    const {invoke} = await setup({bad:true})
    const snapshot = await invoke("semanticSnapshot")
    assert.ok(snapshot.classes.some(entry => entry.id === "kuinu.demo.Viewer"))
    assert.ok(!snapshot.classes.some(entry => entry.id === "kuinu.Bad"))
    assert.ok(snapshot.registrationDiagnostics.some(entry =>
        entry.entity === "kuinu.Bad" && entry.reason.includes("invalid declared ownership target")))
})
test("malformed ownership declarations are rejected before class publication", async () => {
    const {invoke} = await setup({malformed:true})
    const snapshot = await invoke("semanticSnapshot")
    assert.ok(snapshot.classes.some(entry => entry.id === "kuinu.demo.Viewer"))
    assert.ok(!snapshot.classes.some(entry => entry.id === "kuinu.Malformed"))
    assert.ok(snapshot.registrationDiagnostics.some(entry =>
        entry.entity === "kuinu.Malformed" && entry.reason.includes("invalid ownership children")))
})
test("mandatory composition failure rejects only the dependent owner", async () => {
    const {invoke} = await setup({mandatoryOwner:true})
    const snapshot = await invoke("semanticSnapshot")
    assert.ok(snapshot.classes.some(entry => entry.id === "kuinu.demo.Viewer"))
    assert.ok(!snapshot.classes.some(entry => entry.id === "kuinu.MandatoryOwner"))
    assert.ok(snapshot.registrationDiagnostics.some(entry =>
        entry.entity === "kuinu.MandatoryOwner" && entry.reason.includes("mandatory composition participant unavailable")))
})
test("optional composition failure removes the member and retains its owner", async () => {
    const {invoke} = await setup({optionalOwner:true})
    const snapshot = await invoke("semanticSnapshot")
    const owner = snapshot.classes.find(entry => entry.id === "kuinu.OptionalOwner")
    assert.ok(owner)
    assert.deepEqual(owner.entityDeclaration.layer.composition, {})
    assert.ok(snapshot.registrationDiagnostics.some(entry =>
        entry.entity === "kuinu.OptionalOwner" && entry.reason.includes("optional composition participant unavailable")))
})
test("caller binding and runtime ownership remain independent", async () => {
    const {viewer,invoke} = await setup()
    await assert.rejects(() => invoke("discoverStructure",{requester:{id:"forged"}}),/denied/)
    const child = {id:"live-child"}
    await invoke("registerInstance",{entity:child,owner:viewer,moduleId:"kuinu.demo.Left"})
    const projected = buildStructuralProjection(await invoke("discoverStructure",{requester:viewer}))
    assert.ok(projected.edges.some(edge => edge.kind === "owns"))
    assert.ok(projected.edges.some(edge => edge.kind === "declaredOwns"))
    assert.ok(projected.edges.every(edge => edge.kind !== "owns" ||
        JSON.parse(edge.from)[0] === "instance"))
    const bounded = await invoke("discoverStructure",{requester:viewer,limit:1})
    assert.equal(bounded.truncated,true)
    assert.ok(!bounded.edges.length)
})
