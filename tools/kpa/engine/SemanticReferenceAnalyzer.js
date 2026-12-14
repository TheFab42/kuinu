import { EntityDeclaration } from "../../../public/kuinuCore/EntityDeclaration.js"

// Static semantic catalog; never execute application modules.
export class SemanticReferenceAnalyzer {
    async analyze({graph, catalog, loader, diagnostics, knowledgeEntries}) {
        const entities = new Map()
        const registrations = new Map()
        let incomplete = false
        let semanticReferenceChecks = 0
        const report = (status, message, evidence) =>
            diagnostics.add({code: "KPA-SEMANTIC-REFERENCE", status, message, evidence})
        const register = (identity, relations, source, registration, evidence, properties = {}, semantics = {}) => {
            if (!identity || typeof identity.id !== "string") return
            let entry = entities.get(identity.id)
            if (!entry) entities.set(identity.id, entry = new Map())
            if (!entry.has(source)) entry.set(source, {identity, relations, evidence, properties, semantics})
            if (!registrations.has(registration)) registrations.set(registration, new Set())
            registrations.get(registration).add(source)
        }
        for (const domain of catalog.domains) {
            for (const [name, metadata] of Object.entries(domain.concepts ?? {})) {
                const registration = domain.id + ":" + name
                try {
                    const loaded = metadata.path
                        ? await loader.loadJSON(loader.resolveReference({file: domain.file, reference: metadata.path}))
                        : {model: metadata, file: domain.file}
                    try {
                        EntityDeclaration.validate(loaded.model, {concept: true})
                        if (loaded.model.identity.id !== name) throw new Error("Concept registration identity mismatch: " + registration)
                    } catch (error) {
                        report("incompatible", error.message, {file: loaded.file, domainId: domain.id})
                        incomplete = true
                        continue
                    }
                    register(loaded.model.identity, loaded.model.relations, registration, registration, {file: loaded.file, domainId: domain.id}, loaded.model.properties, loaded.model.semantics)
                } catch (error) {
                    incomplete = true
                    report("incompatible", error.message, {file: domain.file, domainId: domain.id})
                }
            }
        }
        const decode = expression => {
            if (expression?.kind === "literal") return expression.value
            if (expression?.kind === "array") return expression.items.map(decode)
            if (expression?.kind === "object") {
                const entries = expression.entries
                if (entries.some(entry => entry.kind !== "property") ||
                    new Set(entries.map(entry => entry.name)).size !== entries.length) throw new Error("Unresolved semantic declaration")
                return Object.fromEntries(entries.map(entry => [entry.name, decode(entry.value)]))
            }
            throw new Error("Unresolved semantic declaration")
        }
        const nodes = new Map(graph.toJSON().nodes.map(node => [node.id, node]))
        for (const module of nodes.values()) {
            if (module.type !== "registeredClass") continue
            const fields = nodes.get(module.classId)?.declaration?.declarations
            if (!fields) { incomplete = true; report("indeterminate", "Registered class source or export unavailable", {file: module.file, moduleId: module.id}); continue }
            if (!fields.length) continue
            try {
                if (fields.length !== 1 || fields[0].value?.kind !== "object") throw new Error("Unresolved semantic declaration")
                const entries = fields[0].value.entries
                if (entries.some(entry => entry.kind !== "property")) throw new Error("Unresolved semantic declaration")
                const read = name => {
                    const matches = entries.filter(entry => entry.name === name)
                    if (matches.length > 1) throw new Error("Ambiguous semantic declaration")
                    return matches.length ? decode(matches[0].value) : undefined
                }
                register(read("identity"), read("relations"), module.classId, module.id, {...fields[0].location, moduleId: module.id}, read("properties"), read("semantics"))
            } catch (error) {
                incomplete = true
                report("indeterminate", error.message, {file: module.file, moduleId: module.id})
            }
        }
        const resolve = target => {
            if (typeof target !== "string") return []
            if (!target.includes(":")) return [...(entities.get(target)?.values() ?? [])]
            const sources = registrations.get(target) ?? new Set()
            return [...entities.values()].flatMap(entries => [...entries].filter(([source]) => sources.has(source)).map(([, entry]) => entry))
        }
        const foundational = new Set(["represents", "produces", "requires", "hasIngredient", "uses", "refersTo", "associatedWith", "instanceOf", "inverseOf", "bakes", "bakedBy", "consumes", "fedBy", "feeds"])
        let semanticVocabularyChecks = 0
        for (const [id, entries] of entities) {
            if (entries.size > 1) report("incompatible", "Duplicate entity identity: " + id, entries.values().next().value.evidence)
            for (const entry of entries.values()) {
                for (const [relation, targets] of Object.entries(entry.relations ?? {})) {
                    semanticVocabularyChecks++
                    const vocabulary = resolve(relation)
                    if (vocabulary.length !== 1 || vocabulary[0].identity.type !== "Concept") {
                        if (!(vocabulary.length === 0 && foundational.has(relation))) {
                            report(vocabulary.length > 1 || !incomplete ? "incompatible" : "indeterminate", "Unknown or ambiguous relation type: " + relation, entry.evidence)
                        }
                    }
                    if (relation === "inverseOf" && Array.isArray(targets)) {
                        if (targets.length !== 1) report("incompatible", "Expected one inverse relation: " + id, entry.evidence)
                        for (const target of targets) {
                            const inverse = resolve(target)
                            if (inverse.length === 1 && (inverse[0].identity.type !== "Concept" ||
                                !Array.isArray(inverse[0].relations?.inverseOf) ||
                                !inverse[0].relations.inverseOf.some(back => resolve(back).includes(entry)))) {
                                report("incompatible", "Non-reciprocal inverse relation: " + id + " -> " + target, entry.evidence)
                            }
                        }
                    }
                    if (!Array.isArray(targets)) {
                        report("incompatible", "Invalid semantic relationship: " + id + "." + relation, entry.evidence)
                        continue
                    }
                    for (const target of targets) {
                        semanticReferenceChecks++
                        const count = typeof target !== "string" ? 0 : target.includes(":")
                            ? registrations.get(target)?.size ?? 0
                            : entities.get(target)?.size ?? 0
                        // Qualified concept references are fully known when their registration is absent.
                        const missingQualified = typeof target === "string" && target.includes(":") &&
                            !catalog.domains.some(domain => Object.keys(domain.concepts ?? {}).some(name => domain.id + ":" + name === target))
                        const status = count === 1 ? "compatible" : count > 1 || missingQualified || !incomplete ? "incompatible" : "indeterminate"
                        report(status, (count === 1 ? "Resolved entity reference: " : "Unresolved or ambiguous entity reference: ") +
                            id + "." + relation + " -> " + target, entry.evidence)
                    }
                }
            }
        }
        if (knowledgeEntries) {
            for (const entries of entities.values()) for (const [source, entry] of entries) {
                knowledgeEntries.push({...entry, source, registrations: [...registrations].filter(([, sources]) => sources.has(source)).map(([id]) => id).sort()})
            }
        }
        return {semanticReferenceChecks, semanticVocabularyChecks, semanticCatalogIncomplete: incomplete}
    }
}
