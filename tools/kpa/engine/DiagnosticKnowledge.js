import { KnowledgeCatalog } from "./KnowledgeCatalog.js"

// Explicit diagnostic-to-knowledge links. These are investigation guidance,
// not a diagnosis of the underlying runtime cause.
const mappings = Object.freeze({
    "KPA-INTENT": ["diagnoseIntent"],
    "KPA-AUTHORIZATION": ["diagnoseIntent","diagnoseComponent"],
    "KPA-UI": ["diagnoseComponent","diagnosePresentation"],
    "KPA-COLLECTION": ["diagnoseComponent","diagnoseData"],
    "KPA-FULFILLMENT-SHAPE": ["diagnoseData","diagnoseDeclaration"],
    "KPA-FULFILLMENT-MISSING": ["diagnoseData"],
    "KPA-FULFILLMENT-TYPE": ["diagnoseData"],
    "KPA-FULFILLMENT-UNKNOWN": ["diagnoseData"],
    "KPA-DECLARATION": ["diagnoseDeclaration"],
    "KPA-REFERENCES": ["diagnoseDeclaration"],
    "KPA-LAYERS": ["diagnoseDeclaration"],
    "KPA-SOURCE": ["diagnoseComponent"],
    "KPA-EXPORT": ["diagnoseComponent"],
    "KPA-INHERITANCE": ["diagnoseComponent","diagnoseDeclaration"],
    "KPA-SEMANTIC-REFERENCE": ["diagnoseKnowledge"]
})

export function explainDiagnostic(report, code) {
    const catalog = new KnowledgeCatalog(report)
    const findings = report.diagnostics.findings.filter(finding=>finding.code===code)
    if (!Object.hasOwn(mappings,code)) return {status:"unresolved",code,availableCodes:Object.keys(mappings).sort(),findings}
    const playbooks = mappings[code].map(id=>catalog.describe(id))
    return {
        status:"resolved",code,
        interpretation:"Findings are static evidence. Related knowledge guides investigation; it does not establish a root cause.",
        summary:{compatible:findings.filter(f=>f.status==="compatible").length,incompatible:findings.filter(f=>f.status==="incompatible").length,indeterminate:findings.filter(f=>f.status==="indeterminate").length},
        findings:findings.filter(f=>f.status!=="compatible"),
        playbooks:playbooks.map(result=>result.status==="resolved"?{status:result.status,identity:result.entry.identity,evidence:result.entry.evidence,semantics:result.entry.semantics,properties:result.entry.properties,relatedKnowledge:result.relationships}:result)
    }
}
