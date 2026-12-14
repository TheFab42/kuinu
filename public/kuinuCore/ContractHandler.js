/**
 * @kuinuComponent
 * @name ContractHandler
 * @file public/kuinuCore/ContractHandler.js
 *
 * @purpose
 * Registers and resolves declared fulfillment relationships between contract consumers and fulfillers.
 *
 * @responsibilities
 * - Register consumers and fulfillers with identity tokens
 * - Validate contract definitions and fulfillment compatibility
 * - Store instance, class and layered output contracts
 * - Resolve value, binding and callback fulfillment
 * - Protect callable fulfillment with lifecycle execution tracking
 * - Release contract records during destruction
 *
 * @interfaces
 * - Orchestrator and InteractionComponent: contract registration and lookup
 * - DataResolver: fulfillment consumption and value validation
 * - API and Messenger: shared value validation
 * - ModuleRegistry: lifecycle binding
 * - Kuinu: entity release
 *
 * @architecturalContext
 * Contracts express data and callable capabilities rather than intent subscriptions. Fulfillment providers remain responsible for their implementation. Reverse-index retention and cleanup authorization remain documented concerns.
 *
 * @internalStructure
 * - Consumer and fulfiller registries
 * - Instance and class contract maps
 * - Layered output contracts
 * - Compatibility and value validation
 * - Token-checked lookup methods
 * - Lifecycle wrappers and reverse cleanup indexes
 */

import { ValueDeclaration } from "./ValueDeclaration.js"

export class ContractHandler {
    static declaration = {
        "identity": {
            "id": "ContractHandler",
            "name": "ContractHandler",
            "type": "Infrastructure"
        },
        "semantics": {
            "purpose": "Register and resolve contract fulfillment",
            "description": "Registers consumers and fulfillers, validates compatibility, resolves values, bindings and callbacks and protects callable fulfillment with lifecycle tracking."
        },
        "properties": {},
        "relations": {
            "implements": [
                "contractFulfillment"
            ],
            "uses": [
                "instanceLifetime"
            ]
        }
    }

    
    #parent
    static #handlersByEntity = new WeakMap()
    static #executionTrackers = new WeakMap()

    static bindLifecycle(entity, beginExecution) {
        if (this.#executionTrackers.has(entity) || typeof beginExecution !== "function") throw new Error("ContractHandler | invalid lifecycle binding")
        this.#executionTrackers.set(entity, beginExecution)
    }

    #protectFulfillment(consumer, fulfiller, type, fulfillment) {
        if (!["binding", "callback"].includes(type) || typeof fulfillment !== "function") return fulfillment
        return (...args) => {
            const track = ContractHandler.#executionTrackers.get(consumer) ?? ContractHandler.#executionTrackers.get(fulfiller)
            const finish = track ? track([consumer, fulfiller]) : () => {}
            try {
                const result = fulfillment(...args)
                if (result && typeof result.then === "function") return Promise.resolve(result).finally(finish)
                finish()
                return result
            } catch (error) {
                finish()
                throw error
            }
        }
    }
    #contractConsumers = new WeakMap()
    #outputFulfillers = new WeakMap()

