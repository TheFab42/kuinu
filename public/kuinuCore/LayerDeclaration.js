/**
 * @kuinuComponent
 * @name LayerDeclaration
 * @file public/kuinuCore/LayerDeclaration.js
 * @purpose
 * Normalize and validate functional layer declarations.
 * @responsibilities
 * - Validate contracts, state machines and declaration references
 * - Resolve model types and named implementation fulfillment
 * @interfaces
 * - ModuleRegistry: declaration validation
 * - InteractionComponent and Orchestrator: layer fulfillment
 * @architecturalContext
 * Each layer retains its own declarations and fulfillment obligations.
 * @internalStructure
 * - Section normalization and reference validation
 * - Data model inference and fulfillment binding
 */
import { DeclarationConstraints } from "./DeclarationConstraints.js"
import { ValueDeclaration } from "./ValueDeclaration.js"
import { SubscriptionDeclaration } from "./SubscriptionDeclaration.js"

// Central normalization and validation for target entity functional layers.
export class LayerDeclaration {
    static declaration = {
        "identity": {
            "id": "LayerDeclaration",
            "name": "LayerDeclaration",
            "type": "Infrastructure"
        },
        "semantics": {
            "purpose": "Normalize and validate functional layers",
            "description": "Normalizes layer declarations, validates references and reconciles named implementation fulfillment."
        },
        "properties": {},
        "relations": {
            "validates": [
                "layer",
                "declaration",
                "fulfillment"
            ],
            "normalizes": [
                "layer"
            ]
        }
    }

