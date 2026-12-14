/**
 * @kuinuComponent
 * @name DataResolver
 * @file public/kuinuCore/DataResolver.js
 *
 * @purpose
 * Resolves declared internal data attributes from contract fulfillment and derived values.
 *
 * @responsibilities
 * - Select the active data model and attribute
 * - Evaluate declared resolution methods in order
 * - Resolve bindings, values, callbacks and recursive derivations
 * - Detect circular derivation paths
 * - Validate resolved values and declared defaults
 * - Resolve output fulfillment according to its type
 *
 * @interfaces
 * - InteractionComponent and Orchestrator: data models and layer selection
 * - ContractHandler: value validation and caller-supplied fulfillment lookup
 * - Declared modifiers and model resolver: derived values and cross-layer resolution
 *
 * @architecturalContext
 * Does not fetch external services or own application data. First non-undefined resolution wins, otherwise the declared default is returned. Callback resolution returns a callable lookup wrapper rather than eagerly executing the callback.
 *
 * @internalStructure
 * - Default model and parent identity
 * - Input resolution loop
 * - Recursive derivation path tracking
 * - Output fulfillment resolution
 * - Type verification through ContractHandler
 */

import { ContractHandler } from "./ContractHandler.js"

export class DataResolver {
    static declaration = {
        "identity": {
            "id": "DataResolver",
            "name": "DataResolver",
            "type": "Infrastructure"
        },
        "semantics": {
            "purpose": "Resolve declared internal data",
            "description": "Evaluates declared sources in order, detects circular derivations, validates resolved values and uses declared defaults when no source resolves. Does not fetch external services."
        },
        "properties": {},
        "relations": {
            "implements": [
                "dataResolution"
            ],
            "uses": [
                "ContractHandler"
            ]
        }
    }


    #model
    #parent

    #debug = false

    constructor({ parent, model}) {
        this.#parent = parent
        this.#model = model
    }

    async resolveOutputContract({
        attribute, 
        type,
        contractFulfillment, 
    }) {

        let value

        if (this.#debug) {console.log(`🧭 [${this.#parent.id}] data resolver | resolving output contract for attribute '${attribute}', type '${type}'`)}
        const fuilfiledContract = await contractFulfillment({attribute: attribute, type: type})

        if (type === 'binding') {
            value = fuilfiledContract()
        }

        if (type === 'value') {
            value = fuilfiledContract
        }
        
        if (type === 'callback') {
            value = fuilfiledContract
        }        

        return value
    }

    async resolveInputContract({attribute, contractFulfillment, model, interactionComponent, layer, resolveModel, resolutionPath = []}) {
        //console.log("Resolve:", attribute, interactionComponent, model)
        // NADIRA — LAYER MIGRATION: the caller selects the model; the constructor model remains the default for existing callers.
        const activeModel = model ?? this.#model
        if (resolutionPath.some(entry => entry.model === activeModel && entry.attribute === attribute)) {
            throw new Error(`DataResolver | circular derivation: ${attribute}`)
        }
        const nextPath = [...resolutionPath, {model: activeModel, attribute}]
        const entry = activeModel?.[attribute]
        if (!entry) {
            throw new Error(`[${this.#parent.id}] data resolver | Attribute '${attribute}' is not in data model`)
        }
        if (this.#debug) {console.log(`🧭 [${this.#parent.id}] data resolver | resolve: '${attribute}'`)}

        for (const method of entry.resolve ?? []) {

            let value
            // console.log(`[${this.#parent.id}] data resolver | method:`, method)
            switch (method.method) {
                case "binding":
                    const binding = await contractFulfillment({
                        type: method.method,
                        name: method.source,
                        layer: layer
                    })
                    if (typeof binding !== 'function') throw new Error(`DataResolver | missing or invalid binding: ${method.source}`)
                    value = await binding()
                    break

                case "derive":
                    const baseValue = await this.resolveInputContract({
                        attribute: method.source, 
                        contractFulfillment: contractFulfillment,
                        // NADIRA — LAYER MIGRATION: derive within the declaring layer unless explicitly targeting another layer.
                        model: method.layer === undefined ? activeModel : resolveModel(method.layer),
                        layer: method.layer ?? layer,
                        resolveModel: resolveModel,
                        resolutionPath: nextPath,
                        interactionComponent: interactionComponent
                    })
                    //console.log(method)
                    value = await method.modifier(baseValue)
                    break

                case "value":
                    value = await contractFulfillment({
                        type: method.method,
                        name: method.source,
                        layer: layer
                    })
                    break

                case "callback":
                    //console.warn(contractFulfillment())
                    value = async ()=> await contractFulfillment({
                        type: method.method,
                        name: method.source,
                        layer: layer
                    })
                    //console.error(value)
                    break
                default:
                    throw new Error(`DataResolver | unknown resolution method: ${method.method}`)
            }

            if (this.#debug) {
                const debugValue = (typeof(value) === 'function') ? '<function>' : value
                console.log(`[${this.#parent.id}] data resolver | resolving '${attribute}'. result:`, value)
            }
            if (value !== undefined) {
                //console.log(value)
                this.#verifyType(attribute, value, entry)
                return value
            }
        }

        const fallback = Object.hasOwn(entry, "defaultValue") ? entry.defaultValue : entry.default
        if (fallback !== undefined) this.#verifyType(attribute, fallback, entry)
        return fallback
    }

    #verifyType(attribute, value, definition) {
        const rule = {...definition, defaultValue: Object.hasOwn(definition, "defaultValue") ? definition.defaultValue : definition.default}
        if (!ContractHandler.validateValue(value, rule)) {
            throw new TypeError(`DataResolver | ${attribute}: incompatible value for '${definition.dataType}'`)
        }
    }
}
