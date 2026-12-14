import { SourceLoader } from "./SourceLoader.js"
import { KnowledgeCatalog } from "./KnowledgeCatalog.js"

export function locate(report,query) {
    const catalog=new KnowledgeCatalog(report)
    const matches=catalog.lookup(query).map(entry=>{
        const registrations=report.graph.nodes.filter(n=>n.type==="registeredClass"&&entry.registrations.includes(n.id))
        return {identity:entry.identity,registrations:entry.registrations,evidence:entry.evidence,sources:registrations.map(n=>{
            const declaration=report.graph.nodes.find(c=>c.id===n.classId)?.declaration
            return {registration:n.id,file:n.file,classLocation:declaration?.location,declarations:declaration?.declarations.map(d=>d.location),fulfillments:declaration?.layerDefinitions.map(d=>({method:d.method,location:d.location}))}
        })}
    })
    return {query,status:matches.length===1?"resolved":matches.length?"ambiguous":"unresolved",matches}
}

// Literal source matching, not execution tracing. Never evaluate application code.
export async function trace(report,root,query,limit=12) {
    const normalized=query.trim().replace(/^Error:\s*/,"")
    if (!normalized) throw new Error("Trace query must not be empty")
    const prefixes=[normalized]
    for(let i=normalized.lastIndexOf(":");i>0;i=normalized.lastIndexOf(":",i-1)) {
        const prefix=normalized.slice(0,i+1)
        if(prefix.length>=12) prefixes.push(prefix)
    }
    const loader=new SourceLoader({root})
    const paths=[...new Set(report.graph.nodes.filter(n=>n.type==="javascriptClass").map(n=>n.file))].sort()
    const matches=[],unreadable=[]
    for(const file of paths) {
        try {
            const source=await loader.load(file)
            source.source.split("\n").forEach((line,index)=>{
                const prefix=prefixes.find(p=>line.includes(p))
                if(prefix) matches.push({file:source.file,line:index+1,source:line.trim(),matchedText:prefix,matchKind:prefix===normalized?"full":"prefix"})
            })
        } catch(error) { unreadable.push({file,message:error.message}) }
    }
    matches.sort((a,b)=>b.matchedText.length-a.matchedText.length||a.file.localeCompare(b.file,"en")||a.line-b.line)
    const selected=matches.slice(0,limit).map(match=>{
        const classes=report.graph.nodes.filter(n=>n.type==="javascriptClass"&&n.file===match.file&&n.declaration.location.line<=match.line).sort((a,b)=>b.declaration.location.line-a.declaration.location.line)
        const candidate=classes[0]
        const knowledge=candidate?new KnowledgeCatalog(report).describe(candidate.declaration.name):null
        return {...match,nearbyClass:candidate?.declaration.name,relatedKnowledge:knowledge?.relationships?.map(r=>({relation:r.relation,target:r.target,status:r.status}))??[]}
    })
    return {query,status:matches.length?"resolved":"unresolved",interpretation:"Literal source candidates, not a proven runtime call path or root cause.",searchedFiles:paths.length,unreadable,total:matches.length,matches:selected}
}