    static normalize(layer, context = {}) {
        const fail = (section, message) => {
            const component = context.component ?? "unknown"
            const layerId = context.layer ?? "unknown"
            throw new Error(`LayerDeclaration | [${component}/${layerId}] ${section}: ${message}`)
        }
        const record = (value, section) => {
            if (!value || typeof value !== "object" || Array.isArray(value)) fail(section, "expected a record")
            return value
        }
        const assertKeys = (value, allowed, section) => {
            record(value, section)
            for (const key of Object.keys(value)) {
                if (!allowed.includes(key)) fail(section, "unsupported property: " + key)
            }
        }
        const copyRecord = (value, section) => Object.freeze(Object.fromEntries(
            Object.entries(record(value, section)).map(([key, entry]) => [key, Object.freeze({...entry})])
        ))
        const normalizeEntries = (value, section) => {
            const source = value === undefined ? {} : record(value, section)
            return Object.freeze(Object.fromEntries(Object.entries(source).map(([name, entry]) => {
                if (!name.trim()) fail(section, "empty entry name")
                record(entry, section + "." + name)
                return [name, Object.freeze({...entry})]
            })))
        }
        const normalizeContractDirection = (value, section) => {
            const source = value === undefined ? {} : record(value, section)
            assertKeys(source, DeclarationConstraints.contractDirection, section)
            return Object.freeze({
                value: normalizeEntries(source.value, section + ".value"),
                binding: normalizeEntries(source.binding, section + ".binding"),
                callback: normalizeEntries(source.callback, section + ".callback")
            })
        }
        const normalizeDataContract = value => {
            const source = value === undefined ? {} : record(value, "dataContract")
            assertKeys(source, DeclarationConstraints.dataContract, "dataContract")
            return Object.freeze({
                input: normalizeContractDirection(source.input, "dataContract.input"),
                output: normalizeContractDirection(source.output, "dataContract.output")
            })
        }
        const normalizeIntentContract = value => {
            const source = value === undefined ? {} : record(value, "intentContract")
            assertKeys(source, DeclarationConstraints.intentContract, "intentContract")
            return Object.freeze({
                inbound: normalizeEntries(source.inbound, "intentContract.inbound"),
                outbound: normalizeEntries(source.outbound, "intentContract.outbound")
            })
        }
        const normalizeServiceContract = value => {
            const source = value === undefined ? {} : record(value, "serviceContract")
            return Object.freeze(Object.fromEntries(Object.entries(source).map(([name, service]) => {
                if (!name.trim()) fail("serviceContract", "empty service name")
                record(service, "serviceContract." + name)
                assertKeys(service, DeclarationConstraints.serviceEntry, "serviceContract." + name)
                const parameters = service.parameters === undefined ? {} : record(service.parameters, "serviceContract." + name + ".parameters")
                return [name, Object.freeze({
                    ...service,
                    parameters: Object.freeze(Object.fromEntries(Object.entries(parameters).map(([parameter, entry]) => {
                        record(entry, "serviceContract." + name + ".parameters." + parameter)
                        return [parameter, Object.freeze({...entry})]
                    }))),
                    ...(service.result === undefined ? {} : {result: Object.freeze({...service.result})})
                })]
            })))
        }
        const normalizeStateMachine = value => {
            if (value === undefined) return null
            record(value, "stateMachine")
            assertKeys(value, DeclarationConstraints.stateMachine, "stateMachine")
            if (typeof value.defaultState !== "string" || !value.defaultState.trim()) {
                fail("stateMachine", "defaultState must be a non-empty string")
            }
            const rules = record(value.rules, "stateMachine.rules")
            const normalizedRules = Object.fromEntries(Object.entries(rules).map(([name, state]) => {
                if (!name.trim()) fail("stateMachine.rules", "empty state name")
                record(state, "stateMachine.rules." + name)
                assertKeys(state, DeclarationConstraints.state, "stateMachine.rules." + name)
                const actions = state.actions === undefined ? {} : record(state.actions, "stateMachine.rules." + name + ".actions")
                const normalizedActions = Object.fromEntries(Object.entries(actions).map(([action, rule]) => {
                    if (!action.trim()) fail("stateMachine.rules." + name + ".actions", "empty action name")
                    record(rule, "stateMachine.rules." + name + ".actions." + action)
                    assertKeys(rule, DeclarationConstraints.action, "stateMachine.rules." + name + ".actions." + action)
                    return [action, Object.freeze({...rule})]
                }))
                return [name, Object.freeze({
                    ...state,
                    actions: Object.freeze(normalizedActions)
                })]
            }))
            return Object.freeze({
                ...value,
                rules: Object.freeze(normalizedRules)
            })
        }
        const normalizeIntentMapping = value => {
            const source = value === undefined ? {} : record(value, "intentMapping")
            assertKeys(source, DeclarationConstraints.intentMapping, "intentMapping")
            const inbound = source.inbound === undefined ? {} : record(source.inbound, "intentMapping.inbound")
            const normalized = Object.fromEntries(Object.entries(inbound).map(([intent, mappings]) => {
                if (!intent.trim()) fail("intentMapping.inbound", "empty intent name")
                if (!Array.isArray(mappings)) fail("intentMapping.inbound." + intent, "expected an array")
                return [intent, Object.freeze(mappings.map((mapping, index) => {
                    record(mapping, "intentMapping.inbound." + intent + "[" + index + "]")
                    assertKeys(mapping, DeclarationConstraints.intentMappingEntry, "intentMapping.inbound." + intent + "[" + index + "]")
                    return Object.freeze({...mapping})
                }))]
            }))
            return Object.freeze({inbound: Object.freeze(normalized)})
        }
        const normalizeDataModel = value => {
            const source = value === undefined ? {} : record(value, "dataModel")
            return Object.freeze(Object.fromEntries(Object.entries(source).map(([name, entry]) => {
                if (!name.trim()) fail("dataModel", "empty attribute name")
                record(entry, "dataModel." + name)
                assertKeys(entry, DeclarationConstraints.dataModelEntry, "dataModel." + name)
                const methods = entry.resolve === undefined ? [] : entry.resolve
                if (!Array.isArray(methods)) fail("dataModel." + name + ".resolve", "expected an array")
                const normalizedMethods = methods.map((method, index) => {
                    const section = "dataModel." + name + ".resolve[" + index + "]"
                    record(method, section)
                    assertKeys(method, DeclarationConstraints.resolutionMethod, section)
                    return Object.freeze({...method})
                })
                return [name, Object.freeze({...entry, resolve: Object.freeze(normalizedMethods)})]
            })))
        }
        const normalizeOwnership = value => {
            record(value, "ownership")
            assertKeys(value, DeclarationConstraints.ownership, "ownership")
            if (!Array.isArray(value.children) || value.children.length > 250 ||
                value.children.some(id => typeof id !== "string" ||
                    !/^kuinu(?:[.][A-Za-z_$][A-Za-z0-9_$]*)+$/.test(id)) ||
                new Set(value.children).size !== value.children.length) {
                fail("ownership", "invalid children")
            }
            return Object.freeze({children: Object.freeze([...value.children])})
        }

        record(layer, "layer")
        assertKeys(layer, DeclarationConstraints.layer, "layer")
        if (context.entityType === "API") {
            assertKeys(layer, DeclarationConstraints.apiLayer, "layer")
            if (layer.intentContract !== undefined) {
                assertKeys(layer.intentContract, DeclarationConstraints.apiIntentContract, "intentContract")
            }
        }
        const normalizePresentationContract = value => {
            if (value === undefined) return Object.freeze({})
            const source = record(value, "presentationContract")
            assertKeys(source, DeclarationConstraints.presentationContract, "presentationContract")
            return Object.freeze({...source})
        }
        const normalizePresentationDeclarations = value => {
            if (value === undefined) return Object.freeze({})
            const source = record(value, "presentation")
            const result = {}
            for (const [name, declaration] of Object.entries(source)) {
                if (!name.trim()) fail("presentation", "empty presentation name")
                record(declaration, "presentation." + name)
                assertKeys(declaration, DeclarationConstraints.presentationEntry, "presentation." + name)
                if (typeof declaration.component !== "string" || !declaration.component.trim()) fail("presentation." + name, "component required")
                if (typeof declaration.workspace !== "string" || !declaration.workspace.trim()) fail("presentation." + name, "workspace required")
                if (typeof declaration.target !== "string" || !declaration.target.trim()) fail("presentation." + name, "target required")
                if (typeof declaration.intent !== "string" || !["present", "withdraw", "show", "hide"].includes(declaration.intent)) fail("presentation." + name, "invalid intent")
                if (declaration.policy !== undefined && !["coexist", "replace", "stay"].includes(String(declaration.policy).toLowerCase())) fail("presentation." + name, "invalid policy")
                if (declaration.priority !== undefined && (!Number.isFinite(declaration.priority))) fail("presentation." + name, "invalid priority")
                if (declaration.reveal !== undefined && !["progressive", "oncomplete"].includes(String(declaration.reveal).toLowerCase())) fail("presentation." + name, "invalid reveal")
                result[name] = Object.freeze({
                    component: declaration.component,
                    workspace: declaration.workspace,
                    target: declaration.target,
                    intent: declaration.intent,
                    policy: String(declaration.policy ?? "coexist").toLowerCase(),
                    priority: declaration.priority ?? 0,
                    reveal: String(declaration.reveal ?? "oncomplete").toLowerCase()
                })
            }
            return Object.freeze(result)
        }
        const normalizeExposure = value => {
            if (value === undefined) return Object.freeze({})
            const source = record(value, "exposure")
            const result = {}
            for (const [name, declaration] of Object.entries(source)) {
                if (!name.trim()) fail("exposure", "empty capability name")
                record(declaration, "exposure." + name)
                assertKeys(declaration, DeclarationConstraints.exposureEntry, "exposure." + name)
                for (const modality of ["visual", "agentic"]) {
                    if (Object.hasOwn(declaration, modality) && typeof declaration[modality] !== "boolean") {
                        fail("exposure." + name, modality + " must be boolean")
                    }
                }
                if (declaration.intent !== undefined && (typeof declaration.intent !== "string" || !declaration.intent.trim())) {
                    fail("exposure." + name, "intent must be a non-empty string")
                }
                if (declaration.arguments !== undefined) record(declaration.arguments, "exposure." + name + ".arguments")
                if (declaration.semantics !== undefined) record(declaration.semantics, "exposure." + name + ".semantics")
                result[name] = Object.freeze({
                    visual: declaration.visual === true,
                    agentic: declaration.agentic === true,
                    ...(declaration.intent !== undefined ? {intent: declaration.intent} : {}),
                    ...(declaration.arguments !== undefined ? {arguments: Object.freeze({...declaration.arguments})} : {}),
                    ...(declaration.semantics !== undefined ? {semantics: Object.freeze({...declaration.semantics})} : {})
                })
            }
            return Object.freeze(result)
        }
        const normalized = Object.freeze({
            dataContract: normalizeDataContract(layer.dataContract),
            intentContract: normalizeIntentContract(layer.intentContract),
            settingsContract: normalizeEntries(layer.settingsContract, "settingsContract"),
            presentationContract: normalizePresentationContract(layer.presentationContract),
            presentation: normalizePresentationDeclarations(layer.presentation),
            exposure: normalizeExposure(layer.exposure),
            serviceContract: normalizeServiceContract(layer.serviceContract),
            stateMachine: normalizeStateMachine(layer.stateMachine),
            intentMapping: normalizeIntentMapping(layer.intentMapping),
            dataModel: normalizeDataModel(layer.dataModel),
            composition: copyRecord(layer.composition ?? {}, "composition"),
            subscriptions: SubscriptionDeclaration.validate(
                layer.subscriptions ?? {},
                layer.composition ?? {}
            ),
            ...(Object.hasOwn(layer, "ownership") ? {ownership: normalizeOwnership(layer.ownership)} : {})
        })
        this.#validateNormalized(normalized, context)
        return normalized
    }

