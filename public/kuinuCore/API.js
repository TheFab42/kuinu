/**
 * @kuinuComponent
 * @name API
 * @file public/kuinuCore/API.js
 *
 * @purpose
 * Frontend service adapter connecting declared application services to external HTTP endpoints.
 *
 * @responsibilities
 * - Validate service definitions against class contracts
 * - Validate request arguments and successful results
 * - Construct and execute HTTP requests
 * - Parse and transform configured responses
 * - Execute declared outbound intent rules while preserving HTTP failure semantics
 *
 * @interfaces
 * - Orchestrator: service invocation
 * - Gate and Kuinu: runtime connection
 * - Messenger: outbound intent actions
 * - ContractHandler: value validation
 * - External HTTP endpoint: request and response
 *
 * @architecturalContext
 * Owns technical service access rather than business workflow or UI. HTTP failure and intent outcomes are distinct. Legacy getData and registerService capabilities are incomplete.
 *
 * @internalStructure
 * - Single-layer declaration and definition validation
 * - Gate and Messenger initialization
 * - Service lookup and value validation
 * - Fetch pipeline
 * - Response rule evaluation and transformation
 */

import { Gate } from "./Gate.js"
import { ContractHandler } from "./ContractHandler.js"
import { LayerDeclaration } from "./LayerDeclaration.js"

export class API {
    static declaration = {
        "identity": {
            "id": "API",
            "name": "API",
            "type": "Infrastructure"
        },
        "semantics": {
            "description": "Base class for external HTTP service fulfillment, parameter and result handling, and outbound intents."
        },
        "properties": {},
        "relations": {
            "implements": [
                "apiRole"
            ]
        }
    }


    get id() {
        return this.#id
    }
    // ------------------------------------------------------------------------------------------------------------------------------------
    //         Protected API
    // -------------------------------------------------------------------------------------------------------------------------------------
    
