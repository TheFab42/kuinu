import { EntityDeclaration } from "../../../public/kuinuCore/EntityDeclaration.js"
import { LayerDeclaration } from "../../../public/kuinuCore/LayerDeclaration.js"

// Preserve autonomous layers in base-to-derived order.
export class InheritedContractResolver {
    resolve({graph, diagnostics}) {
        const snapshot = graph.toJSON()
        const nodes = new Map(snapshot.nodes.map(node => [node.id, node]))
        const parents = new Map()
        for (const edge of snapshot.relationships.filter(edge => edge.type === "inheritance")) {
            if (!parents.has(edge.source)) parents.set(edge.source, [])
            parents.get(edge.source).push(edge.target)
        }
        const decode = expression => {
            if (expression?.kind === "literal") return expression.value
            if (expression?.kind === "array") return expression.items.map(decode)
            if (expression?.kind === "object") {
                const keys = new Set()
                const entries = expression.entries.map(entry => {
                    if (entry.kind !== "property" || keys.has(entry.name) || entry.name === "__proto__") throw new Error("Ambiguous declaration property")
                    keys.add(entry.name)
                    return [entry.name, decode(entry.value)]
                })
                return Object.fromEntries(entries)
            }
            throw new Error("Declaration contains unresolved syntax")
        }
        const contracts = []
        for (const module of snapshot.nodes.filter(node => node.type === "registeredClass")) {
            const hierarchy = []
            const seen = new Set()
            const issues = []
            const layers = []
            let current = module.classId
            if (!current) issues.push("Source class unresolved")
            while (current) {
                if (seen.has(current)) { issues.push("Cyclic inheritance"); break }
                seen.add(current)
                const node = nodes.get(current)
                if (!node?.declaration) { issues.push("Source declaration unavailable"); break }
                hierarchy.unshift(node)
                const candidates = parents.get(current) ?? []
                if (candidates.length > 1 || (node.declaration.superclass && candidates.length !== 1)) {
                    issues.push("Superclass unresolved or ambiguous: " + node.declaration.name)
                    break
                }
                current = candidates[0]
            }
            const names = new Set()
            const normalizedLayers = new Map()
            for (const node of hierarchy) {
                const fields = node.declaration.declarations
                if (!fields.length) continue
                try {
                    if (fields.length !== 1) throw new Error("Ambiguous static declaration")
                    const declaration = decode(fields[0].value)
                    const name = declaration?.identity?.id
                    if (!declaration?.identity) throw new Error("Legacy or missing entity identity")
                    try {
                        EntityDeclaration.validate(declaration)
                    } catch (error) {
                        diagnostics.add({code: "KPA-DECLARATION", status: "incompatible", message: error.message, evidence: {...fields[0].location, moduleId: module.id}})
                        issues.push(node.declaration.name + ": invalid entity declaration")
                        continue
                    }
                    if (!Object.hasOwn(declaration, "layer")) continue
                    if (names.has(name)) throw new Error("Duplicate declaration layer: " + name)
                    names.add(name)
                    layers.push({name, classId: node.id, location: fields[0].location, declaration: declaration.layer})
                    try {
                        const normalized = LayerDeclaration.normalize(declaration.layer, {component: module.className, layer: name, entityType: declaration.identity.type})
                        normalizedLayers.set(name, {targetBehavior: normalized, dataContract: normalized.dataContract})
                    } catch (error) {
                        diagnostics.add({code: "KPA-DECLARATION", status: "incompatible", message: error.message, evidence: {...fields[0].location, moduleId: module.id}})
                    }
                } catch (error) {
                    issues.push(node.declaration.name + ": " + error.message)
                }
            }
            if (!issues.length && normalizedLayers.size === layers.length) {
                try {
                    LayerDeclaration.resolveReferences(normalizedLayers, {component: module.className})
                } catch (error) {
                    diagnostics.add({code: "KPA-REFERENCES", status: "incompatible", message: error.message, evidence: {moduleId: module.id, file: module.file}})
                }
            }
            const status = issues.length ? "indeterminate" : "resolved"
            contracts.push({moduleId: module.id, status, layers, issues})
            for (const message of issues) diagnostics.add({code: "KPA-LAYERS", status: "indeterminate", message, evidence: {moduleId: module.id, file: module.file}})
        }
        return contracts
    }
}