    static validate(layer, context = {}) {
        return this.normalize(layer, context)
    }

    static resolveReferences(declarations, context = {}) {
        if (!(declarations instanceof Map)) throw new Error("LayerDeclaration | declarations must be a Map")
        const models = new Map()
        const contracts = new Map()
        for (const [layerId, declaration] of declarations) {
            if (!declaration?.targetBehavior) continue
            models.set(layerId, declaration.targetBehavior.dataModel ?? {})
            contracts.set(layerId, declaration.dataContract ?? {})
        }
        const memo = new Map()
        const resolving = new Set()
        const fail = (layerId, section, message) => {
            const component = context.component ?? "unknown"
            throw new Error(`LayerDeclaration | [${component}/${layerId}] ${section}: ${message}`)
        }
        const contractType = (layerId, method) => {
            const contract = contracts.get(layerId)?.input?.[method.method]?.[method.source]
            if (!contract || typeof contract.dataType !== "string" || !contract.dataType.trim()) {
                fail(layerId, "dataModel", "unknown input contract source: " + method.method + "." + method.source)
            }
            return contract.dataType
        }
        const resolveType = (layerId, attribute) => {
            const key = layerId + "\0" + attribute
            if (memo.has(key)) return memo.get(key)
            if (resolving.has(key)) fail(layerId, "dataModel." + attribute, "circular dependency")
            resolving.add(key)
            const entry = models.get(layerId)?.[attribute]
            if (!entry) fail(layerId, "dataModel." + attribute, "unknown internal attribute")
            const types = new Set()
            for (const method of entry.resolve ?? []) {
                if (["value", "binding", "callback"].includes(method.method)) {
                    types.add(contractType(layerId, method))
                } else if (method.method === "derive") {
                    const targetLayer = method.layer ?? layerId
                    if (!models.has(targetLayer)) fail(layerId, "dataModel." + attribute, "unknown layer: " + targetLayer)
                    resolveType(targetLayer, method.source)
                }
            }
            if (entry.dataType !== undefined) {
                if (types.size > 1) fail(layerId, "dataModel." + attribute, "ambiguous source types")
                if (types.size === 1 && [...types][0] !== entry.dataType) {
                    fail(layerId, "dataModel." + attribute, "declared type does not match source type")
                }
                resolving.delete(key)
                memo.set(key, entry.dataType)
                return entry.dataType
            }
            if (types.size > 1) fail(layerId, "dataModel." + attribute, "ambiguous source types")
            if (types.size === 0) fail(layerId, "dataModel." + attribute, "unresolved data type")
            const type = [...types][0]
            resolving.delete(key)
            memo.set(key, type)
            return type
        }
        const resolved = new Map()
        for (const [layerId, declaration] of declarations) {
            if (!declaration?.targetBehavior) {
                resolved.set(layerId, declaration)
                continue
            }
            const dataModel = declaration.targetBehavior.dataModel ?? {}
            for (const attribute of Object.keys(dataModel)) resolveType(layerId, attribute)
            const normalizedModel = Object.freeze(Object.fromEntries(Object.entries(dataModel).map(([name, entry]) =>
                [name, Object.freeze({...entry, dataType: resolveType(layerId, name)})])))
            const targetBehavior = Object.freeze({
                ...declaration.targetBehavior,
                dataModel: normalizedModel
            })
            resolved.set(layerId, Object.freeze({...declaration, targetBehavior}))
        }
        return resolved
    }