    #registerService({}) {
        // see if needed -> the idea would be an at runtime registration of a new service
    }

    static type = "API"
    static baseType = "API"

    #defined
    #definition 

    defineAPI(definition) {

        if (this.#defined) throw new Error("API | duplicate instance definition")
        const declaration = this.#classDeclaration()
        if (declaration) {
            if (definition.layer !== declaration.layer) throw new Error("API | instance layer does not match declaration")
            for (const property of ["semantics", "serviceContract", "intentContract", "outboundContract"]) {
                if (Object.hasOwn(definition, property)) throw new Error("API | class-level property in instance definition: " + property)
            }
            definition = LayerDeclaration.fulfill(declaration, definition, {
                component: this.id, layer: declaration.layer, entityType: "API"
            })
        }
        this.#defined = true;

        // retain child's capabilities privately
       this.#definition = Object.freeze({...definition});   

        return Object.freeze({
            fetch: async (args) => {
                return await this.#fetch(args)
            },
            getData: async (args) => {
                //return await this.#dataHandler(args)
            },
            registerService: ()=>{
                return this.#registerService(args)
            }

        });
    }

    #apis = {}
    #id
    #parentOrchestrator
    #parentWorkspace
    #kuinu
    #orchestrator
    #triggerIntent
    #messenger
    #messengerToken = {}
    #messengerRegistered = false
    #executeActions
    #gate
    #gateToken = {}

    #classDeclaration() {
        const declarations = Object.values(this.constructor.kuinuDeclarations ?? {})
        if (declarations.length !== 1) throw new Error("API | exactly one class declaration layer required")
        return declarations[0]
    }

    #validateServices(declaration) {
        const services = this.#definition.services()
        const contracts = declaration.serviceContract ?? {}
        for (const name of Object.keys(contracts)) {
            if (!Object.hasOwn(services, name)) throw new Error("API | missing service implementation: " + name)
        }
        for (const [name, service] of Object.entries(services)) {
            if (!Object.hasOwn(contracts, name)) throw new Error("API | undeclared service: " + name)
            if (typeof service !== "function") throw new Error("API | invalid service fulfillment: " + name)
        }
    }

    #validateActions(actions, declaration) {
        for (const action of actions) {
            if (!Object.hasOwn(declaration.intentContract?.outbound ?? {}, action.action)) {
                throw new Error("API | undeclared outbound intent: " + action.action)
            }
        }
    }

    constructor({id, parentOrchestrator, parentWorkspace, kuinu, orchestrator, triggerIntent, messenger}) {
        this.#kuinu = kuinu
        this.#parentOrchestrator = parentOrchestrator
        this.#parentWorkspace = parentWorkspace
        this.#id = id
        this.#orchestrator = orchestrator
        this.#triggerIntent = triggerIntent
        this.#messenger = messenger
        this.#executeActions = sequence => this.#messenger.executeActions({sender: this, token: this.#messengerToken, sequence})
        this.#gate = new Gate({
            accessToken: this.#gateToken,
            parent: this,
            parentClass: "API",
            expose: {
                'connectAPI2Orchestrator': {
                    testConnection: ()=>{
                        console.warn(`[${this.id}] API | connection to Kuinu successful`)
                    },                                        
                },    // connectAPI2Owner 
                'connectAPI2Owner': {
                    callApi: async (args)=>{
                        return await this.#fetch({
                            service: args.service,
                            inputArgs: args.inputArgs
                        })
                    }                                             
                }    // connectAPI2Owner                         
            },
            accept: {
                'connectOrchestrator2API': {localId: 'accessOrchestrator', level: 'instance'},
            }
            
        })   
        // connect the orchestrator that instantiated the API
        this.#gate.expose({entity: parentOrchestrator, service: 'connectAPI2Owner', accessToken: this.#gateToken}) 
        // connect the orchestrator that is referred in the API to be triggered in case of an error
        if (orchestrator) this.#gate.expose({entity: orchestrator, service: 'connectAPI2Orchestrator', accessToken: this.#gateToken}) 
        
    }

    // Register after subclass construction and before the first service call.
    initializeMessenger() {
        if (this.#messengerRegistered) return
        const declaration = this.#classDeclaration()
        this.#validateServices(declaration)
        this.#messenger.register({entity: this, owner: this.#parentOrchestrator, token: this.#messengerToken, intentContracts: {[declaration.layer]: {outbound: declaration.intentContract?.outbound ?? {}, inbound: {}}}, defaultLayer: declaration.layer})
        this.#messengerRegistered = true
    }

    #validateServiceValue(value, declaration) {
        const definition = typeof declaration === "string" ? {dataType: declaration} :
            {...declaration, dataType: declaration?.dataType ?? declaration?.type}
        if (value === undefined && definition.optional === true) return true
        if (definition.dataType === "integer") {
            return Number.isInteger(value) && ContractHandler.validateValue(value, {...definition, dataType: "number"})
        }
        return ContractHandler.validateValue(value, definition)
    }

    #validateServiceResult(service, result) {
        const declaration = this.#classDeclaration().serviceContract[service].result
        if (declaration !== undefined && !this.#validateServiceValue(result, declaration)) {
            throw new Error("API | invalid service result: " + service)
        }
        return result
    }

    async #fetch({service, inputArgs = {}}) {
        const fulfillment = this.#definition.services()[service]
        if (typeof fulfillment !== "function") throw new Error("API | unknown service: " + service)
        if (!inputArgs || typeof inputArgs !== "object" || Array.isArray(inputArgs)) {
            throw new Error("API | inputArgs must be an object")
        }
        const contract = this.#classDeclaration().serviceContract[service].parameters ?? {}
        for (const key of Object.keys(inputArgs)) {
            if (!Object.hasOwn(contract, key)) throw new Error("API | unexpected argument: " + key)
        }
        for (const [key, declaration] of Object.entries(contract)) {
            if (!this.#validateServiceValue(Object.hasOwn(inputArgs, key) ? inputArgs[key] : undefined, declaration)) {
                throw new Error("API | invalid argument: " + key)
            }
        }
        const result = await fulfillment({
            inputArgs,
            execute: async ({definition}) => await this.#executeService({service, inputArgs, definition})
        })
        return this.#validateServiceResult(service, result)
    }

    async #executeService({service, inputArgs = {}, definition}) {
        if (!inputArgs || typeof inputArgs !== "object" || Array.isArray(inputArgs)) {
            throw new Error("API | inputArgs must be an object")
        }
        if (!definition) throw new Error("API | unknown service: " + service)
        const parameters = definition.parameters ?? {}
        const declaration = this.#classDeclaration()
        const contract = declaration.serviceContract[service].parameters ?? {}
        for (const key of Object.keys(inputArgs)) {
            if (Object.hasOwn(parameters, key) || !Object.hasOwn(contract, key)) throw new Error("API | unexpected or reserved argument: " + key)
        }
        for (const [key, declaration] of Object.entries(contract)) {
            const value = Object.hasOwn(inputArgs, key) ? inputArgs[key] : undefined
            if (!this.#validateServiceValue(value, declaration)) throw new Error("API | invalid argument: " + key)
        }
        const payload = {...inputArgs, ...parameters}
        const method = (definition.method ?? "POST").toUpperCase()
        const url = new URL(definition.url, document.baseURI)
        const options = {method, headers: {"Content-Type":"application/json", ...definition.headers}}
        if (url.origin === window.location.origin) {
            options.headers["X-Kuinu-Request"] = "1"
            options.credentials = "same-origin"
        }
        if (method === "GET" || method === "HEAD") {
            for (const [key, value] of Object.entries(payload)) url.searchParams.set(key, String(value))
        } else options.body = JSON.stringify(payload)
        const configuration = definition.response
        let response, result
        try {
            response = await fetch(url, options)
            if (!configuration) {
                if (!response.ok) throw new Error("HTTP " + response.status)
                return this.#validateServiceResult(service, response)
            }
            switch (configuration.format ?? "json") {
                case "json": result = await response.json(); break
                case "text": result = await response.text(); break
                case "raw": result = response; break
                default: throw new Error("API | unknown response format")
            }
        } catch (error) {
            try {
                await this.#applyRules(configuration?.errors, error, {error, response, service, inputArgs})
            } catch (ruleError) {
                console.error("API | error rule execution failed", ruleError)
            }
            throw error
        }
        const context = {response, service, inputArgs}
        await this.#applyRules(configuration.rules, result, context)
        if (!response.ok) {
            const error = new Error("HTTP " + response.status)
            error.status = response.status
            error.body = result
            throw error
        }
        const transformed = configuration.transform ? await configuration.transform(result, context) : result
        return this.#validateServiceResult(service, transformed)
    }

    async #applyRules(rules = [], result, context) {
        for (const rule of rules) {
            if (await rule.when(result, context)) {
                const sequence = typeof rule.actions === "function" ? await rule.actions(result, context) : rule.actions
                const declaration = this.#classDeclaration()
                if (declaration) {
                    const actions = Array.isArray(sequence) ? sequence : sequence?.actions
                    if (!Array.isArray(actions)) throw new Error("API | invalid action sequence")
                    this.#validateActions(actions, declaration)
                }
                if (!this.#executeActions) throw new Error("API | action execution unavailable")
                await this.#executeActions(Array.isArray(sequence) ? {actions: sequence, execution: rule.execution} : sequence)
                return true
            }
        }
        return false
    }
}