    #track(entity) {
        const handlers = ContractHandler.#handlersByEntity.get(entity) ?? new Set()
        handlers.add(this)
        ContractHandler.#handlersByEntity.set(entity, handlers)
    }

    static releaseEntity(entity) {
        for (const handler of this.#handlersByEntity.get(entity) ?? []) handler.#releaseEntity(entity)
        this.#handlersByEntity.delete(entity)
    }

    #releaseEntity(entity) {
        for (const consumer of this.#contractConsumers.get(entity) ?? []) {
            if (this.#entityContracts.get(consumer)?.fulfiller === entity) this.#entityContracts.delete(consumer)
        }
        for (const fulfiller of this.#outputFulfillers.get(entity) ?? []) this.#outputContracts.get(fulfiller)?.delete(entity)
        const fulfiller = this.#entityContracts.get(entity)?.fulfiller
        this.#contractConsumers.get(fulfiller)?.delete(entity)
        for (const [name, entry] of this.#classContracts) if (entry.fulfiller === entity) this.#classContracts.delete(name)
        this.#contractConsumers.delete(entity)
        this.#outputFulfillers.delete(entity)
        this.#outputContracts.delete(entity)
        this.#entityContracts.delete(entity)
        this.#consumers.delete(entity)
        this.#fulfillers.delete(entity)
    }
    #outputContracts = new WeakMap() // NADIRA — LAYER MIGRATION: fulfiller -> consumer -> layered output contract
    #fulfillers = new WeakMap() // registry fulfillers
    #consumers = new WeakMap() // registry consumers
    #entityContracts = new WeakMap()  // contracts stored by entity  
    #classContracts = new Map() // contracts stored by class name
    #debug = false

    constructor({parent}) {
        this.#parent = parent
        Object.seal(this)
    }

    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Registry
    // -------------------------------------------------------------------------------------------------------------------------------------

    registerFulfiller({requestor, entity, type, token}) { // fulfiller is set at construction
        if (!requestor || !entity || !token) throw new Error("ContractHandler | invalid registerFulfiller arguments")
        if (!entity) {
            console.error(`📄 [${requestor.id}] |registering fulfiller | provided entity is not valid!`)
            return
        }
        if (!requestor) {
            console.error(`📄 [${this.#parent.id}] | contractHandler | registering fulfiller | requestor entity is not defined`)
            return
        }
        //console.log(`📄 [${requestor.id}] | contractHandler | registering [${entity.id}] as fulfiller, type '${type}'`)
        this.#track(entity)
        this.#fulfillers.set(entity, {type, token})
    }

    registerConsumer({requestor, entity, type, token, contractDefinition, defaultLayer}) {
        if (!requestor || !entity || !token) throw new Error("ContractHandler | invalid registerConsumer arguments")
        if (this.#debug) {console.log(`📄 [${this.#parent.id}] | contractHandler | registering consumer [${entity.id}]`)}
        if (this.#debug) {console.log(`📄 [${this.#parent.id}] | contractHandler | contract definition:`, contractDefinition)}
        if (!entity) {
            console.error(`📄 [${requestor.id}] | contractHandler | registering consumer | provided entity is not valid!`)
            return
        }
        if (!requestor) {
            console.error(`📄 [${this.#parent.id}] | contractHandler | registering consumer | requestor entity is not defined`)
            return
        }
        
        if (defaultLayer === undefined && (!contractDefinition?.value || !contractDefinition?.binding || !contractDefinition?.callback)) {
            if (!contractDefinition?.value) {console.error(`📄 [${requestor.id}] | contractHandler | registering consumer | entity: [${entity.id}], contract definition - 'value' missing`)}
            if (!contractDefinition?.binding) {console.error(`📄 [${requestor.id}] | contractHandler | registering consumer | entity: [${entity.id}], contract definition - 'binding' missing`)}
            if (!contractDefinition?.callback) {console.error(`📄 [${requestor.id}] | contractHandler | registering consumer | entity: [${entity.id}], contract definition - 'callback' missing`)}
        }
        //console.log(`📄 [${requestor.id}] | contractHandler | registering [${entity.id}] as consumer, type '${type}'`)
        this.#track(entity)
        this.#consumers.set(entity, {
            type,
            token,
            defaultLayer,
            definition: contractDefinition // function -> because the entity may still be in constructor
        })
        
        //console.log(this.#consumers.get, entity)
    }

    registerOutputContract({fulfiller, consumer, contract, outputContracts, defaultLayer, token}) {
        // NADIRA — LAYER MIGRATION: output declarations must not overwrite input registrations.
        if (!fulfiller || !consumer || !token || this.#fulfillers.get(fulfiller)?.token !== token) {
            throw new Error('Output contract registration: invalid fulfiller, consumer or token')
        }
        this.#track(fulfiller)
        this.#track(consumer)
        if (!this.#outputFulfillers.has(consumer)) this.#outputFulfillers.set(consumer, new Set())
        this.#outputFulfillers.get(consumer).add(fulfiller)
        if (!this.#outputContracts.has(fulfiller)) this.#outputContracts.set(fulfiller, new WeakMap())
        this.#outputContracts.get(fulfiller).set(consumer, {
            defaultLayer,
            contracts: outputContracts ?? {[defaultLayer ?? 'default']: contract ?? {}}
        })
    }

    registerContract({  
        fulfiller,
        consumer,
        className = null,
        byClass = false,
        contract,
        outputContract,
        token
        }) {

        if (!fulfiller || !consumer || !contract || !token) {
            if (!fulfiller) {console.error(`[${this.#parent.id}] contract registration | fulfiller not defined`)}
            if (!consumer) {console.error(`[${this.#parent.id}] contract registration | consumer not defined`)}
            if (!contract) {console.error(`[${this.#parent.id}] contract registration | contract not defined`)}
            if (!token) {console.error(`[${this.#parent.id}] contract registration | token not defined`)}
            throw new Error("ContractHandler | missing mandatory registration arguments")
        }
        if (this.#debug) {console.log(`📄 [${this.#parent.id}] | contractHandler | registering contract for consumer [${consumer.id}], fulfiller [${fulfiller.id}]`)}
        if (this.#debug) {console.log(`📄 [${this.#parent.id}] | contractHandler | fulfillment:`, contract)}
        // console.log(contract)
        //if (typeof(contract) === 'function') {contract = contract()}

        // validate fulfiller
        const fulfillerEntry = this.#fulfillers.get(fulfiller)
        if (!fulfillerEntry) {
            throw new Error(`[${this.#parent.id}] contract registration - fulfiller | [${fulfiller?.id}] is not registered as fulfiller`)
        }
        if (fulfillerEntry.token !== token) {
            throw new Error(`[${this.#parent.id}] contract registration - fulfiller | invalid token for fulfiller [${fulfiller?.id}]`)
        }

        // validate consumer
        const consumerEntry = this.#consumers.get(consumer)
        if (!consumerEntry) {
            throw new Error(`[${this.#parent.id}] contract registration - consumer | [${consumer?.id}] is not registered as consumer`)
        }


        const contractDefinition = consumerEntry.definition

        if (this.#debug) {console.log(`📄 [${this.#parent.id}] | contractHandler | definition:`, contractDefinition, consumerEntry)}

        this.#consumers.set(consumer, {
            type: consumerEntry.type,
            defaultLayer: consumerEntry.defaultLayer,
            token: consumerEntry.token,
            definition: contractDefinition           
        })

        // verify compatibility
        // NADIRA — LAYER MIGRATION: flat fulfillment addresses the most-derived layer; explicit layerContracts address ancestors.
        const layered = consumerEntry.defaultLayer !== undefined
        const copyFulfillment = fulfillment => ({...fulfillment, value: {...fulfillment?.value}, binding: {...fulfillment?.binding}, callback: {...fulfillment?.callback}})
        const normalized = layered ? Object.fromEntries(Object.entries({...contract.layerContracts, [consumerEntry.defaultLayer]: {value: contract.value ?? {}, binding: contract.binding ?? {}, callback: contract.callback ?? {}, ...contract.layerContracts?.[consumerEntry.defaultLayer]}}).map(([layer, fulfillment]) => [layer, copyFulfillment(fulfillment)])) : copyFulfillment(contract)
        if (layered) for (const layer of Object.keys(contractDefinition)) normalized[layer] ??= copyFulfillment({})
        const errors = layered ? Object.entries(contractDefinition).flatMap(([layer, definition]) => this.#validateContract({definition, fulfillment: normalized[layer] ?? {}}).map(error => `[${layer}] ${error}`)) : this.#validateContract({definition: contractDefinition, fulfillment: contract})

        if (errors.length > 0) {

            console.error(
                `▶️ [${this.#parent.id}] contract registration failed (consumer: ${consumer.id}, fulfiller: ${fulfiller.id}\n` +
                errors.map(error => `   - ${error}`).join('\n')
            )

            throw new Error(`ContractHandler | incompatible contract for ${consumer.id}: ${errors.join('; ')}`)
        }

        // store normalized fulfillment
        const entry = {
            fulfiller,
            contract: normalized,
            outputContract: outputContract
        }

        if (byClass) {

            if (!className) {
                console.error(
                    `▶️ [${this.#parent.id}] contract registration failed: ` +
                    `no className was provided.`
                )
                return
            }

            this.#classContracts.set(className, entry)

        } else {

            this.#contractConsumers.get(this.#entityContracts.get(consumer)?.fulfiller)?.delete(consumer)
            if (!this.#contractConsumers.has(fulfiller)) this.#contractConsumers.set(fulfiller, new Set())
            this.#contractConsumers.get(fulfiller).add(consumer)
            this.#entityContracts.set(consumer, entry)
        }


/*         console.log(
            `📄 [contract handler] register contract | successful: ` +
            `consumer [${consumer.id}] and fulfiller [${fulfiller.id}] are compatible.`,
            fulfillment
        ) */
    }

  // ---------------------------------------------------------------------------------------------------------------------------------
    //      Contract Validation
    // ---------------------------------------------------------------------------------------------------------------------------------

    #validateContract({definition, fulfillment}) {

        if (this.#debug) {console.log(`📄 [${this.#parent.id}] | contractHandler | validate contract`)}
        if (this.#debug) {console.log(`📄 [${this.#parent.id}] | contractHandler | definition:`, definition)}
        if (this.#debug) {console.log(`📄 [${this.#parent.id}] | contractHandler | fulfillment:`, fulfillment)}

        //if (typeof(definition) === 'function') {definition = definition()}
        //console.log(definition)
        //console.warn(fulfillment)
        fulfillment.value ??= {}
        fulfillment.binding ??= {}
        fulfillment.callback ??= {}
        
        const errors = []
        for (const type of ['value', 'binding', 'callback']) {
            const expected = definition[type] ?? {}
            const provided = fulfillment[type]

            // missing properties
            for (const name of Object.keys(expected)) {
                if (!Object.hasOwn(provided, name)) {
                    const rule = expected[name]
                    if (type === "value" && rule.optional === true) {
                        try {
                            const resolved = ValueDeclaration.resolveInput({provided, name, definition: rule})
                            if (resolved.present) Object.defineProperty(provided, name, {value: resolved.value, enumerable: true, writable: true, configurable: true})
                        } catch (error) { errors.push(error.message) }
                    } else {
                        errors.push(`missing ${type} fulfillment [${name}]`)
                    }
                    continue
                }
            }

            // unknown properties + datatype checking
            for (const [name, value] of Object.entries(provided)) {
                const rule = expected[name]
                if (!rule) {
                    errors.push(`unknown ${type} fulfillment [${name}]`)
                    continue
                }

/*                 if (
                    type === 'binding' && typeof value === 'function'
                ) {
                    if (rule.dataType === 'function' || rule.dataType !== 'function'
                    ) {
                        continue
                    }
                } */
               if (type === 'binding' && typeof(value) != 'function') {
                    errors.push(
                        `${type} fulfillment [${name}] does not match: Should be a function (binding). ${value}`
                    )
               }

                if (type === 'callback' && typeof(value) != 'function') {
                        errors.push(
                            `${type} fulfillment [${name}] does not match: Should be a function (callback). ${value}`
                        )
                }


                if (type === 'value' && (value === undefined || !ContractHandler.validateValue(value, rule))) {

                    errors.push(
                        `${type} fulfillment [${name}] does not match ` +
                        `dataType [${rule.dataType}]` +
                        `${rule.format ? ' / required format' : ''}`
                    )
                }
            }
        }


        return errors
    }


    // ---------------------------------------------------------------------------------------------------------------------------------
    //      Value Validation
    // ---------------------------------------------------------------------------------------------------------------------------------

    static validateValue(value, definition) {
        return ValueDeclaration.validateValue(value, definition)
    }

    registerContractOLD({fulfiller, consumer, className = null, byClass = false, contract, token}) {

        //console.warn(fulfiller.id, contract)
        // fulfiller: register a confract fulfillment.
        // the function verfies the contract fulfillment against the consumer's contract definition, and stores it.
        const fulfillerExists = this.#fulfillers.get(fulfiller)
        const tokenIsValid = this.#fulfillers.get(fulfiller)?.token === token
        if (!fulfillerExists || !tokenIsValid || !consumer) {
            if (!fulfillerExists) {console.error(`📋 [${this.#parent.id}] registering contract for entity [${fulfiller.id}], but the fulfiller is not registered.`)}
            if (!tokenIsValid) {console.error(`📋 [${this.#parent.id}] registering contract for entity [${fulfiller.id}], but the token is invalid.`)}
            if (!consumer) {console.error(`📋 [${this.#parent.id}] registering contract for entity [${fulfiller.id}], but the consumer does not exist.`)}
            return
        }
        const flattenedFulfillment = contract
        const expectedvalue = this.#consumers.get(consumer)?.contractDefinition?.()?.value || {}
        const expectedbinding = this.#consumers.get(consumer)?.contractDefinition?.()?.binding || {}
        const expectedcallback = this.#consumers.get(consumer)?.contractDefinition?.()?.callback || {}
        const providedvalue = flattenedFulfillment?.value || {}
        const providedbinding = flattenedFulfillment?.binding || {}
        const providedcallback = flattenedFulfillment?.providedcallback || {}

        const missingvalue = Object.keys(expectedvalue).filter(key => !(key in providedvalue))
        const missingbinding = Object.keys(expectedbinding).filter(key => !(key in providedbinding))
        const missingcallback = Object.keys(expectedcallback).filter(key => !(key in providedcallback))

        if (missingvalue.length > 0 || missingbinding.length > 0) {
            const missingParts = []
            if (missingvalue.length > 0) missingParts.push(`value: ${missingvalue.join(', ')}`)
            if (missingbinding.length > 0) missingParts.push(`binding: ${missingbinding.join(', ')}`)
            if (missingcallback.length > 0) missingParts.push(`binding: ${missingcallback.join(', ')}`)
            console.error(`📋 [${this.#parent.id}] contract registration failed: consumer [${consumer.id}] expects ${missingParts.join(' and ')}, but fulfiller [${fulfiller.id}] does not provide them.`)
            return
        }

        const entry = {
            contract: flattenedFulfillment,
            fulfiller: fulfiller,
        }

        if (byClass) {
            if (!className) {
                console.error(`📋 [${this.#parent.id}] registering contract for entity [${entity.id}], but no className was provided.`)
                return
            }
            this.#classContracts.set(className, entry)
        } else {
            this.#contractConsumers.get(this.#entityContracts.get(consumer)?.fulfiller)?.delete(consumer)
            if (!this.#contractConsumers.has(fulfiller)) this.#contractConsumers.set(fulfiller, new Set())
            this.#contractConsumers.get(fulfiller).add(consumer)
            this.#entityContracts.set(consumer, entry)
        }

        console.log(`📋 [contract handler] register contract | successful: consumer [${consumer.id}] and fulfiller [${fulfiller.id}] are compatible.`, contract)
    }

    callContract({consumer, type, name, token, layer}) {
        // consumer: call the contract to be fulfilled
        if (this.#debug) {console.log(`📋 [${consumer.id}] contract handler | calling name '${name}', type '${type}'`)}
        const tokenIsValid = !!token && this.#consumers.has(consumer) && this.#consumers.get(consumer)?.token === token
        const className = consumer.constructor._className
        if (!tokenIsValid) {
            throw new Error("ContractHandler | invalid consumer token")
        }
        else {

            const contract = this.#entityContracts.get(consumer)
            const defaultLayer = this.#consumers.get(consumer)?.defaultLayer
            const fulfillment = defaultLayer === undefined ? contract?.contract?.[type]?.[name] : contract?.contract?.[layer ?? defaultLayer]?.[type]?.[name]
            //console.log("check contract", this)
            if (this.#debug) {console.log(`📋 [${consumer.id}] contract handler | fulfillment:`, fulfillment)}
            if (fulfillment !== undefined) {return this.#protectFulfillment(consumer, contract.fulfiller, type, fulfillment)}
            else {
                const definition = this.#consumers.get(consumer)?.definition
                const rule = defaultLayer === undefined ? definition?.[type]?.[name] : definition?.[layer ?? defaultLayer]?.[type]?.[name]
                if (contract && type === "value" && rule?.optional === true) return undefined
                console.error(`📋 [contractHandler] calling contract | [${consumer.id}] calls contract ${type} - '${name}' from [${this.#parent.id}]. However no match was found!`)
            }
            
        }
    }

    callContract2({consumer, type, fulfiller, name, token, layer}) {
        if (!token || this.#fulfillers.get(consumer)?.token !== token) {
            throw new Error('Output contract call: invalid consumer token')
        }
        // The child is the output fulfiller; its layer is independent of the caller's layer.
        const entry = this.#outputContracts.get(fulfiller)?.get(consumer)
        const targetLayer = layer ?? entry?.defaultLayer ?? 'default'
        const fulfillment = entry?.contracts?.[targetLayer]?.[type]?.[name]
        if (fulfillment === undefined) {
            console.error(`Output contract call: no match for [${targetLayer}] ${type}.${name}`)
        }
        return this.#protectFulfillment(consumer, fulfiller, type, fulfillment)
    }
}
