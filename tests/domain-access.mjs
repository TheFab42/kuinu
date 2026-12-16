import assert from "node:assert/strict"
import {Gate} from "../public/kuinuCore/Gate.js"
import {InstanceLifecycle} from "../public/kuinuCore/InstanceLifecycle.js"
import {ModuleRegistry} from "../public/kuinuCore/ModuleRegistry.js"

const names = ["Caller","Self","Descendants","Ancestors","Branch","Global","Explicit","Default",
    "BadNull","BadPolicy","BadOperation","BadExplicit","UnknownExplicit"]
const path = "data:text/javascript," + encodeURIComponent(names.map(name =>
    `export class ${name} { static type = "Infrastructure" }`).join("\n"))
const component = access => access === undefined ? {path} : {path,access}
const domain = (domains = {}) => ({infrastructure:{Caller:component()},domains})
const model = domain({
    demo:domain({
        auth:domain({nested:domain()}),
        authentication:domain(),
        persons:domain({editor:domain()})
    }),
    widgets:domain()
})
Object.assign(model.domains.demo.domains.auth.infrastructure,{
    Self:component({instantiate:"self"}),
    Descendants:component({instantiate:"descendants"}),
    Ancestors:component({instantiate:"ancestors"}),
    Branch:component({instantiate:"branch"}),
    Global:component({instantiate:"global"}),
    Explicit:component({instantiate:{scope:"explicit",domains:["kuinu.demo.persons"]}}),
    Default:component(),
    BadNull:{path,access:null},
    BadPolicy:component({instantiate:"unknown"}),
    BadOperation:component({other:"global"}),
    BadExplicit:component({instantiate:{scope:"explicit",domains:[]}}),
    UnknownExplicit:component({instantiate:{scope:"explicit",domains:["kuinu.missing"]}})
})
const host = {id:"host"}, token = {}
const gate = new Gate({parent:host,parentClass:"Kuinu",accessToken:token,
    accept:{connectRegistry2Kuinu:{localId:"registry",level:"instance"}}})
host.accept = connection => gate.accept({accessToken:token,connection})
const registry = new ModuleRegistry({kuinu:host,instanceLifecycle:new InstanceLifecycle()})
const invoke = (functionname,args = {}) => gate.invoke({entity:registry,service:"registry",functionname,args})
const originalFetch = globalThis.fetch
globalThis.fetch = async url => ({ok:true,url:String(url),
    json:async () => String(url).endsWith("application.json") ? {} : model})
try {
    await invoke("loadKuinuDomainModel",{path:"https://fixture.invalid/framework.json"})
    await invoke("loadDomainModel",{path:"https://fixture.invalid/application.json"})
} finally {
    globalThis.fetch = originalFetch
}
const callers = new Map([["kuinu",host]])
for (const domainId of ["kuinu.demo","kuinu.demo.auth","kuinu.demo.auth.nested",
    "kuinu.demo.authentication","kuinu.demo.persons","kuinu.demo.persons.editor","kuinu.widgets"]) {
    const caller = {id:domainId}
    await invoke("registerInstance",{entity:caller,owner:host,moduleId:domainId + ".Caller"})
    callers.set(domainId,caller)
}
const target = "kuinu.demo.auth"
for (const [name,source,allowed] of [
    ["Self",target,true],["Self","kuinu.demo",false],
    ["Descendants",target,true],["Descendants",target + ".nested",true],
    ["Descendants","kuinu.demo.authentication",false],
    ["Ancestors","kuinu",true],["Ancestors",target,true],["Ancestors",target + ".nested",false],
    ["Branch","kuinu.demo.persons",true],["Branch","kuinu.widgets",false],
    ["Global","kuinu.widgets",true],
    ["Explicit","kuinu.demo.persons",true],["Explicit","kuinu.demo.persons.editor",false],
    ["Default",target,true],["Default","kuinu.demo",false]
]) {
    const request = () => invoke("getModule",{className:name,domain:target,requestor:callers.get(source)})
    if (allowed) assert.equal((await request()).id,target + "." + name)
    else await assert.rejects(request,/instantiation denied/)
}
await assert.rejects(() => invoke("getModule",{className:"Global",domain:target,requestor:{}}),/instantiation denied/)
const snapshot = await invoke("semanticSnapshot")
for (const name of ["BadNull","BadPolicy","BadOperation","BadExplicit","UnknownExplicit"]) {
    assert.ok(!snapshot.classes.some(entry => entry.id === target + "." + name))
    assert.ok(snapshot.registrationDiagnostics.some(entry => entry.entity === target + "." + name))
}
console.log("Domain access checks passed")
