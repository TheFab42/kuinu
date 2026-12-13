// Adapt declarative behavioral structure to the existing execution engines.
export class LayerDeclaration {
    static validate(layer) {
        const fail = message => {throw new Error("LayerDeclaration | " + message)}
        const machine = layer.stateMachine
        if (!machine || !machine.rules || !Object.hasOwn(machine.rules, machine.defaultState)) fail("invalid initial state")
        const actions = new Set()
        for (const state of Object.values(machine.rules)) {
            for (const [name, rule] of Object.entries(state.actions ?? {})) {
                actions.add(name)
                for (const key of ["target", "interState"]) {
                    if (rule[key] !== undefined && !Object.hasOwn(machine.rules, rule[key])) fail("unknown state: " + rule[key])
                }
                if (rule.guard !== undefined && typeof rule.guard !== "string") fail("invalid guard reference")
                if (rule.action !== undefined && typeof rule.action !== "string") fail("invalid action reference")
            }
        }
        for (const [intent, mappings] of Object.entries(layer.intentMapping?.inbound ?? {})) {
            if (!Object.hasOwn(layer.intentContract?.inbound ?? {}, intent)) fail("unknown inbound intent: " + intent)
            if (!Array.isArray(mappings) || mappings.some(rule => !actions.has(rule.action))) fail("unknown mapped action: " + intent)
        }
    }

    static fulfill(declaration, implementation) {
        if (!declaration.targetBehavior) return implementation
        const {stateMachine, intentMapping, dataModel} = declaration.targetBehavior
        for (const key of ["stateMachine", "intentMapping", "dataModel"]) {
            if (Object.hasOwn(implementation, key)) throw new Error("LayerDeclaration | duplicate instance structure: " + key)
        }
        const lookup = (table, name) => {
            if (!Object.hasOwn(table ?? {}, name) || typeof table[name] !== "function") throw new Error("LayerDeclaration | missing fulfillment: " + name)
            return table[name]
        }
        const rules = Object.fromEntries(Object.entries(stateMachine.rules).map(([name, state]) => [name, {
            ...state,
            actions: Object.fromEntries(Object.entries(state.actions ?? {}).map(([action, rule]) => [action, {
                ...rule,
                ...(rule.action === undefined && rule.guard !== undefined && !Object.hasOwn(implementation.actions ?? {}, action) ? {} : {action: lookup(implementation.actions, rule.action ?? action)}),
                ...(rule.guard === undefined ? {} : {guard: lookup(implementation.guards, rule.guard)})
            }]))
        }]))
        const model = Object.fromEntries(Object.entries(dataModel ?? {}).map(([name, entry]) => {
            const resolve = (entry.resolve ?? []).map(method => method.method === "derive" ?
                {...method, modifier: lookup(implementation.modifiers, method.modifier)} : {...method})
            const source = resolve.length === 1 ? resolve[0] : null
            const inferred = source && ["value","binding"].includes(source.method) ? declaration.dataContract?.input?.[source.method]?.[source.source]?.dataType : undefined
            const dataType = entry.dataType ?? inferred
            if (!dataType) throw new Error("LayerDeclaration | unresolved data type: " + name)
            return [name, {...entry, dataType, resolve}]
        }))
        return {...implementation, stateMachine: () => ({...stateMachine, rules}),
            intentMapping: () => intentMapping ?? {}, dataModel: () => model}
    }
}
