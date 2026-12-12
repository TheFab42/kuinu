// Resolve structural references only; never evaluate application code.
export class StaticReferenceResolver {
    resolve({expression, declaration, classes = [declaration]}) {
        const unresolved = (reason, value, trace) => ({status: "indeterminate", reason, expression: value, trace})
        const follow = (value, owner, visited, trace) => {
            if (!value) return unresolved("Missing expression", value ?? null, trace)
            if (value.kind !== "unresolved") return {status: "resolved", value, trace}
            const source = value.source?.trim() ?? ""
            const privateField = source.match(/^this\.#([\w$]+)$/)
            const staticPath = source.match(/^([\w$]+)\.declaration((?:\.[\w$]+)*)$/)
            let target = owner
            let fieldName
            let path = []
            if (privateField) {
                fieldName = privateField[1]
            } else if (staticPath) {
                const candidates = classes.filter(item => item.name === staticPath[1])
                if (candidates.length !== 1) return unresolved("Class reference is ambiguous or unknown", value, trace)
                target = candidates[0]
                fieldName = "declaration"
                path = staticPath[2].split(".").filter(Boolean)
            } else return unresolved("Unsupported expression", value, trace)
            const fields = target.fields.filter(field => field.name === fieldName && (privateField ? field.private && !field.static : field.static && !field.private))
            if (fields.length !== 1) return unresolved("Field is ambiguous or unknown", value, trace)
            const field = fields[0]
            const identity = JSON.stringify([target.location, field.name, field.static])
            if (visited.has(identity)) return unresolved("Cyclic reference", value, trace)
            const nextVisited = new Set(visited).add(identity)
            const nextTrace = [...trace, {reference: source, location: field.location}]
            // Mutable instance fields describe initializers, not live values.
            let result = follow(field.value, target, nextVisited, nextTrace)
            for (const name of path) {
                if (result.status !== "resolved") return result
                const object = result.value
                if (object.kind !== "object" || object.entries.some(entry => entry.kind !== "property")) return unresolved("Object shape is not statically known", value, result.trace)
                const matches = object.entries.filter(entry => entry.name === name)
                if (matches.length !== 1) return unresolved("Property is ambiguous or unknown", value, result.trace)
                result = follow(matches[0].value, target, nextVisited, result.trace)
            }
            return result
        }
        return follow(expression, declaration, new Set(), [])
    }

    resolveLayerDefinitions({declaration, classes = [declaration]}) {
        return declaration.layerDefinitions.map(definition => {
            const argument = definition.arguments[0]
            const properties = []
            if (argument?.kind === "object") {
                for (const entry of argument.entries) {
                    if (entry.kind !== "property") {
                        properties.push({name: null, status: "indeterminate", expression: entry})
                        continue
                    }
                    const callable = entry.value.kind === "callable"
                    // Only known definition-provider slots are structurally unwrapped.
                    const provider = callable && ["dataModel", "UIdefinition", "stateMachine", "outputFulfillment", "intentMapping"].includes(entry.name)
                    const expression = provider ? entry.value.returnExpression : entry.value
                    properties.push({name: entry.name, mode: provider ? "providerReturnStructure" : "expression", ...this.resolve({expression, declaration, classes})})
                }
            }
            return {method: definition.method, field: definition.field, location: definition.location, status: argument?.kind === "object" && argument.entries.every(entry => entry.kind === "property") ? "extracted" : "indeterminate", properties}
        })
    }
}
