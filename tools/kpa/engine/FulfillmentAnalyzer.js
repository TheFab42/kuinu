import { ValueDeclaration } from "../../../public/kuinuCore/ValueDeclaration.js"
import { StructuredValueValidator } from "./StructuredValueValidator.js"
import { DataModelTypeResolver } from "./DataModelTypeResolver.js"

// Static counterpart of ContractHandler registration checks; no application execution.
export class FulfillmentAnalyzer {
    analyze({graph, contracts, diagnostics}) {
        const snapshot = graph.toJSON()
        const nodes = new Map(snapshot.nodes.map(node => [node.id, node]))
        const byModule = new Map(contracts.map(contract => [contract.moduleId, contract]))
        const modes = ["value", "binding", "callback"]
        const record = expression => {
            if (expression?.kind !== "object") return null
            const result = new Map()
            for (const entry of expression.entries) {
                if (entry.kind !== "property" || result.has(entry.name) || entry.name === "__proto__") return null
                result.set(entry.name, entry.value)
            }
            return result
        }
        const category = expression => expression === undefined || (expression.kind === "literal" && expression.value === null) ? new Map() : record(expression)
        const type = expression => {
            if (expression?.kind === "literal") return expression.value === null ? "null" : typeof expression.value
            if (expression?.kind === "callable") return "function"
            if (expression?.kind === "array") return "array"
            if (expression?.kind === "object") return "object"
            return null
        }
        const typeResolver = new DataModelTypeResolver()
        const structuredValidator = new StructuredValueValidator()
        let checks = 0
        for (const edge of snapshot.relationships.filter(edge => edge.type === "fulfillment")) {
            const site = nodes.get(edge.target)
            const contract = byModule.get(site?.targetClassId)
            const report = (status, code, message, details = {}) => {
                checks++
                diagnostics.add({status, code, message, relationship: edge.id, consumer: site?.targetClassId ?? null, provider: edge.source, evidence: edge.location, ...details})
            }
            const supplied = record(edge.definition)
            if (!contract || contract.status !== "resolved" || !contract.layers.length || !supplied) {
                report("indeterminate", "KPA-FULFILLMENT-SHAPE", "Contract hierarchy or fulfillment structure unresolved")
                continue
            }
            const explicit = category(supplied.get("layerContracts"))
            if (!explicit) {
                report("indeterminate", "KPA-FULFILLMENT-SHAPE", "Explicit layer contracts unresolved")
                continue
            }
            const defaultLayer = contract.layers.at(-1).name
            for (const layer of contract.layers) {
                const input = layer.declaration.dataContract?.input ?? {}
                const override = explicit.has(layer.name) ? category(explicit.get(layer.name)) : new Map()
                if (!override) {
                    report("indeterminate", "KPA-FULFILLMENT-SHAPE", "Layer fulfillment unresolved", {layer: layer.name})
                    continue
                }
                for (const mode of modes) {
                    const expected = input[mode] ?? {}
                    const provided = category(override.has(mode) ? override.get(mode) : layer.name === defaultLayer ? supplied.get(mode) : undefined)
                    if (!provided) {
                        report("indeterminate", "KPA-FULFILLMENT-SHAPE", "Fulfillment category unresolved", {layer: layer.name, mode})
                        continue
                    }
                    for (const [attribute, rule] of Object.entries(expected)) {
                        const details = {layer: layer.name, mode, attribute, expected: mode === "value" ? rule.dataType ?? null : "function"}
                        if (!provided.has(attribute)) {
                            if (mode === "value" && rule.optional === true) {
                                try {
                                    ValueDeclaration.resolveInput({provided: {}, name: attribute, definition: rule})
                                    report("compatible", "KPA-FULFILLMENT-OPTIONAL", "Optional value omitted: " + attribute, details)
                                } catch (error) {
                                    report("incompatible", "KPA-FULFILLMENT-TYPE", error.message, details)
                                }
                                continue
                            }
                            report("incompatible", "KPA-FULFILLMENT-MISSING", "Missing " + mode + " fulfillment: " + attribute, details)
                            continue
                        }
                        const expression = provided.get(attribute)
                        const inference = mode === "value" && type(expression) === null ? typeResolver.resolve({expression, sourceClass: nodes.get(nodes.get(edge.source)?.classId)}) : null
                        const actual = type(expression) ?? (inference?.status === "inferred" ? inference.dataType : null)
                        const evidence = expression.location ?? edge.location
                        let status = "indeterminate"
                        if (inference?.status === "inferred") {
                            // A declared type match is conditional on runtime data validation.
                            if (actual === rule.dataType && (!inference.nullable || rule.defaultValue === null) && rule.enum === undefined && !rule.format) status = "compatible"
                        } else if (actual !== null) {
                            if (mode !== "value") status = actual === "function" ? "compatible" : "incompatible"
                            else if (rule.enum !== undefined && (expression.kind !== "literal" || !Array.isArray(rule.enum))) status = "indeterminate"
                            else if (rule.enum !== undefined && !rule.enum.includes(expression.value)) status = "incompatible"
                            else if (actual === "null" && rule.defaultValue === null) status = "compatible"
                            else if (actual !== rule.dataType) status = "incompatible"
                            else if (rule.format && ["array", "object"].includes(rule.dataType)) status = structuredValidator.validate({expression, format: rule.format})
                            else status = "compatible"
                        }
                        report(status, "KPA-FULFILLMENT-TYPE", "Registration type check: " + mode + "." + attribute, {...details, actual, evidence, ...(inference?.status === "inferred" ? {inference} : {})})
                    }
                    for (const attribute of provided.keys()) {
                        if (!Object.hasOwn(expected, attribute)) report("incompatible", "KPA-FULFILLMENT-UNKNOWN", "Unknown " + mode + " fulfillment: " + attribute, {layer: layer.name, mode, attribute})
                    }
                }
            }
        }
        return {compatibilityChecks: checks}
    }
}
