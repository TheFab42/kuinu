import {execFileSync} from "node:child_process"
import {resolve} from "node:path"
import {createRequire} from "node:module"
import {SourceLoader} from "./SourceLoader.js"
import {DomainModelResolver} from "./DomainModelResolver.js"

export function git(root,args) {
    return execFileSync("git",args,{cwd:root,encoding:"utf8",stdio:["ignore","pipe","pipe"]})
}
export async function doctor(root) {
    const checks={}
    const check=async(name,fn)=>{
        try {checks[name]={status:"ready",...await fn()}}
        catch(error){checks[name]={status:"failed",message:error.message}}
    }
    await check("repository",()=>{
        const repositoryRoot=git(root,["rev-parse","--show-toplevel"]).trim()
        if(resolve(repositoryRoot)!==resolve(root)) throw new Error("Expected repository root: "+repositoryRoot)
        return {root:repositoryRoot,branch:git(root,["rev-parse","--abbrev-ref","HEAD"]).trim(),commit:git(root,["rev-parse","HEAD"]).trim(),dirty:git(root,["status","--porcelain"]).length>0}
    })
    await check("dependencies",()=>({acorn:createRequire(import.meta.url).resolve("acorn"),node:process.version}))
    await check("domainModels",async()=>{
        const catalog=await new DomainModelResolver({loader:new SourceLoader({root})}).resolve()
        return {domains:catalog.domains.length,registeredClasses:catalog.modules.length}
    })
    return {mode:"doctor",status:Object.values(checks).every(c=>c.status==="ready")?"ready":"blocked",checks,scope:"Environment and domain model checks only; no source or compatibility validation."}
}
export function changedFiles(root) {
    const tracked=git(root,["diff","--name-only","--no-renames","-z","HEAD","--"])
    const untracked=git(root,["ls-files","--others","--exclude-standard","-z"])
    return [...new Set((tracked+untracked).split("\0").filter(Boolean))].sort()
}
export function changedView(report,files) {
    const paths=new Set(files)
    const modules=report.catalog.modules
    const selected=new Set(modules.filter(m=>paths.has(m.file)||paths.has(m.modelFile)).map(m=>m.id))
    // Follow only explicit graph evidence, in both directions, for directly affected classes.
    const direct=new Set(selected)
    for(const n of report.graph.nodes) {
        const owner=n.type==="symbolicCollectionMember"?n.fulfillmentProvider:n.owner
        if(direct.has(owner)&&n.targetClassId) selected.add(n.targetClassId)
        if(direct.has(n.targetClassId)&&owner) selected.add(owner)
    }
    const mapped=new Set(modules.flatMap(m=>[m.file,m.modelFile]))
    const unmatched=files.filter(f=>!mapped.has(f))
    const findings=report.diagnostics.findings.filter(f=>paths.has(f.evidence?.file)||[f.provider,f.consumer,f.evidence?.moduleId].some(id=>selected.has(id)))
    const summary={compatible:0,incompatible:0,indeterminate:0}
    for(const f of findings) summary[f.status]++
    return {mode:"changed",files,directClasses:[...direct].sort(),relatedClasses:[...selected].filter(id=>!direct.has(id)).sort(),unmatchedFiles:unmatched,summary,fullSummary:report.diagnostics.summary,findings,scope:"Working tree versus HEAD, including untracked files. Direct registered files and one-hop explicit graph relationships only; unmatched files and omitted findings are not evidence of safety. Full analysis determines exit status."}
}
