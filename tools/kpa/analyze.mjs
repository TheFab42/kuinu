import { doctor, changedFiles, changedView } from "./engine/Environment.js"
import { locate, trace } from "./engine/SourceNavigation.js"
import { reportView, briefKnowledge } from "./engine/ReportView.js"
import { readFileSync } from "node:fs"
import { compareReports } from "./engine/ReportComparison.js"
import { describeSchema } from "./engine/DeclarationSchema.js"
import { execFileSync } from "node:child_process"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"


import { explainDiagnostic } from "./engine/DiagnosticKnowledge.js"
import { KnowledgeCatalog } from "./engine/KnowledgeCatalog.js"
import { agentPerspectiveView, applyEngineeringPerspective } from "./engine/EngineeringPerspective.js"

const help = "Usage: node analyze.mjs (--all | --doctor | --changed | --class <registered-id> | --discover <query> | --describe <identity[,identity...]> | --locate <identity> | --trace <error> | --explain <diagnostic-code> | --schema <entity-type> | --report <file> | --compare <baseline.json> --candidate <candidate.json>) [--perspective <blueprint-or-perspective.json>] [--agent] [--timing] [--summary] [--status <status>] [--code <code>] [--brief] [--dependencies] [--kind <knowledge-kind>] [--limit <1-100>] [--format text|json] [--root <path>]"
try {
    const {values} = parseArgs({options: {all:{type:"boolean"},doctor:{type:"boolean"},changed:{type:"boolean"},timing:{type:"boolean"},locate:{type:"string"},trace:{type:"string"},report:{type:"string"},summary:{type:"boolean"},status:{type:"string"},code:{type:"string"},brief:{type:"boolean"},discover:{type:"string"},kind:{type:"string"},limit:{type:"string"},describe:{type:"string"},explain:{type:"string"},schema:{type:"string"},compare:{type:"string"},candidate:{type:"string"},class:{type:"string"},dependencies:{type:"boolean"},perspective:{type:"string"},agent:{type:"boolean"},format:{type:"string",default:"text"},root:{type:"string"},help:{type:"boolean",short:"h"}},strict:true})
    if (values.help) console.log(help)
    else {
        if ((values.kind !== undefined || values.limit !== undefined) && !values.discover) throw new Error("--kind and --limit require --discover")
        if ([values.all, values.doctor, values.changed, values.class, values.discover, values.describe, values.explain, values.schema, values.compare, values.report, values.locate, values.trace].filter(Boolean).length !== 1 || (values.dependencies && !values.class) || !["text","json"].includes(values.format)) throw new Error(help)
        if (Boolean(values.compare)!==Boolean(values.candidate)) throw new Error("--compare and --candidate must be supplied together")
        if (values.agent && !values.perspective) throw new Error("--agent requires --perspective")
        if (values.perspective && !(values.all || values.class || values.report || values.compare)) throw new Error("--perspective requires --all, --class, --report or --compare")
        const perspective = values.perspective ? JSON.parse(readFileSync(values.perspective, "utf8")) : null
        const view = values.summary || values.status !== undefined || values.code !== undefined
        if (view && !(values.all || values.class || values.report)) throw new Error("Report filters require --all, --class or --report")
        if (values.agent && view) throw new Error("--agent cannot be combined with report filters")
        if (values.brief && !(values.describe || values.explain)) throw new Error("--brief requires --describe or --explain")
        if (values.timing && (values.report || values.compare || values.schema || values.doctor)) throw new Error("--timing requires a live analysis or knowledge query")
        if (values.doctor) {
            const root=values.root??fileURLToPath(new URL("../../",import.meta.url))
            const result=await doctor(root)
            console.log(JSON.stringify(result,null,2))
            process.exitCode=result.status==="ready"?0:2
        } else if (values.report) {
            if (values.root) throw new Error("--root is unsupported for saved reports")
            let report=JSON.parse(readFileSync(values.report,"utf8"))
            if (perspective) report=applyEngineeringPerspective(report,perspective)
            const output=values.agent?agentPerspectiveView(report):reportView(report,{status:values.status,code:values.code,summary:values.summary})
            console.log(JSON.stringify(output,null,2))
            process.exitCode=report.diagnostics.findings.some(f=>f.status==="incompatible")?1:0
        } else if (values.compare) {
            if(values.root) throw new Error("--root is unsupported for report comparison")
            let baseline=JSON.parse(readFileSync(values.compare,"utf8"))
            let candidate=JSON.parse(readFileSync(values.candidate,"utf8"))
            if (perspective) {
                baseline=applyEngineeringPerspective(baseline,perspective)
                candidate=applyEngineeringPerspective(candidate,perspective)
            }
            const result=compareReports(baseline,candidate)
            const output=values.agent?{comparison:result,candidate:agentPerspectiveView(candidate)}:result
            console.log(JSON.stringify(output,null,2))
            process.exitCode=result.summary.candidateIncompatible?1:0
        } else if (values.schema) {
            if (values.root) throw new Error("Schema describes the installed validator version; --root is unsupported")
            console.log(JSON.stringify(describeSchema(values.schema),null,2))
        } else {
        const root = values.root ?? fileURLToPath(new URL("../../",import.meta.url))
        const knowledgeOnly=Boolean(values.describe||values.discover||values.locate||values.trace)
        const files=values.changed?changedFiles(root):null
        const {ProtocolAnalyzer}=await import("./engine/ProtocolAnalyzer.js")
        let report = await new ProtocolAnalyzer().analyze({root,knowledgeOnly,onTiming:values.timing?timing=>console.error("KPA timing: "+JSON.stringify(timing)):undefined})
        if (perspective) report=applyEngineeringPerspective(report,perspective)
        let revision = {status:"unavailable",commit:null,dirty:null}
        try {
            const git = args => execFileSync("git",args,{cwd:root,encoding:"utf8",stdio:["ignore","pipe","ignore"]}).trim()
            revision = {status:"resolved",commit:git(["rev-parse","HEAD"]),dirty:git(["status","--porcelain","--untracked-files=normal"]).length>0}
        } catch {}

        if (values.changed) {
            console.log(JSON.stringify({schemaVersion:1,revision,...changedView(report,files)},null,2))
            process.exitCode=report.diagnostics.findings.some(f=>f.status==="incompatible")?1:0
        } else if (values.locate || values.trace) {
            const result=values.locate?locate(report,values.locate):await trace(report,root,values.trace)
            console.log(JSON.stringify({schemaVersion:1,revision,mode:values.locate?"locate":"trace",...result},null,2))
            process.exitCode=result.status==="resolved"?0:2
        } else if (values.describe?.includes(",")) {
            const knowledge=new KnowledgeCatalog(report)
            const queries=values.describe.split(",").map(q=>q.trim())
            if(queries.some(q=>!q)) throw new Error("Empty identity in batch")
            const semanticDiagnostics=report.diagnostics.findings.filter(f=>f.code==="KPA-SEMANTIC-REFERENCE"&&f.status!=="compatible")
            const results=queries.map(query=>{
                const result=knowledge.describe(query)
                return {query,...(values.brief?briefKnowledge(result):result)}
            })
            console.log(JSON.stringify({schemaVersion:1,revision,mode:"describeBatch",semanticDiagnostics,results},null,2))
            process.exitCode=results.some(r=>r.status!=="resolved")?2:semanticDiagnostics.some(f=>f.status==="incompatible")?1:0
        } else if (values.discover || values.describe || values.explain) {
            const knowledge = new KnowledgeCatalog(report)
            const result = values.explain ? explainDiagnostic(report,values.explain) : values.discover ? knowledge.discover(values.discover, values.limit === undefined ? 20 : Number(values.limit), values.kind) : knowledge.describe(values.describe)
            const output = {schemaVersion:1, revision, mode:values.explain?"explain":values.discover?"discover":"describe", coverage:report.coverage, semanticDiagnostics:report.diagnostics.findings.filter(f=>f.code==="KPA-SEMANTIC-REFERENCE" && f.status!=="compatible"), ...result}
            console.log(JSON.stringify(values.brief?briefKnowledge(output):output,null,2))
            process.exitCode = result.status!=="resolved" ? 2 : output.semanticDiagnostics.some(f=>f.status==="incompatible") ? 1 : 0
        } else {
        const selected = new Set()
        if (values.class) {
            if (!report.catalog.modules.some(module => module.id === values.class)) throw new Error("Unknown registered class: " + values.class)
            selected.add(values.class)
            if (values.dependencies) {
                let changed = true
                while (changed) {
                    const before = selected.size
                    for (const node of report.graph.nodes) {
                        // Collection member sites belong to the declaring provider for dependency traversal.
                        const declaringClass = node.type === "symbolicCollectionMember" ? node.fulfillmentProvider : node.owner
                        if (selected.has(declaringClass) && node.targetClassId) selected.add(node.targetClassId)
                    }
                    changed = selected.size !== before
                }
            }
        }
        const findings = report.diagnostics.findings.filter(finding => !values.class || selected.has(finding.provider ?? finding.evidence?.moduleId ?? finding.consumer) || finding.consumer === values.class)
        const summary = {compatible:0,incompatible:0,indeterminate:0}
        for (const finding of findings) summary[finding.status]++
        if (values.agent) {
            const output=agentPerspectiveView({...report,revision,diagnostics:{summary,findings}})
            console.log(JSON.stringify(output,null,2))
            process.exitCode=summary.incompatible?1:0
        } else {
        const output = {schemaVersion:report.schemaVersion,revision,scope:{class:values.class ?? null,dependencies:Boolean(values.dependencies),selectedClasses:values.class?[...selected]:null},coverage:report.coverage,diagnostics:{summary,findings},contracts:report.contracts.filter(contract=>!values.class||selected.has(contract.moduleId)),
            ...(values.perspective?{perspective:report.perspective,catalog:{
                domains:report.catalog.domains.map(({id,parent})=>({id,parent})),
                modules:report.catalog.modules.map(({id,className,domain,file})=>({id,className,domain,file})),
                unavailableModules:report.catalog.unavailableModules
            },knowledgeEntries:report.knowledgeEntries}: {})}
        if (view) console.log(JSON.stringify(reportView(output,{status:values.status,code:values.code,summary:values.summary}),null,2))
        else if (values.format === "json") console.log(JSON.stringify(output,null,2))
        else {
            console.log("Kuinu Protocol Analyzer | " + (values.class ?? "all registered classes"))
            console.log("Coverage: " + JSON.stringify(report.coverage))
            console.log("Findings: " + JSON.stringify(summary))
            for (const finding of findings.filter(item=>item.status!=="compatible")) {
                const location = finding.evidence?.file ? " (" + finding.evidence.file + ":" + (finding.evidence.line ?? "?") + ")" : ""
                console.log("[" + finding.status + "] " + finding.code + " " + [finding.consumer,finding.layer,finding.mode,finding.attribute].filter(Boolean).join("/") + " " + finding.message + location)
            }
        }
        process.exitCode = summary.incompatible ? 1 : 0
        }
        }
        }
    }
} catch (error) {
    console.error("KPA | " + error.message)
    process.exitCode = 2
}