    static fulfill(declaration, implementation, context = {}) {
        const component = context.component ?? "unknown"
        const layerId = context.layer ?? declaration?.layer ?? "unknown"
        const fail = (section, message) => {
            throw new Error(`LayerDeclaration | [${component}/${layerId}] ${section}: ${message}`)
        }
        const target = declaration?.targetBehavior
        if (!target) return implementation
        const source = {
            dataContract: declaration.dataContract,
            intentContract: declaration.intentContract,
            settingsContract: declaration.settingsContract,
            presentationContract: declaration.presentationContract,
            presentation: declaration.presentation,
            serviceContract: declaration.serviceContract,
            stateMachine: target.stateMachine ?? undefined,
            intentMapping: target.intentMapping,
            dataModel: target.dataModel,
            composition: target.composition,
            subscriptions: target.subscriptions
        }
        if (declaration.ownership !== undefined) source.ownership = declaration.ownership
        // API declarations have already been validated before normalization.
        // Do not reintroduce synthesized behavioral sections during fulfillment.
        const fulfillmentSource = context.entityType === "API"
            ? {
                serviceContract: source.serviceContract,
                intentContract: {outbound: source.intentContract?.outbound ?? {}},
                ...(source.ownership !== undefined ? {ownership: source.ownership} : {})
            }
            : source
        const normalized = this.normalize(fulfillmentSource, {
            component, layer: layerId, entityType: context.entityType
        })
        for (const key of ["stateMachine", "intentMapping", "dataModel", "composition", "subscriptions"]) {
            if (Object.hasOwn(implementation, key)) fail(key, "duplicate instance structure")
        }
        const actions = implementation.actions ?? {}
        const guards = implementation.guards ?? {}
        const modifiers = implementation.modifiers ?? {}
        for (const table of [actions, guards, modifiers]) {
            if (!table || typeof table !== "object" || Array.isArray(table)) fail("fulfillment", "expected a record")
        }
        const actionReferences = new Set()
        const guardReferences = new Set()
        const modifierReferences = new Set()
        const lookup = (table, name, section) => {
            if (!Object.hasOwn(table, name) || typeof table[name] !== "function") {
                fail(section, "missing or invalid fulfillment: " + name)
            }
            return table[name]
        }
        const rules = normalized.stateMachine ? Object.fromEntries(Object.entries(normalized.stateMachine.rules).map(([state, rule]) => [
            state,
            {
                ...rule,
                actions: Object.fromEntries(Object.entries(rule.actions ?? {}).map(([name, actionRule]) => {
                    const fulfilled = {...actionRule}
                    if (actionRule.action !== undefined) {
                        actionReferences.add(actionRule.action)
                        fulfilled.action = lookup(actions, actionRule.action, "stateMachine." + state + "." + name)
                    }
                    if (actionRule.guard !== undefined) {
                        guardReferences.add(actionRule.guard)
                        fulfilled.guard = lookup(guards, actionRule.guard, "stateMachine." + state + "." + name)
                    }
                    return [name, fulfilled]
                }))
            }
        ])) : null
        const model = Object.fromEntries(Object.entries(normalized.dataModel).map(([name, entry]) => {
            const resolve = (entry.resolve ?? []).map(method => {
                if (method.method !== "derive") return {...method}
                modifierReferences.add(method.modifier)
                return {...method, modifier: lookup(modifiers, method.modifier, "dataModel." + name)}
            })
            const types = new Set()
            for (const method of resolve) {
                if (["value", "binding", "callback"].includes(method.method)) {
                    const contract = normalized.dataContract.input[method.method]?.[method.source]
                    if (!contract?.dataType) fail("dataModel." + name, "unknown input contract source: " + method.method + "." + method.source)
                    types.add(contract.dataType)
                } else if (method.method === "derive" && method.layer === undefined) {
                    if (!normalized.dataModel[method.source]) {
                        fail("dataModel." + name, "unknown internal source: " + method.source)
                    }
                }
            }
            const inferred = types.size === 1 ? [...types][0] : undefined
            if (entry.dataType !== undefined && types.size > 1) fail("dataModel." + name, "ambiguous source types")
            if (entry.dataType !== undefined && types.size === 1 && entry.dataType !== inferred) {
                fail("dataModel." + name, "declared type does not match source type")
            }
            const dataType = entry.dataType ?? inferred
            if (!dataType) fail("dataModel." + name, "unresolved data type")
            return [name, {...entry, dataType, resolve}]
        }))
        const services = implementation.services ?? {}
        if (!services || typeof services !== "object" || Array.isArray(services)) {
            fail("services", "expected a record")
        }
        const serviceReferences = new Set(Object.keys(normalized.serviceContract))
        for (const name of Object.keys(services)) {
            if (!serviceReferences.has(name)) fail("services", "undeclared service: " + name)
            if (typeof services[name] !== "function") fail("services", "invalid fulfillment: " + name)
        }
        for (const name of serviceReferences) {
            if (!Object.hasOwn(services, name)) fail("services", "missing fulfillment: " + name)
        }
        for (const name of Object.keys(actions)) {
            if (!actionReferences.has(name)) fail("actions", "unused fulfillment: " + name)
        }
        for (const name of Object.keys(guards)) {
            if (!guardReferences.has(name)) fail("guards", "unused fulfillment: " + name)
        }
        for (const name of Object.keys(modifiers)) {
            if (!modifierReferences.has(name)) fail("modifiers", "unused fulfillment: " + name)
        }
        const fulfilled = {...implementation}
        if (normalized.stateMachine) {
            fulfilled.stateMachine = () => ({...normalized.stateMachine, rules})
            fulfilled.intentMapping = () => normalized.intentMapping
        }
        if (normalized.dataModel) fulfilled.dataModel = () => model
        if (Object.keys(normalized.serviceContract).length) fulfilled.services = () => services
        return fulfilled
    }

