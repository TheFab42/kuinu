export class DiagnosticReport {
    #findings = []

    add(finding) {
        if (!finding || typeof finding.code !== "string" || !finding.code || typeof finding.message !== "string" || !finding.message) {
            throw new TypeError("DiagnosticReport | code and message are required")
        }
        if (!["compatible", "incompatible", "indeterminate"].includes(finding.status)) {
            throw new TypeError("DiagnosticReport | invalid status")
        }
        this.#findings.push(structuredClone(finding))
    }

    toJSON() {
        const summary = {compatible: 0, incompatible: 0, indeterminate: 0}
        for (const finding of this.#findings) summary[finding.status]++
        return structuredClone({schemaVersion: 1, summary, findings: this.#findings})
    }
}
