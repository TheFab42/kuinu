// Mirror ContractHandler's shallow format checks using expression descriptors.
export class StructuredValueValidator {
    validate({expression, format}) {
        const combine = results => results.includes("incompatible") ? "incompatible" : results.includes("indeterminate") ? "indeterminate" : "compatible"
        const jsType = value => {
            if (value?.kind === "literal") return typeof value.value
            if (value?.kind === "object" || value?.kind === "array") return "object"
            if (value?.kind === "callable") return "function"
            return null
        }
        const check = value => {
            if (typeof format === "string") {
                const actual = jsType(value)
                return actual === null ? "indeterminate" : actual === format ? "compatible" : "incompatible"
            }
            if (!format || typeof format !== "object" || Array.isArray(format)) return "indeterminate"
            if (value?.kind !== "object") return jsType(value) === null ? "indeterminate" : "incompatible"
            if (value.entries.some(entry => entry.kind !== "property" || entry.name === "__proto__") || new Set(value.entries.map(entry=>entry.name)).size !== value.entries.length) return "indeterminate"
            const properties = new Map(value.entries.map(entry=>[entry.name,entry.value]))
            return combine(Object.entries(format).map(([name,expected])=>{
                if (!properties.has(name)) return "incompatible"
                const actual = jsType(properties.get(name))
                return actual === null ? "indeterminate" : actual === expected ? "compatible" : "incompatible"
            }))
        }
        if (expression?.kind === "array") return combine(expression.items.map(check))
        return check(expression)
    }
}