    static #validateNormalized(layer, context) {
        const fail = (section, message) => {
            const component = context.component ?? "unknown"
            const layerId = context.layer ?? "unknown"
            throw new Error(`LayerDeclaration | [${component}/${layerId}] ${section}: ${message}`)
        }
        const record = (value, section) => {
            if (!value || typeof value !== "object" || Array.isArray(value)) fail(section, "expected a record")
            return value
        }
        const valueDeclaration = (value, section) => {
            record(value, section)
            for (const key of Object.keys(value)) {
                if (!["dataType", "optional", "nullable", "defaultValue", "enum", "format", "constraints", "semantics", "properties"].includes(key)) {
                    fail(section, "unsupported property: " + key)
                }
            }
            if (typeof value.dataType !== "string" || !value.dataType.trim()) fail(section, "invalid dataType")
            if (value.optional !== undefined && typeof value.optional !== "boolean") fail(section, "optional must be boolean")
            if (value.nullable !== undefined && typeof value.nullable !== "boolean") fail(section, "nullable must be boolean")
            if (value.enum !== undefined && !Array.isArray(value.enum)) {
                record(value.enum, section + ".enum")
                if (Object.keys(value.enum).length !== 1 ||
                    typeof value.enum.resolve !== "string" || !value.enum.resolve.trim()) {
                    fail(section, "enum must be an array or a named resolver")
                }
            }
            // Dynamic membership is resolved at runtime, not during declaration validation.
            const defaultDefinition = value.enum !== undefined && !Array.isArray(value.enum)
                ? {...value, enum: undefined}
                : value
            if (value.defaultValue !== undefined && !ValueDeclaration.validateValue(value.defaultValue, defaultDefinition)) {
                fail(section, "invalid defaultValue")
            }
            if (value.properties !== undefined) {
                record(value.properties, section + ".properties")
                for (const [name, property] of Object.entries(value.properties)) valueDeclaration(property, section + ".properties." + name)
            }
        }
        const entityType = context.entityType
        const machine = layer.stateMachine
        if (!["API", "Workspace"].includes(entityType) && !machine) {
            fail("stateMachine", "behavioral layer requires a state machine")
        }
        if (entityType === "API" && machine) {
            fail("stateMachine", "API service layers do not declare behavioral state machines")
        }
        if (entityType === "API" && !Object.keys(layer.serviceContract).length) {
            fail("serviceContract", "API requires a service layer")
        }
        if (entityType === "Workspace" && !Object.keys(layer.serviceContract).length) {
            fail("serviceContract", "Workspace requires a service layer")
        }
        if (machine && !Object.hasOwn(machine.rules, machine.defaultState)) fail("stateMachine", "defaultState has no rule")
        const actions = new Set()
        for (const [stateName, state] of Object.entries(machine?.rules ?? {})) {
            record(state, "stateMachine.rules." + stateName)
            if (state.definition !== undefined) {
                record(state.definition, "stateMachine.rules." + stateName + ".definition")
                for (const key of Object.keys(state.definition)) {
                    if (!["id", "priority"].includes(key)) {
                        fail("stateMachine.rules." + stateName + ".definition", "unsupported property: " + key)
                    }
                }
                for (const key of ["id", "priority"]) {
                    if (state.definition[key] !== undefined && !Number.isSafeInteger(state.definition[key])) {
                        fail("stateMachine.rules." + stateName + ".definition", key + " must be a safe integer")
                    }
                }
            }
            for (const [name, rule] of Object.entries(state.actions ?? {})) {
                actions.add(name)
                if (rule.action === undefined && rule.guard === undefined) {
                    fail("stateMachine.rules." + stateName + ".actions." + name, "named action or guard required")
                }
                for (const key of ["action", "guard"]) {
                    if (rule[key] !== undefined && (typeof rule[key] !== "string" || !rule[key].trim())) {
                        fail("stateMachine.rules." + stateName + ".actions." + name, key + " must be a named reference")
                    }
                }
                if (rule.target !== undefined && (typeof rule.target !== "string" || !Object.hasOwn(machine.rules, rule.target))) {
                    fail("stateMachine.rules." + stateName + ".actions." + name, "unknown target state")
                }
                if (rule.interState !== undefined &&
                    rule.interState !== null &&
                    (typeof rule.interState !== "string" || !Object.hasOwn(machine.rules, rule.interState))) {
                    fail("stateMachine.rules." + stateName + ".actions." + name, "unknown intermediate state")
                }
                if ((rule.target !== undefined || rule.interState !== undefined) && rule.target === undefined) {
                    fail("stateMachine.rules." + stateName + ".actions." + name, "transition requires target")
                }
            }
        }
        if (machine?.initialAction !== undefined) {
            if (typeof machine.initialAction !== "string" || !machine.initialAction.trim()) {
                fail("stateMachine", "initialAction must be a named action")
            }
            if (!Object.hasOwn(machine.rules[machine.defaultState].actions ?? {}, machine.initialAction)) {
                fail("stateMachine", "initialAction is not defined in the default state")
            }
        }
        for (const [name, declaration] of Object.entries(layer.exposure)) {
            const intent = declaration.intent ?? name
            if (!Object.hasOwn(layer.intentContract.inbound, intent) &&
                !Object.hasOwn(layer.intentContract.outbound, intent) &&
                !Object.hasOwn(layer.serviceContract, name) &&
                !actions.has(name)) {
                fail("exposure." + name, "unknown behavioral capability")
            }
            if (declaration.agentic && declaration.intent && !Object.hasOwn(layer.intentContract.inbound, declaration.intent)) {
                fail("exposure." + name, "agentic intent is not inbound")
            }
        }
        for (const [intent, mappings] of Object.entries(layer.intentMapping.inbound)) {
            if (!Object.hasOwn(layer.intentContract.inbound, intent)) fail("intentMapping.inbound", "unknown inbound intent: " + intent)
            for (const mapping of mappings) {
                if (typeof mapping.action !== "string" || !mapping.action.trim()) fail("intentMapping.inbound." + intent, "action must be a named reference")
                if (!actions.has(mapping.action)) fail("intentMapping.inbound." + intent, "unknown mapped action: " + mapping.action)
                if (mapping.instances !== undefined && !Array.isArray(mapping.instances)) fail("intentMapping.inbound." + intent, "instances must be an array")
                if (mapping.classes !== undefined && !Array.isArray(mapping.classes)) fail("intentMapping.inbound." + intent, "classes must be an array")
                if (mapping.instances !== undefined && mapping.classes !== undefined) fail("intentMapping.inbound." + intent, "ambiguous selectors")
                for (const instance of mapping.instances ?? []) {
                    if (typeof instance !== "string" || !instance.trim()) fail("intentMapping.inbound." + intent, "invalid instance selector")
                }
                for (const selector of mapping.classes ?? []) {
                    if (!selector || typeof selector !== "object" || Array.isArray(selector) ||
                        typeof selector.domain !== "string" || !selector.domain.trim() ||
                        typeof selector.className !== "string" || !selector.className.trim()) {
                        fail("intentMapping.inbound." + intent, "invalid class selector")
                    }
                    for (const key of Object.keys(selector)) {
                        if (!["domain", "className"].includes(key)) {
                            fail("intentMapping.inbound." + intent, "unsupported class selector property: " + key)
                        }
                    }
                }
            }
        }
        for (const [direction, contract] of Object.entries(layer.dataContract)) {
            for (const [category, entries] of Object.entries(contract)) {
                for (const [name, entry] of Object.entries(entries)) valueDeclaration(entry, `dataContract.${direction}.${category}.${name}`)
            }
        }
        for (const [direction, entries] of Object.entries(layer.intentContract)) {
            for (const [name, endpoint] of Object.entries(entries)) {
                record(endpoint, `intentContract.${direction}.${name}`)
                for (const key of Object.keys(endpoint)) {
                    if (!["semantics", "agent", "parameters", "result", "action"].includes(key)) {
                        fail(`intentContract.${direction}.${name}`, "unsupported property: " + key)
                    }
                }
                if (endpoint.parameters !== undefined) {
                    record(endpoint.parameters, `intentContract.${direction}.${name}.parameters`)
                    for (const [parameter, entry] of Object.entries(endpoint.parameters)) {
                        valueDeclaration(entry, `intentContract.${direction}.${name}.parameters.${parameter}`)
                    }
                }
                if (endpoint.result !== undefined) valueDeclaration(endpoint.result, `intentContract.${direction}.${name}.result`)
                if (endpoint.agent !== undefined) {
                    record(endpoint.agent, `intentContract.${direction}.${name}.agent`)
                    for (const key of Object.keys(endpoint.agent)) {
                        if (!["exposed", "query"].includes(key)) {
                            fail(`intentContract.${direction}.${name}.agent`, "unsupported property: " + key)
                        }
                    }
                    if (endpoint.agent.exposed !== undefined && typeof endpoint.agent.exposed !== "boolean") {
                        fail(`intentContract.${direction}.${name}.agent`, "exposed must be boolean")
                    }
                    if (endpoint.agent.query !== undefined && typeof endpoint.agent.query !== "boolean") {
                        fail(`intentContract.${direction}.${name}.agent`, "query must be boolean")
                    }
                }
            }
        }
        for (const [name, entry] of Object.entries(layer.settingsContract)) valueDeclaration(entry, "settingsContract." + name)
        for (const [name, service] of Object.entries(layer.serviceContract)) {
            record(service, "serviceContract." + name)
            for (const key of Object.keys(service)) {
                if (!["parameters", "result", "semantics"].includes(key)) {
                    fail("serviceContract." + name, "unsupported property: " + key)
                }
            }
            for (const [parameter, entry] of Object.entries(service.parameters ?? {})) {
                valueDeclaration(entry, "serviceContract." + name + ".parameters." + parameter)
            }
            if (service.result !== undefined) valueDeclaration(service.result, "serviceContract." + name + ".result")
        }
        if (Object.hasOwn(layer.presentationContract, "modalities")) {
            const modalities = layer.presentationContract.modalities
            if (!Array.isArray(modalities) || !modalities.length ||
                modalities.some(modality => typeof modality !== "string" || !modality.trim()) ||
                new Set(modalities).size !== modalities.length) fail("presentationContract", "invalid modalities")
        }
        for (const [name, declaration] of Object.entries(layer.presentation)) {
            for (const key of ["component", "workspace", "target", "intent", "policy", "priority", "reveal"]) {
                if (!Object.hasOwn(declaration, key) && ["component", "workspace", "target", "intent"].includes(key)) {
                    fail("presentation." + name, "missing " + key)
                }
            }
        }
        for (const [name, entry] of Object.entries(layer.dataModel)) {
            record(entry, "dataModel." + name)
            if (entry.dataType !== undefined && (typeof entry.dataType !== "string" || !entry.dataType.trim())) {
                fail("dataModel." + name, "invalid dataType")
            }
            if (entry.resolve.length === 0 && entry.dataType === undefined) {
                fail("dataModel." + name, "dataType or resolution required")
            }
            for (const [index, method] of entry.resolve.entries()) {
                const section = "dataModel." + name + ".resolve[" + index + "]"
                if (!["value", "binding", "callback", "derive"].includes(method.method)) fail(section, "unknown method")
                if (typeof method.source !== "string" || !method.source.trim()) fail(section, "source must be a named reference")
                if (method.method === "derive") {
                    if (typeof method.modifier !== "string" || !method.modifier.trim()) fail(section, "derive requires modifier")
                    if (method.layer !== undefined && (typeof method.layer !== "string" || !method.layer.trim())) {
                        fail(section, "layer must be a named layer")
                    }
                } else if (method.modifier !== undefined || method.layer !== undefined) {
                    fail(section, "modifier and layer apply only to derive")
                }
            }
            const fallback = Object.hasOwn(entry, "defaultValue") ? entry.defaultValue : entry.default
            if (fallback !== undefined && entry.dataType !== undefined &&
                !ValueDeclaration.validateValue(fallback, {...entry, defaultValue: fallback})) {
                fail("dataModel." + name, "invalid defaultValue")
            }
        }
    }
}
