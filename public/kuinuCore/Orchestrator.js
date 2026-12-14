import { LayerDeclaration } from "./LayerDeclaration.js"
/**
 * @kuinuComponent
 * @name Orchestrator
 * @file public/kuinuCore/Orchestrator.js
 *
 * @purpose
 * Headless workflow controller coordinating application behavior, data flow and owned components.
 *
 * @responsibilities
 * - Define and validate layer-specific workflow declarations
 * - Execute behavioral state machines and map inbound intents to actions
 * - Instantiate owned Orchestrators, ICs, APIs and Workspaces
 * - Coordinate API calls, contract fulfillment and presentation requests
 * - Notify Workspaces of priority changes
 *
 * @interfaces
 * - Kuinu via Gate: instance creation, registry lookup and destruction
 * - Messenger: authorized intent dispatch and reception
 * - StateMachine: behavioral execution
 * - ContractHandler and DataResolver: contract fulfillment and data resolution
 * - Workspace: presentation claims and priority refresh
 * - API: service execution
 * - RuntimeConstraints: settings and enum validation
 *
 * @architecturalContext
 * Owns business workflow rather than DOM rendering. Workspace decides presentation admission; ICs own interaction behavior. Ownership and presentation remain distinct.
 *
 * @internalStructure
 * - Layer definitions and protected capabilities
 * - Instance and layer state machines
 * - Messenger and contract initialization
 * - Factory and lookup helpers
 * - API data access and legacy cache
 * - Presentation claim construction and priority notification
 */

import { StateMachine } from "./StateMachine.js";
import { Gate } from "./Gate.js";
import { DataResolver } from "./DataResolver.js"
import { readSetting, resolveEnum, validateEnum } from "./RuntimeConstraints.js" 
import { ContractHandler } from "./ContractHandler.js";


export class Orchestrator {
    static declaration = {
        "identity": {
            "id": "Orchestrator",
            "name": "Orchestrator",
            "type": "Infrastructure"
        },
        "semantics": {
            "description": "Base class for headless workflow coordination, owned component creation and declared service, contract and presentation requests."
        },
        "properties": {},
        "relations": {
            "implements": [
                "orchestratorRole"
            ]
        }
    }


    static type = "Orchestrator";
    static baseType = "Orchestrator";

    // ------------------------------------------------------------------------------------------------------------------------------------
    //          Public API
    // -------------------------------------------------------------------------------------------------------------------------------------

