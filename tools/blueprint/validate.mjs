import {readFileSync} from "node:fs"
import {pathToFileURL} from "node:url"

const schema=JSON.parse(readFileSync(new URL("./blueprint.schema.json",import.meta.url),"utf8"))
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k)
const object=v=>v!==null && typeof v==="object" && !Array.isArray(v)

// Deliberately limited to the keywords used by the versioned Blueprint schema.
function check(value,rule,path,errors){
    const fail=message=>errors.push({path,message})
    if(rule.$ref) return check(value,schema.$defs[rule.$ref.split("/").at(-1)],path,errors)
    if(rule.type && !(rule.type==="object"?object(value):rule.type==="array"?Array.isArray(value):rule.type==="integer"?Number.isInteger(value):typeof value===rule.type)){
        fail("Expected "+rule.type);return
    }
    if(own(rule,"const") && value!==rule.const) fail("Unexpected constant")
    if(rule.enum && !rule.enum.includes(value)) fail("Unsupported value")
    if(rule.minLength!==undefined && value.length<rule.minLength) fail("String too short")
    if(rule.minimum!==undefined && value<rule.minimum) fail("Number below minimum")
    if(rule.minItems!==undefined && value.length<rule.minItems) fail("Too few items")
    if(Array.isArray(value) && rule.items) value.forEach((v,i)=>check(v,rule.items,path+"/"+i,errors))
    if(object(value)){
        for(const key of rule.required??[]) if(!own(value,key)) fail("Missing "+key)
        for(const [key,v] of Object.entries(value)){
            if(own(rule.properties??{},key)) check(v,rule.properties[key],path+"/"+key,errors)
            else if(rule.additionalProperties===false) fail("Unexpected property "+key)
            else if(object(rule.additionalProperties)) check(v,rule.additionalProperties,path+"/"+key,errors)
        }
    }
    for(const sub of rule.allOf??[]) check(value,sub,path,errors)
    if(rule.if){const probe=[];check(value,rule.if,path,probe);if(!probe.length && rule.then) check(value,rule.then,path,errors)}
    if(rule.not){const probe=[];check(value,rule.not,path,probe);if(!probe.length) fail("Forbidden combination")}
}

export function validateBlueprint(blueprint){
    const errors=[]
    check(blueprint,schema,"",errors)
    if(errors.length) return {valid:false,errors}
    const b=blueprint
    const fail=(path,message)=>errors.push({path,message})
    const index=(items,path)=>{
        const ids=new Set()
        for(const item of items){if(!item.id.trim() || ids.has(item.id)) fail(path,"Empty or duplicate id: "+item.id);ids.add(item.id)}
        return ids
    }
    const participants=index(b.participants,"/participants")
    const requirements=index(b.requirements,"/requirements")
    for(const key of ["relationships","workflows","decisions","acceptance"]) index(b[key]??[],"/"+key)
    const ref=(id,ids,path)=>{if(!ids.has(id)) fail(path,"Unresolved reference: "+id)}
    for(const r of b.relationships){ref(r.source,participants,"/relationships/"+r.id);ref(r.target,participants,"/relationships/"+r.id)}
    for(const w of b.workflows){
        for(const s of w.steps) ref(s.participant,participants,"/workflows/"+w.id)
        for(const id of w.requirements??[]) ref(id,requirements,"/workflows/"+w.id)
    }
    const covered=new Set()
    for(const a of b.acceptance) for(const id of a.requirements){ref(id,requirements,"/acceptance/"+a.id);covered.add(id)}
    for(const r of b.requirements) if(r.status==="approved"&&!covered.has(r.id)) fail("/requirements/"+r.id,"Approved requirement lacks acceptance")
    const writable=new Set(b.authority.implementation)
    const protectedIds=new Set(b.authority.protected)
    for(const id of writable) ref(id,participants,"/authority")
    for(const id of writable) if(protectedIds.has(id)) fail("/authority","Conflicting authority: "+id)
    if(!b.assignment.scope.domains.length&&!b.assignment.scope.components.length&&!b.assignment.scope.files.length){
        fail("/assignment/scope","Authorized scope must name at least one domain, component or file")
    }
    const external=b.authority.externalCorrection
    const delegated=[...(external.delegatedDomains??[]),...(external.delegatedComponents??[]),...(external.delegatedFiles??[]),...(external.delegatedParticipants??[])]
    const additionallyAuthorized=[...(external.authorizedDomains??[]),...(external.authorizedComponents??[]),...(external.authorizedFiles??[]),...(external.authorizedParticipants??[])]
    for(const id of [...(external.delegatedParticipants??[]),...(external.authorizedParticipants??[])]) ref(id,participants,"/authority/externalCorrection")
    if(external.policy==="report-only"&&(delegated.length||additionallyAuthorized.length)) fail("/authority/externalCorrection","Report-only cannot grant external correction")
    if(external.policy==="blocking-corrections"&&!delegated.length) fail("/authority/externalCorrection","Blocking corrections require explicit delegated authority")
    if(external.policy==="authorized-corrections"&&!additionallyAuthorized.length) fail("/authority/externalCorrection","Authorized corrections require explicit additional authority")
    for(const p of b.participants){
        if(p.change==="reuse" && (writable.has(p.id)||(p.deltas??[]).length)) fail("/participants/"+p.id,"Reuse must preserve participant")
        if(p.change!=="reuse"&&!writable.has(p.id)) fail("/participants/"+p.id,"Missing implementation authority")
        if(p.change==="new" && p.declaration.identity?.id!==undefined && p.declaration.identity.id!==p.id) fail("/participants/"+p.id,"Declaration identity differs from participant")
        if(p.change==="reuse"&&p.declaration&&p.declaration.identity?.id!==p.id) fail("/participants/"+p.id,"Reused declaration identity differs from participant")
    }
    for(const e of b.authority.contractEvolution){
        ref(e.participant,participants,"/authority/contractEvolution")
        if(!writable.has(e.participant)||protectedIds.has(e.participant)||!["new","extend","modify"].includes(b.participants.find(p=>p.id===e.participant)?.change)) fail("/authority/contractEvolution","Evolution requires an authorized participant: "+e.participant)
    }
    return {valid:errors.length===0,errors}
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
    try{
        if(process.argv.length!==3) throw Error("Usage: node tools/blueprint/validate.mjs <blueprint.json>")
        const result=validateBlueprint(JSON.parse(readFileSync(process.argv[2],"utf8")))
        console.log(JSON.stringify(result,null,2))
        if(!result.valid) process.exitCode=1
    }catch(error){console.error(error.message);process.exitCode=1}
}
