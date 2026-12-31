import {projectAcademyFoundation} from "./AcademyLearningProjection.js"
import {projectAcademyRefresher} from "./AcademyRefresherProjection.js"

// Query the same static catalog used by semantic integrity analysis.
export class KnowledgeCatalog {
    constructor(report) {
        this.report = report
        this.entries = [...report.knowledgeEntries].sort((a,b) => a.identity.id.localeCompare(b.identity.id, "en") || a.source.localeCompare(b.source, "en"))
    }
    resolve(id) {
        return this.entries.filter(entry => entry.identity.id === id || entry.registrations.includes(id))
    }
    lookup(query) {
        const exact = this.resolve(query)
        if (exact.length) return exact
        const q = query.trim().toLowerCase()
        if (!q) return []
        const names = e => [e.identity.id,e.identity.name,...e.registrations].filter(Boolean)
        const equal = this.entries.filter(e=>names(e).some(n=>n.toLowerCase()===q))
        return equal.length ? equal : this.entries.filter(e=>names(e).some(n=>n.toLowerCase().includes(q)))
    }
    kind(entry) {
        return entry.properties?.knowledgeKind?.value ?? (entry.identity.type === "Concept" ? "concept" : entry.identity.type === "Infrastructure" ? "implementationAuthority" : "component")
    }
    reference(entry) {
        return {identity:entry.identity, registrations:entry.registrations, kind:this.kind(entry), evidence:entry.evidence}
    }
    describe(id) {
        const matches = this.lookup(id)
        if (matches.length !== 1) return {status: matches.length ? "ambiguous" : "unresolved", query:id, matches:matches.map(e=>({identity:e.identity,registrations:e.registrations}))}
        const entry = matches[0]
        const relationships = Object.entries(entry.relations ?? {}).flatMap(([relation, targets]) => targets.map(target => {
            const matches = this.resolve(target)
            return {relation,target,status:matches.length===1?"resolved":matches.length?"ambiguous":"unresolved",matches:matches.map(e=>({identity:e.identity,registrations:e.registrations,evidence:e.evidence}))}
        }))
        const contracts = this.report.contracts.filter(c=>entry.registrations.includes(c.moduleId))
        const incomingRelationships = this.entries.flatMap(source => Object.entries(source.relations ?? {}).flatMap(([relation, targets]) => targets.flatMap(target => {
            const resolved = this.resolve(target)
            return resolved.length === 1 && resolved[0] === entry ? [{relation,target,source:this.reference(source)}] : []
        })))
        const projection = projectAcademyFoundation(entry, reference => this.resolve(reference))
        if (projection.issues) return {status:"unresolved",query:id,learningPathIssues:projection.issues}
        const mandatoryRefresher = projectAcademyRefresher(entry, this)
        return {status:mandatoryRefresher && mandatoryRefresher.status !== "resolved" ? "unresolved" : "resolved",entry:projection.entry,relationships,incomingRelationships,contracts,...(mandatoryRefresher ? {mandatoryRefresher} : {})}
    }
    discover(query, limit=20, kind) {
        const normalize = value => String(value).replace(/([a-z0-9])([A-Z])/g,"$1 $2").toLowerCase()
        const phrase = normalize(query).trim()
        const tokens = [...new Set(phrase.split(/[^\p{L}\p{N}]+/u).filter(Boolean))]
        if (!tokens.length) throw new Error("Discovery query must not be empty")
        if (!Number.isSafeInteger(limit) || limit < 1 || limit > 100) throw new Error("Discovery limit must be an integer from 1 to 100")
        const kinds = [...new Set(this.entries.map(entry=>this.kind(entry)))].sort()
        if (kind && !kinds.includes(kind)) throw new Error("Unknown knowledge kind: " + kind + "; available: " + kinds.join(", "))
        const matches = this.entries.filter(entry=>!kind || this.kind(entry)===kind).map(entry=>{
            const identity = normalize([entry.identity.id,entry.identity.name,...entry.registrations].join(" "))
            const symptoms = normalize(JSON.stringify(entry.properties?.symptoms?.value ?? []))
            const body = normalize(JSON.stringify([entry.semantics,entry.properties,entry.relations]))
            const score = tokens.reduce((sum,token)=>sum+(identity.includes(token)?8: symptoms.includes(token)?6:body.includes(token)?1:0),0)
                + (identity.includes(phrase)?8: symptoms.includes(phrase)?8:0)
            return {entry,score}
        }).filter(item=>item.score>0).sort((a,b)=>b.score-a.score)
        return {status:"resolved",query,total:matches.length,limit,kind:kind??null,availableKinds:kinds,matches:matches.slice(0,limit).map(({entry,score})=>{
            const description = String(entry.semantics?.description ?? entry.semantics?.purpose ?? "").replace(/\s+/g," ").trim()
            return {...this.reference(entry),summary:description.length>240?description.slice(0,237)+"...":description,score}
        })}
    }
}
