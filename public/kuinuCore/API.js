// -------------------------------------------------------------------------------------------------------------------------------------
//         KUINU v5 | Micro-Frontends (InteractionComponents)
// -------------------------------------------------------------------------------------------------------------------------------------
//
// APIs:
// - source / fetch data (async)
// - can be used in Workspaces and orchestrators
// - provide data for InteractionComponents
// - can take care of mapping / conversions etc.

import { Gate } from "./Gate.js"

export class API {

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

    #service(id) {
        return this.#definition.serviceDefinition()[id]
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
    #registerMessenger() {
        if (this.#messengerRegistered) return
        const outbound = {...(this.#definition.outboundContract?.() ?? {})}
        for (const service of Object.values(this.#definition.serviceDefinition())) {
            for (const rule of [...(service.response?.rules ?? []), ...(service.response?.errors ?? [])]) {
                const actions = Array.isArray(rule.actions) ? rule.actions : rule.actions?.actions
                if (Array.isArray(actions)) {
                    for (const action of actions) outbound[action.action] ??= {}
                }
            }
        }
        this.#messenger.register({entity: this, owner: this.#parentOrchestrator, token: this.#messengerToken, intentContract: {outbound, inbound: {}}})
        this.#messengerRegistered = true
    }

    async #fetch({service, inputArgs = {}}) {
        this.#registerMessenger()
        const definition = this.#service(service)
        if (!definition) throw new Error("API | unknown service: " + service)
        const parameters = definition.parameters ?? {}
        const contract = definition.inputArgs ?? {}
        for (const key of Object.keys(inputArgs)) {
            if (Object.hasOwn(parameters, key) || !Object.hasOwn(contract, key)) throw new Error("API | unexpected or reserved argument: " + key)
        }
        for (const [key, declaration] of Object.entries(contract)) {
            const type = typeof declaration === "string" ? declaration : declaration.type
            const value = inputArgs[key]
            if (value === undefined && declaration?.optional === true) continue
            const valid = type === "array" ? Array.isArray(value) : type === "integer" ? Number.isInteger(value) : type === "object" ? value !== null && typeof value === "object" && !Array.isArray(value) : typeof value === type
            if (!valid) throw new Error("API | invalid argument: " + key)
        }
        const payload = {...inputArgs, ...parameters}
        const method = (definition.method ?? "POST").toUpperCase()
        const url = new URL(definition.url, document.baseURI)
        const options = {method, headers: {"Content-Type":"application/json", ...definition.headers}}
        if (method === "GET" || method === "HEAD") {
            for (const [key, value] of Object.entries(payload)) url.searchParams.set(key, String(value))
        } else options.body = JSON.stringify(payload)
        const configuration = definition.response
        let response, result
        try {
            response = await fetch(url, options)
            if (!configuration) {
                if (!response.ok) throw new Error("HTTP " + response.status)
                return response
            }
            switch (configuration.format ?? "json") {
                case "json": result = await response.json(); break
                case "text": result = await response.text(); break
                case "raw": result = response; break
                default: throw new Error("API | unknown response format")
            }
        } catch (error) {
            await this.#applyRules(configuration?.errors, error, {error, response, service, inputArgs})
            throw error
        }
        const context = {response, service, inputArgs}
        const matched = await this.#applyRules(configuration.rules, result, context)
        if (!response.ok && !matched) throw new Error("HTTP " + response.status)
        return configuration.transform ? await configuration.transform(result, context) : result
    }

    async #applyRules(rules = [], result, context) {
        for (const rule of rules) {
            if (await rule.when(result, context)) {
                const sequence = typeof rule.actions === "function" ? await rule.actions(result, context) : rule.actions
                if (!this.#executeActions) throw new Error("API | action execution unavailable")
                await this.#executeActions(Array.isArray(sequence) ? {actions: sequence, execution: rule.execution} : sequence)
                return true
            }
        }
        return false
    }
}
