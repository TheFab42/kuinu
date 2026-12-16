// Conservative multiset comparison. Source positions are evidence, not stable identities.
const canonical = value => Array.isArray(value) ? value.map(canonical) : value && typeof value==="object" ? Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])])) : value
const key = value => JSON.stringify(canonical(value))
function identity(finding) {
    const {status,evidence,relationship,responsibility,...context}=finding
    // Symbolic site identifiers embed source positions. Retain the site context
    // but remove coordinates; repeated indistinguishable sites remain ambiguous.
    let site=relationship
    if(typeof site==="string") site=site.replace(/"line":\d+,"column":\d+/g,'"line":0,"column":0').replace(/"column":\d+,"line":\d+/g,'"column":0,"line":0')
    return key({...context,relationship:site,file:evidence?.file,moduleId:evidence?.moduleId})
}
function validate(report) {
    if(report?.schemaVersion!==1 || !report.scope || !report.coverage || !Array.isArray(report.diagnostics?.findings)) throw new Error("Expected KPA Analyze JSON report version 1")
    for(const f of report.diagnostics.findings) if(!f || typeof f.code!=="string" || typeof f.message!=="string" || !["compatible","incompatible","indeterminate"].includes(f.status)) throw new Error("Invalid finding")
}
export function compareReports(baseline,candidate) {
    validate(baseline);validate(candidate)
    if(key(baseline.scope)!==key(candidate.scope)) throw new Error("Analysis scopes differ")
    const group=report=>{
        const map=new Map()
        for(const f of report.diagnostics.findings){const id=identity(f);if(!map.has(id))map.set(id,[]);map.get(id).push(f)}
        return map
    }
    const a=group(baseline),b=group(candidate)
    const added=[],removed=[],changed=[],ambiguous=[]
    let unchanged=0
    for(const id of [...new Set([...a.keys(),...b.keys()])].sort()){
        const before=[...(a.get(id)??[])],after=[...(b.get(id)??[])]
        if(before.length===1&&after.length===1){
            if(before[0].status===after[0].status)unchanged++
            else changed.push({before:before[0],after:after[0]})
            continue
        }
        if(before.length&&after.length){
            const counts=items=>Object.fromEntries(["compatible","incompatible","indeterminate"].map(status=>[status,items.filter(f=>f.status===status).length]))
            const x=counts(before),y=counts(after)
            unchanged+=Object.keys(x).reduce((n,k)=>n+Math.min(x[k],y[k]),0)
            if(key(x)!==key(y))ambiguous.push({before,after,beforeCounts:x,afterCounts:y})
        }else{added.push(...after);removed.push(...before)}
    }
    const coverageChanges=Object.keys({...baseline.coverage,...candidate.coverage}).sort().filter(k=>key(baseline.coverage[k])!==key(candidate.coverage[k])).map(k=>({field:k,before:baseline.coverage[k]??null,after:candidate.coverage[k]??null}))
    const newIncompatible=added.filter(f=>f.status==="incompatible").length+changed.filter(f=>f.after.status==="incompatible").length+ambiguous.reduce((n,g)=>n+Math.max(0,g.afterCounts.incompatible-g.beforeCounts.incompatible),0)
    const candidateIncompatible=candidate.diagnostics.findings.filter(f=>f.status==="incompatible").length
    return {schemaVersion:1,mode:"compare",scope:candidate.scope,baselineRevision:baseline.revision??null,candidateRevision:candidate.revision??null,summary:{unchanged,added:added.length,removed:removed.length,changed:changed.length,ambiguous:ambiguous.length,newIncompatible,candidateIncompatible},added,removed,changed,ambiguous,coverageChanges,notes:["Removed findings are not proven corrections.","Identity is heuristic; changed messages or context may appear as removal and addition.","Repeated indistinguishable sites cannot be individually reconciled.","Coverage changes require review; static comparison is not runtime verification."]}
}
