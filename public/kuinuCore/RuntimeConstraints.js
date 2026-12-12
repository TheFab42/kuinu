/**
 * @kuinuComponent
 * @name RuntimeConstraints
 * @file public/kuinuCore/RuntimeConstraints.js
 *
 * @purpose
 * Stateless helpers for immutable contextual settings and declarative enum constraints.
 *
 * @responsibilities
 * - Recursively merge settings records and freeze copied values
 * - Read only declared settings with defaults and type checks
 * - Resolve static or named asynchronous enum options
 * - Reject invalid, duplicate or type-incompatible options
 * - Validate membership against current enum options
 *
 * @interfaces
 * - Workspace: settings merge
 * - Orchestrator and InteractionComponent: declared settings access and enum resolution
 * - Caller-provided enum resolvers: contextual option computation
 *
 * @architecturalContext
 * Provides validation and resolution helpers, not a runtime registry or business policy engine. Callers choose settings context and resolver declarations. Enum membership is evaluated against the resolved options at invocation time.
 *
 * @internalStructure
 * - mergeSettings: recursive copy and merge
 * - readSetting: contract lookup and type validation
 * - resolveEnum: option resolution and validation
 * - validateEnum: membership check
 */

export function mergeSettings(base = {}, local = {}) {
    const isRecord = value => value !== null && typeof value === "object" &&
        [Object.prototype, null].includes(Object.getPrototypeOf(value))
    const visited = new Set()
    const assertKey = key => {
        if (["__proto__", "prototype", "constructor"].includes(key))
            throw new Error("Settings | unsafe key: " + key)
    }
    const copy = value => {
        if (value !== null && typeof value === "object") {
            if (visited.has(value)) throw new Error("Settings | cyclic value")
            visited.add(value)
            try {
                if (Array.isArray(value)) return Object.freeze(value.map(copy))
                if (isRecord(value)) {
                    const record = Object.create(null)
                    for (const [key, nested] of Object.entries(value)) {
                        assertKey(key)
                        record[key] = copy(nested)
                    }
                    return Object.freeze(record)
                }
            } finally {
                visited.delete(value)
            }
        }
        if (value === null || ["string", "boolean"].includes(typeof value) ||
            (typeof value === "number" && Number.isFinite(value))) return value
        throw new Error("Settings | expected serializable value")
    }
    const merge = (parent, child) => {
        if (!isRecord(parent) || !isRecord(child)) throw new Error("Settings | expected object")
        if (visited.has(parent) || visited.has(child)) throw new Error("Settings | cyclic value")
        visited.add(parent)
        visited.add(child)
        try {
            const result = Object.create(null)
            for (const [key, value] of Object.entries(parent)) {
                assertKey(key)
                result[key] = copy(value)
            }
            for (const [key, value] of Object.entries(child)) {
                assertKey(key)
                result[key] = isRecord(value) && isRecord(result[key])
                    ? merge(result[key], value)
                    : copy(value)
            }
            return Object.freeze(result)
        } finally {
            visited.delete(parent)
            visited.delete(child)
        }
    }
    return merge(base, local)
}

export function readSetting(settings, contract, name) {
    if (!Object.hasOwn(contract ?? {}, name)) throw new Error("Settings | undeclared setting: " + name)
    const rule = contract[name]
    const value = Object.hasOwn(settings, name) ? settings[name] : rule.defaultValue
    if (value === undefined) throw new Error("Settings | missing setting: " + name)
    if (rule.dataType && (rule.dataType === "array" ? !Array.isArray(value) :
        rule.dataType === "object" ? !value || typeof value !== "object" || Array.isArray(value) :
        typeof value !== rule.dataType)) throw new Error("Settings | invalid type: " + name)
    return value
}

export async function resolveEnum(rule, resolvers, context = {}) {
    const constraint = rule?.enum
    if (constraint === undefined) throw new Error("Enum | constraint not declared")
    let values = constraint
    if (!Array.isArray(constraint)) {
        const name = constraint?.resolve
        if (typeof name !== "string" || !Object.hasOwn(resolvers ?? {}, name) || typeof resolvers[name] !== "function")
            throw new Error("Enum | missing resolver: " + name)
        values = await resolvers[name](context)
    }
    if (!Array.isArray(values) || values.some(value => value !== null &&
        !["string", "boolean"].includes(typeof value) && !(typeof value === "number" && Number.isFinite(value))))
        throw new Error("Enum | expected array of scalar values")
    if (new Set(values).size !== values.length) throw new Error("Enum | duplicate values")
    if (rule.dataType && values.some(value => typeof value !== rule.dataType))
        throw new Error("Enum | option type mismatch")
    return Object.freeze([...values])
}

export async function validateEnum(rule, resolvers, value, context) {
    const values = await resolveEnum(rule, resolvers, context)
    if (!values.includes(value)) throw new Error("Enum | value is not currently permitted")
    return value
}
