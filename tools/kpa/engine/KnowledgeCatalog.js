// Query the same static catalog used by semantic integrity analysis.
export class KnowledgeCatalog {
    constructor(report) {
        this.report = report
        this.entries = [...report.knowledgeEntries].sort((a,b) => a.identity.id.localeCompare(b.identity.id, "en") || a.source.localeCompare(b.source, "en"))
    }
    resolve(id) {
        return this.entries.filter(entry => entry.identity.id === id || entry.registrations.includes(id))
    }
    describe(id) {
        const matches = this.resolve(id)
        if (matches.length !== 1) return {status: matches.length ? "ambiguous" : "unresolved", query:id, matches:matches.map(e=>({identity:e.identity,registrations:e.registrations}))}
        const entry = matches[0]
        const relationships = Object.entries(entry.relations ?? {}).flatMap(([relation, targets]) => targets.map(target => {
            const matches = this.resolve(target)
            return {relation,target,status:matches.length===1?"resolved":matches.length?"ambiguous":"unresolved",matches:matches.map(e=>({identity:e.identity,registrations:e.registrations,evidence:e.evidence}))}
        }))
        const contracts = this.report.contracts.filter(c=>entry.registrations.includes(c.moduleId))
        return {status:"resolved",entry,relationships,contracts}
    }
    discover(query, limit=20) {
        const tokens = query.toLowerCase().trim().split(/\s+/).filter(Boolean)
        if (!tokens.length) throw new Error("Discovery query must not be empty")
        const matches = this.entries.map(entry=>{
            const identity = [entry.identity.id,entry.identity.name,...entry.registrations].join(" ").toLowerCase()
            const body = JSON.stringify([entry.semantics,entry.properties,entry.relations]).toLowerCase()
            const score = tokens.reduce((sum,token)=>sum+(identity.includes(token)?5:body.includes(token)?1:0),0)
            return {entry,score}
        }).filter(item=>item.score>0).sort((a,b)=>b.score-a.score)
        return {status:"resolved",query,total:matches.length,limit,matches:matches.slice(0,limit).map(({entry,score})=>({identity:entry.identity,registrations:entry.registrations,semantics:entry.semantics,evidence:entry.evidence,score}))}
    }
}
