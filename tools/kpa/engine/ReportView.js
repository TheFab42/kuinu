// Views never change the underlying report or its compatibility verdict.
export function reportView(report,{status,code,summary=false}={}) {
    if (report.schemaVersion!==1 || !Array.isArray(report.diagnostics?.findings)) throw new Error("Invalid analysis report")
    if (status && !["compatible","incompatible","indeterminate"].includes(status)) throw new Error("Unknown finding status: "+status)
    const findings=report.diagnostics.findings
    const selected=findings.filter(f=>(!status||f.status===status)&&(!code||f.code===code))
    const counts={compatible:0,incompatible:0,indeterminate:0}
    const groups={}
    for(const f of selected) {
        if (!Object.hasOwn(counts,f.status)) throw new Error("Invalid finding status")
        counts[f.status]++
        groups[f.code]??={compatible:0,incompatible:0,indeterminate:0}
        groups[f.code][f.status]++
    }
    const responsibilitySummary = {}
    for (const finding of selected) {
        const category = finding.responsibility?.classification
        if (category) responsibilitySummary[category] = (responsibilitySummary[category] ?? 0) + 1
    }
    return {schemaVersion:1,mode:"reportView",revision:report.revision,scope:report.scope,perspective:report.perspective,
        summary:report.diagnostics.summary,selectedSummary:counts,responsibilitySummary,groups,...(summary?{}:{findings:selected})}
}
export function briefKnowledge(output) {
    const {entry,relationships,playbooks,findings,...rest}=output
    const base={schemaVersion:output.schemaVersion,revision:output.revision,mode:output.mode,status:output.status,semanticDiagnostics:output.semanticDiagnostics}
    if(entry?.identity?.id==="aiArchitectureLearningPath" && entry.properties?.modules?.value && entry.properties?.perspectiveLesson?.value) {
        const {modules,advancedCases,perspectiveLesson}=entry.properties
        const lesson=perspectiveLesson.value
        return {...base,identity:entry.identity,semantics:entry.semantics,
            modules:modules.value.map(({id,objective,concepts,misconception})=>({id,objective,concepts,misconception})),
            perspectives:lesson.perspectives.map(({id,question,notEvidenceOf})=>({id,question,notEvidenceOf})),
            resolutionOrder:lesson.resolutionOrder,principle:lesson.principle,acceptance:lesson.exercise.acceptance,
            advancedCases:advancedCases.value.map(({id,track,question})=>({id,track,question})),
            detail:"Use --describe aiArchitectureLearningPath without --brief for the complete foundation lesson; retrieve an advanced exercise with --describe <caseId>."}
    }
    if(entry) return {...base,identity:entry.identity,semantics:entry.semantics,properties:entry.properties,relatedKnowledge:relationships?.map(({relation,target,status})=>({relation,target,status})),...(output.mandatoryRefresher ? {mandatoryRefresher:output.mandatoryRefresher} : {})}
    if(playbooks) return {...base,code:output.code,interpretation:output.interpretation,summary:output.summary,findings,playbooks:playbooks.map(p=>({identity:p.identity,semantics:p.semantics,properties:p.properties,status:p.status}))}
    return {...base,query:rest.query,matches:rest.matches,availableCodes:rest.availableCodes,learningPathIssues:rest.learningPathIssues}
}
