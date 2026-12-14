import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"
import { ProtocolAnalyzer } from "./engine/ProtocolAnalyzer.js"

import { KnowledgeCatalog } from "./engine/KnowledgeCatalog.js"

const help = "Usage: node analyze.mjs (--all | --class <registered-id> | --discover <query> | --describe <identity>) [--dependencies] [--format text|json] [--root <path>]"
try {
    const {values} = parseArgs({options: {all:{type:"boolean"},discover:{type:"string"},describe:{type:"string"},class:{type:"string"},dependencies:{type:"boolean"},format:{type:"string",default:"text"},root:{type:"string"},help:{type:"boolean",short:"h"}},strict:true})
    if (values.help) console.log(help)
    else {
        if ([values.all, values.class, values.discover, values.describe].filter(Boolean).length !== 1 || (values.dependencies && !values.class) || !["text","json"].includes(values.format)) throw new Error(help)
        const report = await new ProtocolAnalyzer().analyze({root:values.root ?? fileURLToPath(new URL("../../",import.meta.url))})
        if (values.discover || values.describe) {
            const knowledge = new KnowledgeCatalog(report)
            const result = values.discover ? knowledge.discover(values.discover) : knowledge.describe(values.describe)
            const output = {schemaVersion:1, mode:values.discover?"discover":"describe", coverage:report.coverage, semanticDiagnostics:report.diagnostics.findings.filter(f=>f.code==="KPA-SEMANTIC-REFERENCE" && f.status!=="compatible"), ...result}
            console.log(JSON.stringify(output,null,2))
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
        const output = {schemaVersion:report.schemaVersion,scope:{class:values.class ?? null,dependencies:Boolean(values.dependencies),selectedClasses:values.class?[...selected]:null},coverage:report.coverage,diagnostics:{summary,findings},contracts:report.contracts.filter(contract=>!values.class||selected.has(contract.moduleId))}
        if (values.format === "json") console.log(JSON.stringify(output,null,2))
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
} catch (error) {
    console.error("KPA | " + error.message)
    process.exitCode = 2
}
