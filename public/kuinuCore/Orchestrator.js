// -------------------------------------------------------------------------------------------------------------------------------------
//         KUINU | Orchestrator
// -------------------------------------------------------------------------------------------------------------------------------------
//
//  Orchestrators:
//      -   workflows that own the app logic and data flow ('orchestrator-applications')
//      -   instantiate APIs and InteractionComponents (as allowed by the domain model), and tie them logically together
//      -   request the workspace to dock/render InteractionComponents
//      -   can receive intents from InteractionComponents and react on them (state-machine)
//      -   can create own workspaces (within their existing workspace)
//      -   can instantiate and start other orchestrators (as allowed by the domain model)
//
// -------------------------------------------------------------------------------------------------------------------------------------

import { StateMachine } from "./StateMachine.js";
import { Gate } from "./Gate.js";
import { DataResolver } from "./DataResolver.js"
import { readSetting, resolveEnum, validateEnum } from "./RuntimeConstraints.js" 
import { ContractHandler } from "./ContractHandler.js";


export class Orchestrator {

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
                else {
                    return await this.#dataResolver.resolveOutputContract({
                        attribute: args.name, 
                        type: args.type,
                        contractFulfillment: async ({attribute, type})=>{
                            const fulfilmnent = await this.#callContract({
                                inputOutput: 'output',
                                type: type,
                                name: attribute,
                                fulfiller: args.fulfiller,
                                layer: args.layer,
                                inputOutput: 'output'
                            })
                            return fulfilmnent
                        },
                        model: this.#outputContract(args.layer ?? layer)  
                    })
                }
                
            },                     
            callApi: async (args)=> {return await this.#callApi(args)},
            executeActions: sequence => this.#messenger.executeActions({sender: this, token: this.#messengerToken, sequence, sourceLayer: layer}),
            instantiateOrchestrator: async (args)=> {return await this.#instantiateOrchestrator(args)},
            instantiateAPI: async (args)=> {return await this.#instantiateAPI(args)},
            instantiateInteractionComponent: async (args)=> {return await this.#instantiateInteractionComponent(args)},
            instantiateWorkspace: async (args)=> {return await this.#instantiateWorkspace(args)},
            requestPresentation: async (args)=> {return await this.#requestPresentation({...args, layer})},
            // NADIRA — LAYER MIGRATION: retain the declaring layer on outbound intents.
            sendIntent: async (args)=> {return await this.#sendIntent({...args, sourceLayer: args.sourceLayer ?? layer})},
            subscribe: async ({target, intents, mutual = false, reverseIntents, direction, sender, recipient}) => {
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
            unsubscribe: async ({target}) => {
                return await this.#messenger.unsubscribe({subscriber: this, target, token: this.#messengerToken})
            },
            apis: (id)=>{return this.#registryGetByType({id: id, type: 'api'})},
            InteractionComponents: (id)=>{return this.#registryGetByType({id: id, type: 'interactionComponent'})},
            orchestrators: (id)=>{return this.#registryGetByType({id: id, type: 'orchestrator'})},
            workspaces: (id)=>{return this.#registryGetByType({id: id, type: 'workspace'})},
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

    #gate
    #gateToken = {} 

    // NADIRA — LAYER MIGRATION: definitions keyed by declaring layer.
    #layers = new Map()
    #defaultLayer
    #defined
    #definition       

    #instanceRegistry = {}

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
                        activate: {interState: "Activating", target: "Activated", action: async ()=>{}},                     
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

    async #instantiateOrchestrator({id, className, domain, subscriptions, targetWorkspace}) {
        const workspace = targetWorkspace === undefined ? this.#workspace : this.#registryGet(targetWorkspace)?.entity
        if (!workspace || (targetWorkspace !== undefined && this.#registryGet(targetWorkspace)?.type !== 'workspace')) throw new Error('Orchestrator | unknown target workspace: ' + targetWorkspace)

        const newOrchestrator = await this.#gate.invoke({
            entity: this.#kuinu,
            service: 'accessKuinu',
            functionname: 'createOrchestrator',
            args: {
                subscriptions,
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
        
        this.#registryAdd({
            id: id,
            type: 'orchestrator',
            entity: newOrchestrator
        })
        
        return newOrchestrator
    }



    async #instantiateInteractionComponent({id, className, domain, contract, subscriptions}) {

        if (!id || !className || !contract) {
            if (!id) {console.error(`▶️ [${this.id}] instantiate InteractionComponent | id is missing`)}
            if (!className) {console.error(`▶️ [${this.id}] instantiate InteractionComponent [${id}] | className is missing`)}
            if (!contract) {console.error(`▶️ [${this.id}] instantiate InteractionComponent [${id}] | contract is missing`)}
        }

        const newInteractionComponent = await this.#gate.invoke({
            entity: this.#kuinu,
            service: 'accessKuinu',
            functionname: 'createElement',
            args: {
                subscriptions,
                requestor: this,
                className: className,
                domain,
                id: id, 
                owner: this,
                contractHandler: this.#contractHandler,
                parent: this.#workspace,
                parameters: {}
            }
        })

        this.#registryAdd({
            id: id,
            type: 'interactionComponent',
            entity: newInteractionComponent
        })

        const entityPromise = await newInteractionComponent
        if (entityPromise?.constructor?.type !== "interactionComponent" && entityPromise?.constructor?.type !== "Workspace") {
            console.error(`▶️ [${this.id}] requesting instance of entity [${className}], however the created instance is not a valid entity.`)
        }        

        this.#contractHandler.registerContract({fulfiller: this, consumer: entityPromise, className, contract: contract, token: this.#contractToken})
        
        return entityPromise  
            
    }    

    async #instantiateWorkspace({id, style, slots, settings}) {
        const newWorkspace = await this.#gate.invoke({
            entity: this.#kuinu,
            service: 'accessKuinu',
            functionname: 'createWorkspace',
            args: {
                requestor: this,
                className: 'Workspace', 
                id: id, 
                style: style,
                owner: this,
                parent: this.#workspace,
                parameters: {
                    slots: slots,
                    settings
                }
            }
        })

        this.#registryAdd({
            id: id,
            type: 'workspace',
            entity: newWorkspace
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

    async #instantiateAPI({id, className, domain, orchestrator, triggerIntent, subscriptions}) {  

        const myAPI = await this.#gate.invoke({entity: this.#kuinu, service: "accessKuinu", functionname: "createAPI", args: {id, className, domain, parentWorkspace: this.#workspace, orchestrator, triggerIntent, subscriptions}})
        this.#registryAdd({id, type: "api", entity: myAPI})
        return myAPI
    }

    //         Instance Registry
    // -------------------------------------------------------------------------------------------------------------------------------------

    #registryGet(id) {
        if (!this.#instanceRegistry[id]) {
            console.error(`▶️ [${this.id}] registry | no entity with the id ${id} exists!`)
            return
        }
        else {
            return this.#instanceRegistry[id]
        }        
    }

    #registryGetByType({id, type}) {
        if (this.#instanceRegistry[id] && this.#instanceRegistry[id]?.type === type) {
            return this.#instanceRegistry[id].entity
        }
        else {
            console.error(`[${this.id}] get instance by type | no instance with the id ${id} and type ${type} exists`)
        }
    }

    #registryAdd({id, type, entity}) {
        if (this.#instanceRegistry[id]) {
            console.error(`▶️ [${this.id}] registry | an entity with the id ${id} already exists!`)
            return
        }
        else {
            this.#instanceRegistry[id] = {
                id: id,
                type: type,
                entity: entity
            }
        }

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
        for (const workspace of this.#presentationWorkspaces) {
            await this.#gate.invoke({
                entity: workspace,
                service: 'accessWorkspace',
                functionname: 'refreshPresentations',
                args: {}
            })
        }
    }

    async #requestPresentation({targetWorkspace = this.#workspace, claims = [], layer = this.#defaultLayer}) { 
        if (typeof(targetWorkspace) === "string") {
           targetWorkspace = this.#instanceRegistry[targetWorkspace]?.entity
        }
        if (!targetWorkspace) {
            console.error(`▶️ [${this.id}] requesting presentation, however the target workspace does not exist`, targetWorkspace)
        }
            if (this.isArray(claims)) {
                const verifiedClaims = []
                for (let myClaim of claims) {
                //console.log(myClaim, this.#instanceRegistry)
                    const myEntity = this.#registryGet(myClaim.id)?.entity
                    if (myEntity) {
                        myClaim.entity = myEntity
                        verifiedClaims.push(myClaim)
                    }
                    else {
                        console.error(`▶️ [${this.id}] requesting presentation of [${myClaim.id}] however there is no entity with this id`)
                    }

                }
                const claim = new PresentationClaim({
                        ownerOrchestrator: this,
                        resolvePriority: () => this.#stateMachineForLayer(layer).priority,
                    claims: verifiedClaims
                })                
                
                const myResult = await this.#gate.invoke({
                    entity: targetWorkspace,
                    service: 'accessWorkspace',
                    functionname: 'requestPresentation',
                    args: claim
                })                   
                this.#presentationWorkspaces.add(targetWorkspace)
                return myResult
            }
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