    get id() {return this.#id}
    get state() {return this.#statemachine.current}

    // ------------------------------------------------------------------------------------------------------------------------------------
    //         Protected API
    // -------------------------------------------------------------------------------------------------------------------------------------
    
    async accept(connector) {
        this.#gate.accept({accessToken: this.#gateToken, connection: connector})
    }      

    defineOrchestrator(definition) {
        // NADIRA — LAYER MIGRATION: preserve each complete Orchestrator definition.
        // Determine the declaring layer once; do not merge inherited definitions.
        const layer = definition?.layer
        if (typeof layer !== 'string' || layer.trim().length === 0) {
            throw new Error(`[${this.id}] layer must be a non-empty string`)
        }
        if (this.#layers.has(layer)) {
            throw new Error(`[${this.id}] duplicate Orchestrator layer '${layer}'`)
        }
        if (!this.#classDeclaration(layer)) throw new Error(`[${this.id}] missing class declaration for layer '${layer}'`)
        {
            for (const property of ["semantics", "inputContract", "outputContract", "dataContract", "intentContract", "settingsContract"]) {
                if (Object.hasOwn(definition, property)) throw new Error(`[${this.id}] '${property}' belongs to class declaration '${layer}'`)
            }
        }
        definition = LayerDeclaration.fulfill(this.#classDeclaration(layer), definition, {
            component: this.id, layer, entityType: "Orchestrator"
        })
        this.#layers.set(layer, Object.freeze({...definition}))
        this.#defaultLayer = layer

        // NADIRA — LAYER MIGRATION (temporary compatibility bridge): initialization
        // still reads #definition until its consumers are migrated together.
        // This commit only introduces storage, NOT independent layer execution.
        this.#defined = true
        this.#definition = this.#layers.get(layer)
        return Object.freeze({
            // NADIRA — LAYER MIGRATION: each protected API retains its declaring layer.
        setting: name => {
            const workspace = this.#workspace
            return readSetting(workspace?.settings ?? {}, this.#classDeclaration(layer).settingsContract, name)
        },
        updateWorkspaceSettings: async ({targetWorkspace = this.#workspace, settings}) => {
            if (typeof targetWorkspace === "string") targetWorkspace = this.#registryGetByType({id: targetWorkspace, type: "workspace"})
            if (!targetWorkspace) throw new Error(`[${this.id}] unknown settings workspace`)
            return await this.#gate.invoke({
                entity: targetWorkspace,
                service: "accessWorkspace",
                functionname: "updateSettings",
                args: {settings}
            })
        },
        removeWorkspaceSettings: async ({targetWorkspace = this.#workspace, names}) => {
            if (typeof targetWorkspace === "string") targetWorkspace = this.#registryGetByType({id: targetWorkspace, type: "workspace"})
            if (!targetWorkspace) throw new Error(`[${this.id}] unknown settings workspace`)
            return await this.#gate.invoke({
                entity: targetWorkspace,
                service: "accessWorkspace",
                functionname: "removeSettings",
                args: {names}
            })
        },
        enumOptions: async ({direction = "input", type = "value", name, context = {}}) => {
            const rule = this.#classDeclaration(layer).dataContract?.[direction]?.[type]?.[name]
            return await resolveEnum(rule, this.#layerDefinition(layer).enumResolvers, context)
        },
        validateEnum: async ({direction = "input", type = "value", name, value, context = {}}) => {
            const rule = this.#classDeclaration(layer).dataContract?.[direction]?.[type]?.[name]
            return await validateEnum(rule, this.#layerDefinition(layer).enumResolvers, value, context)
        },
            data: async(args, targetLayer = layer) => {
                return await this.#dataResolver.resolveInputContract({
                    attribute: args,
                    layer: targetLayer,
                    resolveModel: requestedLayer => this.#dataModel(requestedLayer), 
                    contractFulfillment: async (args)=>{
                        const fulfilment = await this.#callContract({
                            inputOutput: 'input',
                            type: args.type,
                            name: args.name,
                            layer: args.layer ?? targetLayer
                        })
                        return fulfilment
                    },
                    model: this.#dataModel(targetLayer)  
                })
            },   
            callContract: async(args) => {
                if (this.#debug) {console.warn(`✴️ [${this.id}] | InteractionComponent | data request for attribute '${args}'`)}
                {
                    return await this.#dataResolver.resolveOutputContract({
                        attribute: args.name, 
                        type: args.type,
                        contractFulfillment: async ({attribute, type})=>{
                            const fulfilmnent = await this.#callContract({
                                inputOutput: 'output',
                                type: type,
                                name: attribute,
                                fulfiller: args.fulfiller,
                                layer: args.layer
                            })
                            return fulfilmnent
                        },
                        model: this.#outputContract(args.layer ?? layer)  
                    })
                }
                
            },                     
            callApi: async (args)=> {return await this.#callApi(args)},
            executeActions: sequence => this.#messenger.executeActions({sender: this, token: this.#messengerToken, sequence, sourceLayer: layer}),
            destroyOwnedInstance: entity => this.#gate.invoke({entity: this.#kuinu, service: "accessKuinu", functionname: "requestDestruction", args: {entity}}),
            destructionStatus: entity => this.#gate.invoke({entity: this.#kuinu, service: "accessKuinu", functionname: "destructionStatus", args: {entity}}),
            instantiate: async (args) => this.#instantiateDeclared({...args, layer}),
            instantiateOrchestrator: async (args)=> {return await this.#instantiateOrchestrator(args)},
            instantiateAPI: async (args)=> {return await this.#instantiateAPI(args)},
            instantiateInteractionComponent: async (args)=> {return await this.#instantiateInteractionComponent(args)},
            instantiateWorkspace: async (args)=> {return await this.#instantiateWorkspace(args)},
            requestPresentation: async (args)=> {return await this.#requestPresentation({...args, layer})},
            // NADIRA — LAYER MIGRATION: retain the declaring layer on outbound intents.
            sendIntent: async (args)=> {return await this.#sendIntent({...args, sourceLayer: args.sourceLayer ?? layer})},
            intent2Owner: async ({type, intent, async, targetLayer}) => await this.#sendIntent({
                recipient: this.#owner,
                intentType: type,
                intent,
                sourceLayer: layer,
                targetLayer,
                async
            }),
            subscribe: async ({target, intents, mutual = false, reverseIntents, direction, sender, recipient, name, declaration}) => {
                if (name !== undefined || declaration !== undefined) {
                    if (typeof name !== "string" || declaration === undefined) throw new Error("Invalid declarative subscription")
                    return await this.#messenger.subscribeDeclaration({subscriber: this, token: this.#messengerToken, name, declaration})
                }
                if (sender !== undefined || recipient !== undefined) {
                    const isClass = endpoint => endpoint && Object.hasOwn(endpoint, "className") && Object.hasOwn(endpoint, "domain")
                    if (isClass(sender) || isClass(recipient)) {
                        if (!isClass(sender) || !isClass(recipient) || target !== undefined || mutual || reverseIntents !== undefined || direction !== undefined) {
                            throw new Error("Invalid class subscription arguments")
                        }
                        return await this.#messenger.subscribeClasses({requestor: this, token: this.#messengerToken, sender, recipient, intents})
                    }
                }
                if (sender !== undefined || recipient !== undefined) return await this.#messenger.connectOwned({owner: this, token: this.#messengerToken, sender, recipient, intents})
                return await this.#messenger.subscribe({subscriber: this, target, token: this.#messengerToken, intents, mutual, reverseIntents, direction})
            },
            unsubscribe: async ({target, name}) => {
                if (name !== undefined) return await this.#messenger.unsubscribeDeclaration({subscriber: this, token: this.#messengerToken, name})
                return await this.#messenger.unsubscribe({subscriber: this, target, token: this.#messengerToken})
            },
            apis: (id, {domain, layer} = {})=>{return this.#registryGetByType({id, type: 'api', domain, layer})},
            InteractionComponents: (id, {domain, layer} = {})=>{return this.#registryGetByType({id, type: 'interactionComponent', domain, layer})},
            orchestrators: (id, {domain, layer} = {})=>{return this.#registryGetByType({id, type: 'orchestrator', domain, layer})},
            workspaces: (id, {domain, layer} = {})=>{return this.#registryGetByType({id, type: 'workspace', domain, layer})},
            getStateMachine: ()=>{return this.#layers.get(layer).stateMachine()},
            getCurrentState: () => this.#stateMachineForLayer(layer).current,
        });  
    }  

    async #callApi({
        api, service, inputArgs
        }) {
        return await this.#gate.invoke({
            entity: this.#registryGetByType({id: api, type: 'api'}),
            service: 'accessAPIOwner',
            functionname: 'callApi',
            args: {service: service, inputArgs: inputArgs}
        })            
    }
    
    // ------------------------------------------------------------------------------------------------------------------------------------
    //         Internal Properties
    // -------------------------------------------------------------------------------------------------------------------------------------
                
    #id
    #kuinu
    #owner 
    #workspace

    #debug

    #messenger
    #messengerToken = {} 

    // Independent structural observation; the Gate supplies the authenticated caller.
    async discoverStructure({limit} = {}) {
        return this.#gate.invoke({entity: this.#kuinu, service: "accessKuinu",
            functionname: "discoverStructure", args: {limit}})
    }

    // Domain membership and possible access, independently caller-authorized by the registry.
    async discoverDomainModel({limit} = {}) {
        return this.#gate.invoke({entity: this.#kuinu, service: "accessKuinu",
            functionname: "discoverDomainModel", args: {limit}})
    }

    // Read-only semantic queries use this orchestrator's authenticated Gate identity.
    async discoverSemantics({kind, limit} = {}) {
        return this.#gate.invoke({entity: this.#kuinu, service: "accessKuinu",
            functionname: "discoverSemantics", args: {kind, limit}})
    }

    async resolveSemantics({capabilityId} = {}) {
        return this.#gate.invoke({entity: this.#kuinu, service: "accessKuinu",
            functionname: "resolveSemantics", args: {capabilityId}})
    }
    async describeSemantics({semanticId} = {}) {
        return this.#gate.invoke({entity: this.#kuinu, service: "accessKuinu",
            functionname: "describeSemantics", args: {semanticId}})
    }

    async discoverKnowledge({kind, limit, projection} = {}) {
        return this.#gate.invoke({entity: this.#kuinu, service: "accessKuinu",
            functionname: "discoverKnowledge", args: {kind, limit, projection}})
    }

    async resolveRuntimeEntity({runtimeId} = {}) {
        return this.#gate.invoke({entity: this.#kuinu, service: "accessKuinu",
            functionname: "resolveRuntimeEntity", args: {runtimeId, requester: this}})
    }

    async discoverAgenticCapabilities({runtimeId} = {}) {
        return this.#gate.invoke({entity: this.#kuinu, service: "accessKuinu",
            functionname: "resolveAgenticCapabilities", args: {runtimeId, requester: this}})
    }

    async executeAgenticCapability({runtimeId, capability, arguments: suppliedArguments} = {}) {
        const resolution = await this.#gate.invoke({
            entity: this.#kuinu,
            service: "accessKuinu",
            functionname: "resolveAgenticCapability",
            args: {runtimeId, capability, requester: this}
        })
        const supplied = {}
        if (Array.isArray(suppliedArguments)) {
            for (const item of suppliedArguments) {
                if (!item || typeof item !== "object" || typeof item.name !== "string" ||
                    Object.hasOwn(supplied, item.name)) throw new Error("Orchestrator | invalid supplied capability arguments")
                supplied[item.name] = item.value
            }
        } else if (suppliedArguments && typeof suppliedArguments === "object") {
            Object.assign(supplied, suppliedArguments)
        } else if (suppliedArguments !== undefined) {
            throw new Error("Orchestrator | invalid supplied capability arguments")
        }
        for (const [name, value] of Object.entries(resolution.fixedArguments)) {
            if (Object.hasOwn(supplied, name) && supplied[name] !== value) {
                throw new Error("Orchestrator | conflicting fixed capability argument: " + name)
            }
        }
        const intent = {...supplied, ...resolution.fixedArguments}
        for (const name of Object.keys(intent)) {
            if (!Object.hasOwn(resolution.parameterContract, name)) {
                throw new Error("Orchestrator | unsupported capability argument: " + name)
            }
        }
        const target = await this.resolveRuntimeEntity({runtimeId})
        await this.#messenger.subscribeDeclaration({
            subscriber: this,
            token: this.#messengerToken,
            name: "agentCapability_" + capability,
            declaration: {
                target: {instance: runtimeId},
                scope: "instance",
                direction: "outbound",
                intents: [resolution.intent]
            }
        })
        return await this.#sendIntent({
            recipient: target,
            intentType: resolution.intent,
            intent,
            sourceLayer: this.#defaultLayer
        })
    }

    async describeKnowledge({semanticId} = {}) {
        return this.#gate.invoke({entity: this.#kuinu, service: "accessKuinu",
            functionname: "describeKnowledge", args: {semanticId}})
    }

    async resolveKnowledge({entityId, property, context} = {}) {
        return this.#gate.invoke({entity: this.#kuinu, service: "accessKuinu",
            functionname: "resolveKnowledge", args: {entityId, property, context}})
    }

    async discoverSubscriptions() {
        return this.#gate.invoke({entity: this.#kuinu, service: "accessKuinu",
            functionname: "subscriptionKnowledge", args: {}})
    }

    #gate
    #gateToken = {} 

    // NADIRA — LAYER MIGRATION: definitions keyed by declaring layer.
    #layers = new Map()
    #defaultLayer
    #defined
    #definition       


    #consumerContractHandler
    #contractHandler
    #contractToken = {}
    #dataResolver

    // NADIRA — LAYER MIGRATION: independent business state machines share
    // the existing external transition token, not each other's state.
    #instanceStatemachines = new Map()
    #instanceStatemachine
    #instanceStatemachineToken = {}   
    
    #defaults = {
        semantics: {
            purpose: ' ',
            userGoal: ' ',
            guidance: ' '
        },
        inputContract: {
            value: {}, 
            binding: {}, 
            callback: {}},
        outputContract: {
            value: {}, 
            binding: {}, 
            callback: {}},            
        stateMachine: ()=>{return {
            defaultState: "Default", initialAction: "activate",
            rules: { 
                Default: {definition: {id: 0, priority: -1},
                    actions: {
                        activate: {action: async ()=>{}},                     
                    },
                },   
            }     
        }},
        dataModel: {},
        intentContract: {
            inbound: {}, 
            outbound: {}},
    }    

    #statemachine
    #statemachineToken = {}    
    #statemachineDefinition = {
        defaultState: "Instantiated",
        rules: {    
            Instantiated: {definition: {id: 0, priority: 0},
                actions: {
                    initialize: {interState: "Initializing", target: "Initialized", action: async () => {
                        if (this.#validateDefinition()) {                         
                            await this.#initInstanceStatemachine()
                            await this.#initMessenger()
                            this.#initContractHandling()
                            //this.#debugLog('log', `XXX`)
                            this.#debugLog('log', `▶️ [${this.id}] | orchestrator initialized.`)                     
                            return true                     
                        }
                        else {
                            console.error(`▶️ [${this.id}] | orchestrator could not be initialized`) 
                            throw new Error(`▶️ [${this.id}] | orchestrator could not be initialized`)
                        }
                    }},    
                }
            },    
            Initializing: {definition: {id: 0, priority: 0}, actions: {}},  
            Initialized: {definition: {id: 0, priority: 0}, actions: {},},              
        }         
    }


    // ------------------------------------------------------------------------------------------------------------------------------------
    //      Constructor
    // -------------------------------------------------------------------------------------------------------------------------------------        

       constructor( {
            id,
            kuinu,
            owner,
            workspace,
            messenger,
            contractHandler
        }) {
            
        this.#id = id || crypto.randomUUID()
        this.#kuinu = kuinu
        this.#owner = owner
        this.#workspace = workspace

        this.#statemachine = new StateMachine({
            parent: this, 
            token: this.#statemachineToken, 
            lifecycleDefinition: this.#statemachineDefinition
        })

        this.#gate = new Gate({
            accessToken: this.#gateToken,
            parent: this,
            parentClass: "Orchestrator",
            expose: {
                'connectOrchestrator2Kuinu': {
                    initialize: async (args)=>{
                        return await this.#statemachine.transition({requestor: this, action: "initialize", token: this.#statemachineToken, parameters: args})
                    },
                    activate: async (args)=>{
                        const activated = await this.#stateMachineForLayer(args?.layer).transition({requestor: this, action: "activate", token: this.#instanceStatemachineToken, parameters: args})
                        this.#debugLog('log', `▶️ [${this.id}] | orchestrator activated.`)
                        return activated 
                    },
                    start: async (args)=>{
                        console.log(`▶️ [${this.id}] | orchestrator started.`) 
                        const started = await this.#stateMachineForLayer(args?.layer).transition({requestor: this, action: "start", token: this.#instanceStatemachineToken, parameters: args})
                        return started
                    }               
                },
                'connectOrchestrator2Workspace': {},
                'connectOrchestrator2Owner': {
                    testConnection: ()=>{
                        console.warn(`[${this.id}] Orchestrator | connection successful`)
                    }                       
                },
                'connectOrchestrator2Child': {
                    testConnection: ()=>{
                        console.warn(`[${this.id}] Orchestrator | connection successful`)
                    }                       
                },
                'connectOrchestrator2API': {
                    triggerDeniedAuth: async (args)=>{
                        console.log(`▶️ [${this.id}] | orchestrator started.`) 
                        const started = await this.#stateMachineForLayer(args?.layer).transition({requestor: this, action: args.action, token: this.#instanceStatemachineToken, parameters: {
                            retryIntent: args.retryIntent, 
                            retryPayload: args.retryPayload
                        }})
                        return started
                    }                       
                }                
            },
            accept: {
                'connectKuinu2Orchestrator': {localId: 'accessKuinu', level: 'instance'},
                'connectFabelement2owner': {localId: 'accessOwnedFabElement', level: 'instance'},
                'connectOrchestrator2Workspace': {localId: 'accessWorkspace', level: 'instance'},
                'connectOrchestrator2Owner': {localId: 'accessOwner', level: 'instance'},
                'connectAPI2Orchestrator': {localId: 'accessAPI', level: 'instance', return: 'connectOrchestrator2API'},
                'connectAPI2Owner': {localId: 'accessAPIOwner', level: 'instance'},
                // connectAPI2Owner
                
            }    
        })   

        this.#gate.expose({entity: this.#kuinu, service: 'connectOrchestrator2Kuinu', accessToken: this.#gateToken}) 
        this.#gate.expose({entity: owner, service: 'connectOrchestrator2Owner', accessToken: this.#gateToken}) 

        this.#messenger = messenger;
        this.#workspace = workspace

        this.#consumerContractHandler = contractHandler

        this.#contractHandler = new ContractHandler({
            parent: this
        })

        Object.seal(this)
        if (new.target === Orchestrator) {
            Object.seal(this)
        }        
        Object.freeze(Orchestrator.prototype)  
    }

    // ------------------------------------------------------------------------------------------------------------------------------------
    //         Initialization
    // -------------------------------------------------------------------------------------------------------------------------------------
    
    #validateDefinition() {
        //console.log(`▶️ [${this.id}] | activation | validating...`)  
        if (this.#layers.size === 0) return false
        for (const layer of Object.keys(this.constructor.kuinuDeclarations ?? {})) {
            if (!this.#layers.has(layer)) throw new Error(`[${this.id}] missing instance definition for declared layer '${layer}'`)
        }
        let valid = true
        // NADIRA — LAYER MIGRATION: validate every independently declared layer.
        for (const [layer, definition] of this.#layers) {
        const errors = []
        const warnings = []
        if (!definition) {
            console.error(`▶️ [${this.id}] | activation | validating | orchestrator definition missing`)
            return false
        }

        // Semantics
        if (this.#classDeclaration(layer)) {
            const semantics = this.#classDeclaration(layer).semantics
            if (!semantics?.purpose) {errors.push(`semantics - purpose missing!`)}
            if (!semantics?.userGoal) {warnings.push(`semantics - userGoal missing!`)}
            if (!semantics?.guidance) {warnings.push(`semantics - guidance missing!`)}
        }
        else {errors.push(`semantics definition missing`)} 


        // State Machine
        if (definition?.stateMachine && typeof(definition?.stateMachine) === 'function') {
            const stateMachine = definition.stateMachine()
            if (!stateMachine?.defaultState) {errors.push(`stateMachine - defaultState missing`)}
            //if (!stateMachine?.initialAction) {warnings.push(`stateMachine - initialAction missing`)}
            if (!stateMachine?.rules) {errors.push(`stateMachine - rules missing`)}
            if (!stateMachine?.rules?.[stateMachine?.defaultState]) {
                errors.push(`stateMachine - no rule for defaultState defined`)
            }
            //if (!stateMachine?.rules?.[stateMachine?.defaultState]?.actions[stateMachine?.initialAction]) {
                //errors.push(`stateMachine - initialAction '${stateMachine?.initialAction}' is not defined for initialState`)
            //}
        }
        else {errors.push(`stateMachine definition missing`)}


        // Input Contract
        if (this.#classDeclaration(layer)) {
            const inputContract = this.#inputContract(layer)
            if (!inputContract?.value) {warnings.push(`inputContract - value missing!`)}
            if (!inputContract?.binding) {warnings.push(`inputContract - binding missing!`)}
            if (!inputContract?.callback) {warnings.push(`inputContract - callback missing!`)}
        }
        else {errors.push(`inputContract definition missing`)}

        // Intent Contract
        if (this.#classDeclaration(layer)) {
            const intentContract = this.#declaredIntentContract(layer)
            if (!intentContract?.inbound) {errors.push(`intentContract - inbound missing!`)}
            if (!intentContract?.outbound) {errors.push(`intentContract - outbound missing!`)}
        }
        else {errors.push(`intentContract definition missing`)}

        // Data Model
        if (definition?.dataModel && typeof(definition?.dataModel) === 'function') {
            const dataModel = definition.dataModel()
            for (let key in dataModel) {
                if (typeof(dataModel[key]) != 'object') {
                    errors.push(`dataModel - key '${key}' does not return an object`)
                }
            }
        }
        else {errors.push(`dataModel definition missing`)}

        if (warnings.length > 0) {
            console.warn(
                ` [${this.id}][${layer}] | activation | validation warnings:`, warnings)
        }
        if (errors.length > 0) {
            console.error(
                ` [${this.id}][${layer}] | activation | validation errors:`, errors)
            valid = false
        }
        }
        return valid
    }    

    async #initInstanceStatemachine() {
        // NADIRA — LAYER MIGRATION: create a separate external machine for every
        // declared layer. The framework's internal lifecycle remains shared.
        for (const [layer, definition] of this.#layers) {
            this.#instanceStatemachines.set(layer, new StateMachine({
                parent: this,
                token: this.#instanceStatemachineToken,
                lifecycleDefinition: definition.stateMachine(),
                layer,
                onStateChanged: () => this.#refreshPresentationPriorities(),
            }))
        }
        // Compatibility for existing Kuinu Gate entry points without a layer.
        this.#instanceStatemachine = this.#instanceStatemachines.get(this.#defaultLayer)
    }

    #stateMachineForLayer(layer = this.#defaultLayer) {
        const stateMachine = this.#instanceStatemachines.get(layer)
        if (!stateMachine) {
            throw new Error(`[${this.id}] unknown Orchestrator state-machine layer '${layer}'`)
        }
        return stateMachine
    }

    async #initMessenger() {
        const intentContracts = Object.fromEntries(
            [...this.#layers.keys()].map(layer => [layer, this.#declaredIntentContract(layer)])
        )
        await this.#messenger.register({
            entity: this,
            owner: this.#owner,
            token: this.#messengerToken,
            intentContract: intentContracts[this.#defaultLayer],
            intentContracts,
            defaultLayer: this.#defaultLayer,
            receiveIntent: async args => await this.#receiveIntent(args)
        })
    }

    // NADIRA — LAYER MIGRATION: no implicit inheritance of data or contracts.
    #layerDefinition(layer = this.#defaultLayer) {
        const definition = this.#layers.get(layer)
        if (!definition) throw new Error(`[${this.id}] unknown Orchestrator layer '${layer}'`)
        return definition
    }

    #dataModel(layer = this.#defaultLayer) {
        const definition = this.#layerDefinition(layer)
        return typeof definition.dataModel === 'function' ? definition.dataModel() : this.#defaults.dataModel
    }

    #classDeclaration(layer = this.#defaultLayer) {
        const declarations = this.constructor.kuinuDeclarations
        return declarations && Object.hasOwn(declarations, layer) ? declarations[layer] : undefined
    }

    #declaredIntentContract(layer = this.#defaultLayer) {
        const declaration = this.#classDeclaration(layer)
        if (!declaration) throw new Error("Missing class declaration: " + layer)
        return {...this.#defaults.intentContract, ...declaration.intentContract}
    }

    #inputContract(layer = this.#defaultLayer) {
        const declaration = this.#classDeclaration(layer)
        if (!declaration) throw new Error("Missing class declaration: " + layer)
        return {...this.#defaults.inputContract, ...declaration.dataContract?.input}
    }

    #outputContract(layer = this.#defaultLayer) {
        const declaration = this.#classDeclaration(layer)
        if (!declaration) throw new Error("Missing class declaration: " + layer)
        return {...this.#defaults.outputContract, ...declaration.dataContract?.output}
    }

    #outputFulfillment(layer = this.#defaultLayer) {
        const contract = this.#outputContract(layer)
        const fulfillment = this.#layerDefinition(layer).outputFulfillment?.() ?? {}
        for (const type of ["value", "binding", "callback"]) {
            for (const name of Object.keys(contract[type])) {
                if (!Object.hasOwn(fulfillment[type] ?? {}, name)) throw new Error(`[${this.id}] missing output fulfillment '${layer}.${type}.${name}'`)
                if (type !== "value" && typeof fulfillment[type][name] !== "function") throw new Error(`[${this.id}] invalid output fulfillment '${layer}.${type}.${name}'`)
            }
            for (const name of Object.keys(fulfillment[type] ?? {})) {
                if (!Object.hasOwn(contract[type], name)) throw new Error(`[${this.id}] undeclared output fulfillment '${layer}.${type}.${name}'`)
            }
        }
        return fulfillment
    }

    #initContractHandling() {
        // NADIRA — LAYER MIGRATION: ContractHandler expects a map of layer
        // contracts and an explicit default layer, not a merged contract.
        const inputContracts = Object.fromEntries([...this.#layers.keys()].map(layer => [layer, this.#inputContract(layer)]))
        const outputContracts = Object.fromEntries([...this.#layers.keys()].map(layer => [layer, this.#outputFulfillment(layer)]))
        this.#consumerContractHandler.registerConsumer({requestor: this, entity: this, type: "orchestrator", contractDefinition: inputContracts, defaultLayer: this.#defaultLayer, token: this.#contractToken})
        this.#contractHandler.registerFulfiller({requestor: this, entity: this, type: "orchestrator", token: this.#contractToken})
        // The owner-side handler already knows this Orchestrator as a consumer;
        // output registration uses the same owner/child direction as ICs.
        this.#consumerContractHandler.registerFulfiller({requestor: this, entity: this, type: "orchestrator", token: this.#contractToken})
        if (this.#owner) {
            this.#consumerContractHandler.registerOutputContract({fulfiller: this, consumer: this.#owner, contract: outputContracts[this.#defaultLayer], outputContracts, defaultLayer: this.#defaultLayer, token: this.#contractToken})
        }

        this.#dataResolver = new DataResolver({
            parent: this,
            model: this.#dataModel(),
            contractFulfillment: ({name, type, layer}) => this.#callContract({type, name, layer})
        })
    }

    async #callContract({type, name, inputOutput = 'input', fulfiller, layer}) {
        if (inputOutput === 'output') {
            return await this.#contractHandler.callContract2({consumer: this, fulfiller, type, name, layer, token: this.#contractToken})
        }
        layer ??= this.#defaultLayer
        this.#layerDefinition(layer)
        return await this.#consumerContractHandler.callContract({consumer: this, type, name, layer, token: this.#contractToken})
    }

    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Internal Functions
    // -------------------------------------------------------------------------------------------------------------------------------------

    #resolveInboundAction({mapping, intent, senderId, senderClass}) {
        const rules = mapping?.inbound && Object.hasOwn(mapping.inbound, intent) ? mapping.inbound[intent] : []
        if (!Array.isArray(rules)) throw new Error("Invalid inbound intent mapping: " + intent)
        for (const rule of rules) {
            if (typeof rule.action !== "string" || !rule.action) throw new Error("Invalid mapped action: " + intent)
            if (rule.instances !== undefined && !Array.isArray(rule.instances)) throw new Error("Invalid instance selector: " + intent)
            if (rule.classes !== undefined && !Array.isArray(rule.classes)) throw new Error("Invalid class selector: " + intent)
            if (rule.instances !== undefined && rule.classes !== undefined) throw new Error("Ambiguous intent selector: " + intent)
        }
        const instance = rules.find(rule => rule.instances?.includes(senderId) && senderId !== undefined)
        const componentClass = rules.find(rule => rule.classes?.some(selector =>
            senderClass !== undefined && senderClass === `${selector.domain}.${selector.className}`))
        const generic = rules.find(rule => rule.instances === undefined && rule.classes === undefined)
        return (instance ?? componentClass ?? generic)?.action
    }

    async #receiveIntent({intent, args, senderId, senderClass, targetLayer = this.#defaultLayer, strict = false}) {
        const mapping = this.#layerDefinition(targetLayer).intentMapping?.()
        const action = this.#resolveInboundAction({mapping, intent, senderId, senderClass})
        if (action === undefined) return {outcome: "ignored", context: {reason: "intentNotMapped"}}
        // NADIRA — LAYER MIGRATION: an explicit target layer must exist;
        // never silently route an unknown layer to the default machine.
        return this.#stateMachineForLayer(targetLayer).transition({
            requestor: this,
            action,
            strict,
            response: true,
            parameters: args,
            token: this.#instanceStatemachineToken
        })
    }


    //         Instance Factory
    // -------------------------------------------------------------------------------------------------------------------------------------

    async #instantiateDeclared({component, id = component, contract = {}, targetWorkspace, subscriptions, layer}) {
        const invoke = (functionname, args) => this.#gate.invoke({entity: this.#kuinu, service: "accessKuinu", functionname, args})
        const reservation = await invoke("reserveComposition", {member: component, layer})
        try {
            const {className, domain, type, token: compositionToken, outbound} = reservation
            if (outbound.length) {
                const explicit = Array.isArray(subscriptions) ? {connections: subscriptions} : (subscriptions ?? {})
                subscriptions = {...explicit, outbound: [...new Set([...outbound, ...(explicit.outbound ?? [])])]}
            }
            if (type === "Orchestrator") return await this.#instantiateOrchestrator({id, className, domain, targetWorkspace, subscriptions, compositionToken})
            if (type === "API") return await this.#instantiateAPI({
                id, className, domain, subscriptions, compositionToken,
                orchestrator: contract.orchestrator,
                triggerIntent: contract.triggerIntent
            })
            if (type === "Workspace") return await this.#instantiateWorkspace({
                id, subscriptions, compositionToken,
                style: contract.style,
                slots: contract.slots,
                settings: contract.settings,
                settingsContract: contract.settingsContract,
                underlyingWorkspace: contract.underlyingWorkspace
            })
            return await this.#instantiateInteractionComponent({id, className, domain, contract, subscriptions, compositionToken})
        } finally {
            await invoke("releaseComposition", {token: reservation.token})
        }
    }

    async #instantiateOrchestrator({id, className, domain, subscriptions, targetWorkspace, compositionToken}) {
        const workspace = targetWorkspace === undefined ? this.#workspace : this.#registryGetByType({id: targetWorkspace, type: 'workspace'})
        if (!workspace) throw new Error('Orchestrator | unknown target workspace: ' + targetWorkspace)

        const newOrchestrator = await this.#gate.invoke({
            entity: this.#kuinu,
            service: 'accessKuinu',
            functionname: 'createOrchestrator',
            args: {
                subscriptions,
                compositionToken,
                requestor: this,
                className: className,
                domain,
                id: id, 
                owner: this,
                workspace: workspace, 
                orchestrator: this,
                parent: this,
                contractHandler: this.#contractHandler,
                parameters: {}
            }
        })
        
        
        return newOrchestrator
    }



    async #instantiateInteractionComponent({id, className, domain, contract, subscriptions, compositionToken}) {

        if (!className || !contract) throw new Error(`[${this.id}] InteractionComponent className and contract required`)

        const newInteractionComponent = await this.#gate.invoke({
            entity: this.#kuinu,
            service: 'accessKuinu',
            functionname: 'createElement',
            args: {
                subscriptions,
                compositionToken,
                requestor: this,
                className: className,
                domain,
                id: id, 
                owner: this,
                contractHandler: this.#contractHandler,
                registerInputContract: consumer => this.#contractHandler.registerContract({fulfiller: this, consumer, className, contract, token: this.#contractToken}),
                parent: this.#workspace,
                parameters: {}
            }
        })


        const entityPromise = await newInteractionComponent
        if (entityPromise?.constructor?.type !== "interactionComponent" && entityPromise?.constructor?.type !== "Workspace") {
            console.error(`▶️ [${this.id}] requesting instance of entity [${className}], however the created instance is not a valid entity.`)
        }        


        
        return entityPromise  
            
    }    

    async #instantiateWorkspace({id, style, slots, settings, settingsContract, underlyingWorkspace, subscriptions, compositionToken}) {
        if (typeof underlyingWorkspace === "string") {
            underlyingWorkspace = this.#registryGetByType({id: underlyingWorkspace, type: "workspace"})
        }
        const newWorkspace = await this.#gate.invoke({
            entity: this.#kuinu,
            service: 'accessKuinu',
            functionname: 'createWorkspace',
            args: {
                requestor: this,
                subscriptions,
                compositionToken,
                className: 'Workspace', 
                id: id, 
                style: style,
                owner: this,
                parent: this.#workspace,
                parameters: {
                    slots: slots,
                    settings,
                    settingsContract,
                    underlyingWorkspace
                }
            }
        })


        await this.#gate.invoke({
            entity: this.#kuinu,
            service: 'accessKuinu',
            functionname: 'connectWorkspace',
            args: {orchestrator: this, workspace: newWorkspace}
        })        


        const entityPromise = await newWorkspace
        if (entityPromise?.constructor?.type !== "InteractionComponent" && entityPromise?.constructor?.type !== "Workspace") {
            console.error(`▶️ [${this.id}] requesting instance of entity [Workspace], however the created instance is not a valid entity.`)
        }                
        return entityPromise          
    }    

    async #instantiateAPI({id, className, domain, orchestrator, triggerIntent, subscriptions, compositionToken}) {

        const myAPI = await this.#gate.invoke({entity: this.#kuinu, service: "accessKuinu", functionname: "createAPI", args: {id, className, domain, parentWorkspace: this.#workspace, orchestrator, triggerIntent, subscriptions, compositionToken}})
        return myAPI
    }

    //         Instance Registry
    // -------------------------------------------------------------------------------------------------------------------------------------

    #registryGetByType({id, type, domain, layer}) {
        const runtimeTypes = {api: "API", orchestrator: "Orchestrator", workspace: "Workspace", interactionComponent: "interactionComponent"}
        return this.#gate.invokeSync({
            entity: this.#kuinu,
            service: "accessKuinu",
            functionname: "lookupOwnedInstance",
            args: {id, type: type === undefined ? undefined : runtimeTypes[type], domain, layer}
        })
    }

    #debugLog(type, msg) {
        if (this.#debug) {
            console[type](msg)
        }
    }

    //         Intent Handling
    // -------------------------------------------------------------------------------------------------------------------------------------

    async #sendIntent({recipient, intentType, intent, sourceLayer = this.#defaultLayer, targetLayer, async: asynchronous}) {
        // NADIRA — LAYER MIGRATION: Messenger validates both layers against
        // their registered intent contracts. No implicit target-layer override.
        return await this.#messenger.sendIntent({
            sender: this,
            recipient,
            intentType,
            intent,
            sourceLayer,
            targetLayer,
            ...(asynchronous === undefined ? {} : {async: asynchronous}),
            token: this.#messengerToken
        })
    }




    //          Helper Functions
    // ------------------------------------------------------------------------------------------

    //#getURLparams({key, token}) {if (this.verifyToken(token)) {return Utils.getURLparams(key)}}

    // Output contract lookup is handled by #outputContract(layer) above.       

    //          Properties API
    // ------------------------------------------------------------------------------------------


    

    #cache

    invalidateCache({
    api,
    service,
    parameters
    }){}

    #createCacheKey({ api, service, parameters, caching }) {
        if (caching.params === "ignore") {
            return `${api}:${service}`
        }

        if (typeof caching.params === "function") {
            return `${api}:${service}:${caching.params(parameters)}`
        }

        return `${api}:${service}:${JSON.stringify(parameters)}`
    }

    #isCacheValid({ cached, caching, parameters }) {
        if (typeof caching.ttl === "number") {
            const age = Date.now() - cached.cachedAt
            if (age > caching.ttl) return false
        }

        if (typeof caching.invalidateIf === "function") {
            if (caching.invalidateIf({ ...cached, parameters }) === true) {
                return false
            }
        }

        return true
    }

    async #getData({ api, service, parameters = {}, caching = {} }) {

        const cacheKey = this.#createCacheKey({
            api,
            service,
            parameters,
            caching
        })

        if (caching.use === true) {
            const cached = this.#cache.get(cacheKey)

            if (cached && this.#isCacheValid({ cached, caching, parameters })) {
                return cached.value
            }

            if (cached) {
                this.#cache.delete(cacheKey)
            }
        }

        //const result = await this.#apis[api][service](parameters)

        if (useCache) {
            this.#cache.set(cacheKey, {
                value: result,
                cachedAt: Date.now(),
                api,
                service,
                parameters
            })
        }

        return result
    }



      
    // ------------------------------------------------------------------------------------------
    //            Contract Handling
    // ------------------------------------------------------------------------------------------

    contractFulfillment({className, fulfillment, token}) {
/*         this.#registry.contractFulfillment({
            className: className,
            fulfillment: fulfillment,
            owner: this,
            token: "debug"
        }) */
    }

    getFulfillment(classDefinition) {
        //return this.#registry.getFulfillment(classDefinition) || null;
    }    

    // ------------------------------------------------------------------------------------------
    //            UI Elements Handling
    // ------------------------------------------------------------------------------------------




    #presentationWorkspaces = new Set()

    async #refreshPresentationPriorities() {
        await Promise.all([...this.#presentationWorkspaces].map(async workspace => {
            try {
                await this.#gate.invoke({
                    entity: workspace,
                    service: 'accessWorkspace',
                    functionname: 'refreshPresentations',
                    args: {}
                })
            } catch (error) {
                console.error(`[${this.id}] presentation priority refresh failed for Workspace '${workspace.id}'`, error)
            }
        }))
    }

    async #requestPresentation({presentation, targetWorkspace, claims = [], layer = this.#defaultLayer}) {
        if (presentation !== undefined) {
            if (typeof presentation !== "string") throw new Error(`[${this.id}] presentation name required`)
            const declaration = this.#classDeclaration(layer).presentation?.[presentation]
            if (!declaration) throw new Error(`[${this.id}] unknown presentation declaration: ${presentation}`)
            targetWorkspace ??= declaration.workspace
            claims = [{
                id: declaration.component,
                slot: declaration.target,
                action: declaration.intent,
                policy: declaration.policy,
                priority: declaration.priority,
                reveal: declaration.reveal
            }]
        }
        targetWorkspace ??= this.#workspace
        if (typeof targetWorkspace === "string") {
            // The assigned workspace is an existing presentation context, not an owned child.
            targetWorkspace = targetWorkspace === this.#workspace?.id
                ? this.#workspace
                : this.#registryGetByType({id: targetWorkspace, type: "workspace"})
        }
        if (!targetWorkspace) throw new Error(`[${this.id}] unknown presentation workspace`)
        if (!Array.isArray(claims)) throw new Error(`[${this.id}] presentation claims must be an array`)
        const verifiedClaims = claims.map(claim => {
            const entity = this.#registryGetByType({id: claim?.id, domain: claim?.domain, layer: claim?.layer})
            if (!entity) throw new Error(`[${this.id}] unknown presentation instance: ${claim?.id}`)
            return {...claim, entity}
        })
        const claim = new PresentationClaim({
            ownerOrchestrator: this,
            resolvePriority: () => this.#stateMachineForLayer(layer).priority,
            claims: verifiedClaims
        })
        this.#presentationWorkspaces.add(targetWorkspace)
        return await this.#gate.invoke({
            entity: targetWorkspace,
            service: 'accessWorkspace',
            functionname: 'requestPresentation',
            args: claim
        })
    }


    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Intent handling
    // -------------------------------------------------------------------------------------------------------------------------------------

    #intentContract = {
        outbound: {
            requestPresentation: {
                claim: []
            },
        },
        inbound: {
           lifecycle: async (intent)=>{
               this.#statemachine.transition({requestor: this, action: intent.action, token: this.#statemachineToken, parameters: intent.parameters})
           }
        }
    }

    isArray(input) {
        let myResult = false
        if(Object.prototype.toString.call(input) === '[object Array]') {myResult = true}
        return myResult
    }


}

export class PresentationClaim {

    id
    ownerOrchestrator
    resolvePriority
    claims
    createdAt

    constructor({ ownerOrchestrator, claims, resolvePriority }) {
        this.id = crypto.randomUUID()
        this.ownerOrchestrator = ownerOrchestrator
        this.resolvePriority = resolvePriority
        this.claims = claims
        this.createdAt = Date.now()

        Object.seal(this)
    }
}

