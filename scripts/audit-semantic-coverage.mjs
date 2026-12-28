import { readFileSync } from "node:fs"
import { dirname, relative, resolve } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const sourceFiles = [
    "docs/ARCHITECTURE.md",
    "docs/PROTOCOL.md",
    "docs/PROTOCOOOL.md",
    "docs/CODING_GUIDELINES.md"
]

// Compare migrated numbered statements, not the entire normative documents.
// Normalize Markdown inline formatting and whitespace, never words or punctuation.
const normalize = text => text.replace(/\*\*|`/g, "").replace(/\s+/g, " ").trim()
const numberedId = /^(?:ARCH-\d+|PROT-\d+|AD-\d+|CG-\d+(?:\.\d+)?)$/

export function extractNumberedStatements(file, content) {
    const lines = content.split(/\r?\n/)
    const statements = []
    let inCode = false
    for (let index = 0; index < lines.length; index++) {
        const line = lines[index]
        if (/^\s*```/.test(line)) {
            inCode = !inCode
            continue
        }
        if (inCode) continue

        const bullet = line.match(/^- ((?:ARCH|PROT)-\d+) — (.+)$/)
        if (bullet) {
            let end = index + 1
            while (end < lines.length && /^  \S/.test(lines[end])) end++
            statements.push({id: bullet[1], file, line: index + 1,
                text: [bullet[2], ...lines.slice(index + 1, end)].join("\n")})
            index = end - 1
            continue
        }
        const decision = line.match(/^\| (AD-\d+) \| (.+) \|$/)
        if (decision) {
            statements.push({id: decision[1], file, line: index + 1, text: decision[2]})
            continue
        }
        const heading = line.match(/^#{2,4} ((?:ARCH|CG)-[\d.]+) — (.+)$/)
        if (heading) {
            let end = index + 1
            while (end < lines.length && !/^#{1,4} /.test(lines[end])) end++
            const prefix = heading[1].startsWith("ARCH-") ? heading[2] + ": " : ""
            statements.push({id: heading[1], file, line: index + 1,
                text: prefix + lines.slice(index + 1, end).join("\n").trim()})
            index = end - 1
        }
    }
    return statements
}

export function compareNumberedCoverage(statements, concepts) {
    const rows = []
    const identifiers = [...new Set([...statements.map(item => item.id), ...concepts.map(item => item.id)])].sort()
    for (const id of identifiers) {
        const sources = statements.filter(item => item.id === id)
        const declarations = concepts.filter(item => item.id === id)
        let status
        if (sources.length > 1 || declarations.length > 1) status = "ambiguous"
        else if (!sources.length) status = "sourceMissing"
        else if (!declarations.length) status = "conceptMissing"
        else if (sources[0].file !== declarations[0].source) status = "sourceMismatch"
        else if (typeof declarations[0].text !== "string" ||
            normalize(sources[0].text) !== normalize(declarations[0].text)) status = "textMismatch"
        else status = "matched"
        rows.push({id, status,
            sources: sources.map(({file, line}) => ({file, line})),
            concepts: declarations.map(({entity, registration, file, source}) => ({entity, registration, file, source}))})
    }
    return rows
}

function readConceptRegistrations(root) {
    const concepts = []
    const read = file => JSON.parse(readFileSync(file, "utf8"))
    function visit(domain, domainId, manifest) {
        for (const [name, registered] of Object.entries(domain.knowledge?.concepts ?? {})) {
            const file = registered.path ? resolve(dirname(manifest), registered.path) : manifest
            const declaration = registered.path ? read(file) : registered
            const identity = declaration.identity
            if (identity?.id !== name || identity.type !== "Concept") {
                throw new Error("Invalid concept registration: " + domainId + ":" + name)
            }
            concepts.push({entity: name, registration: domainId + ":" + name,
                file: relative(root, file).replaceAll("\\", "/"), declaration})
        }
        for (const [name, child] of Object.entries(domain.domains ?? {})) {
            visit(child, domainId + "." + name, manifest)
        }
    }
    const frameworkManifest = resolve(root, "public/kuinuCore/kuinuDomainModel.json")
    visit(read(frameworkManifest), "kuinu", frameworkManifest)
    const applicationManifest = resolve(root, "public/config/domainModel.json")
    for (const [name, domain] of Object.entries(read(applicationManifest))) {
        visit(domain, "kuinu." + name, applicationManifest)
    }
    return concepts
}

export function auditNumberedCoverage(root) {
    const statements = sourceFiles.flatMap(file =>
        extractNumberedStatements(file, readFileSync(resolve(root, file), "utf8")))
    const registrations = readConceptRegistrations(root)
    const concepts = registrations.flatMap(({declaration, ...entry}) => {
        const properties = declaration.properties ?? {}
        return ["decisionId", "ruleId", "guidelineId"].flatMap(key => {
            const id = properties[key]?.value
            if (typeof id !== "string" || !numberedId.test(id)) return []
            return [{...entry, id, source: properties.source?.value, text: declaration.semantics?.description}]
        })
    })
    const rows = compareNumberedCoverage(statements, concepts)
    const matched = rows.filter(row => row.status === "matched").length
    const duplicateIdentities = [...new Set(registrations.map(item => item.registration))]
        .filter(registration => registrations.filter(item => item.registration === registration).length > 1)
    // Different sovereignty domains may use the same local name. Never treat
    // a short-name collision as a duplicate qualified identity.
    const ambiguousShortIdentities = [...new Set(registrations.map(item => item.entity))]
        .filter(entity => registrations.filter(item => item.entity === entity).length > 1)
    return {
        sourceFiles, registeredConcepts: registrations.length,
        sourceStatements: statements.length, numberedConcepts: concepts.length,
        matched, discrepancies: rows.length - matched, duplicateIdentities, ambiguousShortIdentities, rows,
        // Source correspondence is not proof of authority, consistency, or runtime conformance.
        coverage: "Numbered ARCH, PROT, AD and CG statements only; excludes unnumbered prose, examples, patterns and runtime evidence"
    }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
    try {
        const report = auditNumberedCoverage(fileURLToPath(new URL("../", import.meta.url)))
        console.log(JSON.stringify(report, null, 2))
        if (report.discrepancies || report.duplicateIdentities.length) process.exitCode = 1
    } catch (error) {
        console.error(error.message)
        process.exitCode = 2
    }
}
