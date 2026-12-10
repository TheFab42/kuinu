// -------------------------------------------------------------------------------------------------------------------------------------
//         KUINU | InteractionComponent
// -------------------------------------------------------------------------------------------------------------------------------------
//
//  InteractionComponents:
//       - are the main screen components / UI building blocks...
//       - ... but are designed in a way that they do not need a visual interpretation (e.g. for useage in agentic workflows, voice interfaces etc.)
//       - are based on FabElements or other InteractionComponents (modularity & reusability)
//       - should not contain any business logic, but only UI logic (presentation & interaction) - deterministic state machine renderers
//       - are based on a data model, which is fulfilled by the parent InteractionComponent or Orchestrator via a contract. The InteractionComponent tells what data it needs and when. The owner decides how the data is provided (e.g. API calls, local storage)
//       - are repeatable / can be instantiated n times
//       - can be rendered in different versions (different UI, same data & logic) depending on the context (e.g. user role, device, etc.)
// 
// -------------------------------------------------------------------------------------------------------------------------------------

import { FabElement } from "./FabElement.js"
import { Gate } from "./Gate.js"
import { ContractHandler } from "./ContractHandler.js"
import { DataResolver } from "./DataResolver.js"
import { readSetting, resolveEnum, validateEnum } from "./RuntimeConstraints.js" 
import { StateMachine } from "./StateMachine.js"

export class InteractionComponent extends FabElement {

    static type = "interactionComponent"

    // ------------------------------------------------------------------------------------------------------------------------------------
    //          Public API
    // -------------------------------------------------------------------------------------------------------------------------------------

    get owner() {
        return this.#owner
    }

    // ------------------------------------------------------------------------------------------------------------------------------------
    //         Protected API
    // -------------------------------------------------------------------------------------------------------------------------------------
    

    async accept(connector) {
        this.#gate.accept({accessToken: this.#gateToken, connection: connector})
    }    



    get #layer() { return this.#defaultLayer }

    defineInteractionComponent(definition) {
        const layer = definition?.layer
        if (typeof layer !== 'string' || layer.trim().length === 0) {
            throw new Error(`[${this.id}] layer must be a non-empty string`)
        }
        if (this.#layers.has(layer)) {
            throw new Error(`[${this.id}] duplicate layer '${layer}'`)
        }
        if (!this.#classDeclaration(layer)) throw new Error(`[${this.id}] missing class declaration for layer '${layer}'`)
        {
            for (const property of ["semantics", "inputContract", "outputContract", "dataContract", "intentContract", "presentationContract", "settingsContract"]) {
                if (Object.hasOwn(definition, property)) {
                    throw new Error(`[${this.id}] layer '${layer}' declares '${property}' at class and instance level`)
                }
            }
        }
        this.#layers.set(layer, Object.freeze({...definition}))
        this.#defaultLayer = layer

    // retain child's capabilities privately
    return Object.freeze({
        setting: name => {
            let workspace = this.parent
            while (workspace && workspace.constructor.type !== 'Workspace') workspace = workspace.parent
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
            
            if (this.#debug) {console.warn(`✴️ [${this.id}] | InteractionComponent | data request for attribute '${args}'`)}
            else {
                return await this.#dataResolver.resolveInputContract({
                    attribute: args,
                    layer: targetLayer,
                    resolveModel: (requestedLayer) => this.#dataModel(requestedLayer), 
                    contractFulfillment: async (args)=>{
                        const fulfilmnent = await this.#callContract({
                            inputOutput: 'input',
                            type: args.type,
                            name: args.name,
                            layer: args.layer ?? targetLayer
                        })
                        return fulfilmnent
                    },
                    model: this.#dataModel(targetLayer)  
                })
            }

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
                            layer: args.layer // Output target belongs to the fulfiller, not the caller.
                        })
                        return fulfilmnent
                    }  
                })
            }

        },

        registerUIcomponents: async (args)=> {return await this.#registerUIcomponents(args, layer)},
        registerUIcomponent: async (args)=> {return await this.#registerUIcomponent({...args, layer: args.layer ?? layer})},
        sendIntent: async (args)=> {return await this.#sendIntent({...args, sourceLayer: layer})},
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
        intent2Owner: async (args) => {return await this.#intent2Owner({...args, sourceLayer: layer})},
        setBGPic: (args) => {return this.#setBGPic(args)},
        getCurrentState: (targetLayer = layer) => this.#externalStatemachines.get(targetLayer).current,
        getStateMachine: (targetLayer = layer) => this.#layerDefinition(targetLayer).stateMachine(),
        stateChange: async (args) => {return await this.#stateChange({...args, layer: args.layer ?? layer})},
        getInteractionComponent: (args) => {return this.#getInteractionComponent(args, layer)},
        getGeometry: async (id, targetLayer = layer) => {
            return await this.#gate.invoke({
                entity: this.#layerContent(targetLayer)[id].entity,
                service: "connectOwnedFabelement",
                functionname: "getGeometry",
                args: {}
            })
        },
        refreshInteractionComponent: async (args) => {return await this.#refreshInteractionComponent(args, layer)},
    });
}


    #getInteractionComponent(id, layer = this.#layer) {
        return this.#layerContent(layer)[id].entity
    }

    async #refreshInteractionComponent(id, layer = this.#layer) {
        // trigger style refresh of owned component via Gate (protected API)
        await this.#gate.invoke({
            entity: this.#layerContent(layer)[id].entity,
            service: 'connectOwnedFabelement',
            functionname: 'refresh',
            args: {}
        }) 
    }    

    async #registerUIcomponents(registration, layer = this.#layer) {
        const interactionComponents = []
        for (let version in registration) {
            const components = registration[version]
            for (let component in components) {
                const definition = components[component]
                let parent
                if (typeof(definition.parent) === 'string') {
                    parent = this.#layerContent(definition.parentLayer ?? layer)[definition.parent].entity
                }
                else {
                    parent = definition.parent
                }
                
                const collectionElement = await this.#createFabElement({
                    layer,
                    className: definition.className,
                    domain: definition.domain,
                    subscriptions: definition.subscriptions,
                    parameters: {}, 
                    style: [],
                    parent: parent,
                    contractFulfillment: await definition.contractFulfillment,
                    outputContractFulfillment: await definition.outputContract,
                    id: component,
                    owner: this
                })
                interactionComponents.push(collectionElement)
                this.#UIdefinition(layer)[version][component] = definition
            }
        }
        return interactionComponents
    }

    async #registerUIcomponent({version, id, definition, layer = this.#layer}) {

        let parent
        if (typeof(definition.parent) === 'string') {
            parent = this.#layerContent(definition.parentLayer ?? layer)[definition.parent].entity
        }
        else {
            parent = definition.parent
        }
        
        const collectionElement = await this.#createFabElement({
            layer,
            className: definition.className,
                    domain: definition.domain,
                    subscriptions: definition.subscriptions,
            parameters: {}, 
            style: definition.style || [],
            parent: parent,
            contractFulfillment: await definition.contractFulfillment,
            outputContractFulfillment: await definition.outputContract,
            id: id,
            owner: this
        })
        this.#UIdefinition(layer)[version][id] = definition
        
    return collectionElement
    }    

    async #intent2Owner({type, intent, async, sourceLayer, targetLayer}) {
        return await this.#messenger.sendIntent({sender: this, recipient: this.#owner, intentType: type, intent: intent, sourceLayer, targetLayer, token: this.#messengerToken, async: async})
    }


    // ------------------------------------------------------------------------------------------------------------------------------------
    //         Internal Properties
    // -------------------------------------------------------------------------------------------------------------------------------------
           
    
    #owner = null
    #kuinu
    #debug = false

    // connect to framework
    #gate
    #gateToken = {}
    #messenger
    #messengerToken = {}
    #consumerContractHandler
    #ownerContractHandler
    #contractToken = {}
    #dataResolver

    // fallback defaults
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
        stateMachine: ()=>{return { // external statemachine default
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
        UIdefinition: {
            default: {}
        },
    }

    // Layered API definition

    // state machine
    #externalStatemachines = new Map() // independent user-defined state machines
    #externalStatemachine // default layer for transitional Messenger integration
    #externalStatemachineToken = {}    

    #internalStatemachine // framework-level statemachine
    #internalStatemachineToken = {}    
    #internalStatemachineDefinition = {
        defaultState: "Instantiated",
        initialAction: "create",
        rules: {                    
            Instantiated: {definition: {id: 0, priority: 0},
                actions: {
                    activate: {interState: "Activating", target: "Activated", action: async () => {
                        if (this.#debug) {console.log(`✴️ [${this.id}] | interactionComponent activating`)}
                        this.#validateDeclaredLayers()
                        this.#initializeChildStatemachine()
                        await this.#initializeChildMessenger()
                        await this.#initializeContractHandling()  
                        for (const definition of this.#layers.values()) {
                            if (definition.onInitialize !== undefined) {
                                if (typeof definition.onInitialize !== "function") throw new Error("InteractionComponent | invalid onInitialize hook")
                                await definition.onInitialize()
                            }
                        }
                        if (this.#debug) {console.log(`✴️ [${this.id}] | interactionComponent activated`)}
                        return true                     
                    }},    
                }
            },    
            Activating: {definition: {id: 0, priority: 0}, actions: {}},  
            Activated: {definition: {id: 0, priority: 0}, actions: {},},              
        }         
    }    

    #content = new Map()
    #uiDefinitions = new Map()
    #layers = new Map()
    #defaultLayer

    #layerContent(layer) {
        this.#layerDefinition(layer)
        if (!this.#content.has(layer)) this.#content.set(layer, Object.create(null))
        return this.#content.get(layer)
    }

    #layerDefinition(layer = this.#layer) {
        if (!this.#layers.has(layer)) {throw new Error(`[${this.id}] unknown layer '${layer}'`)}
        return this.#layers.get(layer)
    }

    #classDeclaration(layer) {
        const declarations = this.constructor.kuinuDeclarations
        return declarations && Object.hasOwn(declarations, layer) ? declarations[layer] : undefined
    }

    #validateDeclaredLayers() {
        for (const layer of Object.keys(this.constructor.kuinuDeclarations ?? {})) {
            if (!this.#layers.has(layer)) throw new Error(`[${this.id}] missing instance definition for declared layer '${layer}'`)
        }
    }

    #dataModel(layer = this.#layer) {
        const definition = this.#layerDefinition(layer)
        return typeof definition.dataModel === 'function' ? definition.dataModel() : this.#defaults.dataModel
    }

    #inputContract(layer = this.#layer) {
        const declaration = this.#classDeclaration(layer)
        if (!declaration) throw new Error("Missing class declaration: " + layer)
        return {...this.#defaults.inputContract, ...declaration.dataContract?.input}
    }

    #outputContract(layer = this.#layer) {
        const declaration = this.#classDeclaration(layer)
        if (!declaration) throw new Error("Missing class declaration: " + layer)
        return {...this.#defaults.outputContract, ...declaration.dataContract?.output}
    }

    // Output declarations describe the interface; fulfillment stays on the instance.
    #outputFulfillment(layer = this.#layer) {
        const definition = this.#layerDefinition(layer)
        const contract = this.#outputContract(layer)
        const fulfillment = definition.outputFulfillment?.() ?? {}
        for (const type of ["value", "binding", "callback"]) {
            for (const name of Object.keys(contract[type])) {
                if (!Object.hasOwn(fulfillment[type] ?? {}, name)) {
                    throw new Error(`[${this.id}] missing output fulfillment '${layer}.${type}.${name}'`)
                }
                if (type !== "value" && typeof fulfillment[type][name] !== "function") {
                    throw new Error(`[${this.id}] invalid output fulfillment '${layer}.${type}.${name}'`)
                }
            }
            for (const name of Object.keys(fulfillment[type] ?? {})) {
                if (!Object.hasOwn(contract[type], name)) throw new Error(`[${this.id}] undeclared output fulfillment '${layer}.${type}.${name}'`)
            }
        }
        return fulfillment
    }

    #intentContract(layer = this.#layer) {
        const declaration = this.#classDeclaration(layer)
        if (!declaration) throw new Error("Missing class declaration: " + layer)
        return {...this.#defaults.intentContract, ...declaration.intentContract}
    }

    #config(layer = this.#layer) {
        return this.#layerDefinition(layer).configuration?.() ?? {}
    }

    #onRender(layer = this.#layer) {
        return this.#layerDefinition(layer).onRender
    }

    #UIdefinition(layer = this.#layer) {
        if (!this.#uiDefinitions.has(layer)) {
            const definition = this.#layerDefinition(layer).UIdefinition?.() ?? {default: {}}
            this.#uiDefinitions.set(layer, Object.fromEntries(Object.entries(definition).map(([version, elements]) => [version, {...elements}])))
        }
        return this.#uiDefinitions.get(layer)
    }

    // ------------------------------------------------------------------------------------------------------------------------------------
    //      Constructor
    // -------------------------------------------------------------------------------------------------------------------------------------        

    constructor({id, owner, parent, kuinu, messenger, parameters, events, contractHandler, style, bootstrapInteractionComponent}) {
        super({id, owner, parent, kuinu, messenger, parameters, events, contractHandler, style, bootstrapInteractionComponent: {
            renderContent: async (args)=>{
               await this.#renderContent(args)
            },
        }});

        this.#kuinu = kuinu
        this.#messenger = messenger;
        this.#owner = owner

        this.#internalStatemachine = new StateMachine({
            parent: this, 
            token: this.#internalStatemachineToken, 
            lifecycleDefinition: this.#internalStatemachineDefinition
        })        
        
        this.#gate = new Gate({
            accessToken: this.#gateToken,
            parent: this,
            parentClass: "InteractionComponent",
            expose: {
                'connectInteractionComponent2kuinu': {
                    default: async (args)=>{
  
                    },
                    activate: async ()=>{
                        // post-constructor activities (#definition requires complete construction of child classes)
                        return await this.#internalStatemachine.transition({requestor: this, action: "activate", token: this.#internalStatemachineToken, parameters: {}})
                    }                         
                },
                'connectChild': {
                    default: ()=>{}
                },                
            
            },
            accept: {
                'connectFabelement2owner': {localId: 'connectOwnedFabelement', level: 'instance'},
                'connectFabelement2parent': {localId: 'connectChildFabelement', level: 'instance', return: 'connectChild'},
                'connectKuinu2InteractionComponent': {localId: 'connectKuinu', level: 'instance'},
            }    
        })   
        
        this.#gate.expose({entity: kuinu, service: 'connectInteractionComponent2kuinu', accessToken: this.#gateToken}) 
        this.#consumerContractHandler = contractHandler
        this.#ownerContractHandler = new ContractHandler({parent: this})

    }


    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Child Class Initialization
    // -------------------------------------------------------------------------------------------------------------------------------------

    async #stateChange({action, args, response = false, layer = this.#layer}) {
        const machine = this.#externalStatemachines.get(layer)
        if (!machine) {throw new Error(`[${this.id}] unknown state machine layer '${layer}'`)}
        return await machine.transition({
            requestor: this,
            action: action,
            parameters: args,
            response,
            token: this.#externalStatemachineToken
        })
    }

    #initializeChildStatemachine() {
        for (const [layer, definition] of this.#layers) {
            const stateMachine = typeof definition.stateMachine === 'function' ? definition.stateMachine : this.#defaults.stateMachine
            this.#externalStatemachines.set(layer, new StateMachine({
                parent: this,
                token: this.#externalStatemachineToken,
                lifecycleDefinition: stateMachine(),
                layer: layer
            }))
        }
        this.#externalStatemachine = this.#externalStatemachines.get(this.#layer)  
    }

    async #initializeChildMessenger() {
        const intentContracts = Object.fromEntries(
            [...this.#layers.keys()].map(layer => [layer, this.#intentContract(layer)])
        )
        await this.#messenger.register({
            entity: this,
            owner: this.#owner,
            token: this.#messengerToken,
            intentContract: intentContracts[this.#layer],
            intentContracts,
            defaultLayer: this.#layer,
            receiveIntent: async args => await this.#receiveIntent(args)
        })
    }


   async #initializeContractHandling() {
        
        this.#ownerContractHandler.registerFulfiller({requestor: this, entity: this, type: "interactionComponent", token: this.#contractToken})
        this.#consumerContractHandler.registerConsumer({requestor: this, entity: this, type: "interactionComponent", contractDefinition: Object.fromEntries([...this.#layers.keys()].map(layer => [layer, this.#inputContract(layer)])), defaultLayer: this.#layer, token: this.#contractToken})   
        this.#consumerContractHandler.registerFulfiller({requestor: this, entity: this, type: "interactionComponent", token: this.#contractToken})
        this.#consumerContractHandler.registerOutputContract({fulfiller: this, consumer: this.owner, contract: this.#outputFulfillment(this.#layer), outputContracts: Object.fromEntries([...this.#layers.keys()].map(layer => [layer, this.#outputFulfillment(layer)])), defaultLayer: this.#layer, token: this.#contractToken})

        this.#dataResolver = new DataResolver({
            parent: this,
            model: this.#dataModel()
            })            
    }


    // -------------------------------------------------------------------------------------------------------------------------------------
    //          Data Handling
    // -------------------------------------------------------------------------------------------------------------------------------------

    async #callContract({type, name, inputOutput = 'input', fulfiller, layer}) {
        let result

        if (inputOutput == 'input') {
            result = await this.#consumerContractHandler.callContract({consumer: this, type: type, name: name, layer: layer ?? this.#layer, token: this.#contractToken})
        }
        else {
            result = await this.#ownerContractHandler.callContract2({consumer: this, fulfiller: fulfiller, type: type, name: name, layer, token: this.#contractToken})
        }
        
        return result
    }



    async #setBGPic(path) {
        await this.#gate.invoke({
            entity: this.#kuinu,
            service: 'connectKuinu',
            functionname: 'setBGPic',
            args: path
        })        
    }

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

    async #receiveIntent({intent, args, senderId, senderClass, async, id, targetLayer = this.#layer, strict = false}) {
        const mapping = this.#layerDefinition(targetLayer).intentMapping?.()
        const action = this.#resolveInboundAction({mapping, intent, senderId, senderClass})
        if (action === undefined) return {outcome: "ignored", context: {reason: "intentNotMapped"}}
        if (!this.#externalStatemachines.has(targetLayer)) {
            console.error(`[${this.id}] unknown intent target layer '${targetLayer}'`)
            throw new Error("InteractionComponent | unknown intent target layer: " + targetLayer)
        }
        if (intent === 'start') {
            console.log(`✴️ [${this.id}] | starting...`)
        }
        if (async) {return await this.#externalStatemachines.get(targetLayer).transition({
            requestor: this,
            action,
            strict,
            response: true,
            parameters: args,
            token: this.#externalStatemachineToken,
            async: async
        })} else
        {
        return this.#externalStatemachines.get(targetLayer).transition({
            requestor: this,
            action,
            strict,
            response: true,
            parameters: args,
            token: this.#externalStatemachineToken,
            async: async
        })            
        }
    }



    #recursiveCheck(entity) {
        // check if the 'to be created' InteractionComponent is actually one of its own parents, which would create a recursive pattern
        if (!entity) {
            console.error(`✴️ [${this.id}] recursiveCheck | entity does not exist`)
            return
        }
        const lineage = {}
        let check = false
        let current = this

        while (current) {
            lineage[current.constructor._className] = current
            current = current.owner
        }

        if (lineage[entity.constructor._className]) {check = true}

        return check
    }

    async #renderContent({version = 'default'}) {
        // render each declaration independently in registration order.
        for (const layer of this.#layers.keys()) await this.#renderLayer({layer, version})
    }

    async #renderLayer({layer, version}) {

        if (this.#debug) {console.log(`✴️ [${this.id}] InteractionComponent | rendering UI components, in version '${version}'`)}
        if (!this.#UIdefinition(layer)?.[version]) {
            console.error(`✴️ [${this.id}] InteractionComponent | no UI definition for version ${version}`)
            return
        }

        
        for (let elId in this.#UIdefinition(layer)[version]) {
            const elDefinition = this.#UIdefinition(layer)[version][elId]

            if (!this.#layerContent(layer)[elId]) {

                // create element if not yet existing && condition is met
                const condition = typeof elDefinition.condition === 'function' ? await elDefinition.condition() : (elDefinition.condition ?? true)
                if (!!condition) {

                    let parent
                    if (typeof(elDefinition.parent) === 'string') {
                        parent = this.#layerContent(elDefinition.parentLayer ?? layer)[elDefinition.parent].entity
                    }
                    else {
                        parent = elDefinition.parent
                    }

                    await this.#createFabElement({
                        layer,
                        className: elDefinition.className,
                        domain: elDefinition.domain,
                        subscriptions: elDefinition.subscriptions,
                        parameters: elDefinition.parameters,
                        events: elDefinition.events,
                        style: elDefinition.style,
                        parent: parent,
                        contractFulfillment: elDefinition.contractFulfillment,
                        id: elId,
                        version: version
                    })
                    
                }
            }
        }

        if (this.#onRender(layer)) {
            await this.#onRender(layer)()
        }

    }



    async #createFabElement({className, domain, subscriptions, parameters, style, parent, owner = this, contractFulfillment = {}, outputContractFulfillment = {}, events, id, version, layer = this.#layer}) {

        if (!id || !className || !contractFulfillment) {
            if (!id) {console.error(`▶️ [${this.id}] instantiate InteractionComponent | id is missing`)}
            if (!className) {console.error(`▶️ [${this.id}] instantiate InteractionComponent [${id}] | className is missing`)}
            if (!contractFulfillment) {console.error(`▶️ [${this.id}] instantiate InteractionComponent [${id}] | contractFulfillment is missing`)}
        }

        const newFabelement = await this.#gate.invoke({
            entity: this.#kuinu,
            service: 'connectKuinu',
            functionname: 'createElement',
            args: {
                requestor: this,
                owner: owner,
                className: className,
                domain,
                subscriptions,
                events: events,
                id: id,
                parent: parent,
                parameters: parameters,
                style: style,
                contractHandler: this.#ownerContractHandler
            }
        })
        
        if (this.#recursiveCheck(newFabelement)) {
            console.error(`✴️ [${this.id}] create InteractionComponent | Recursion detected when trying to create an InteractionComponent of class "${className}" (id: "${id}"). This class is a parent.`)
            return
        }
        if (!newFabelement) {
            console.error(`✴️ [${this.id}] InteractionComponent | tried to create entity ${id} but this did not work`)
        }
        else {
            if (newFabelement.constructor.type === "interactionComponent") {
                this.#ownerContractHandler.registerContract({fulfiller: this, consumer: newFabelement, className: className, contract: contractFulfillment, token: this.#contractToken})
            }
            
            this.#layerContent(layer)[id] = {
                entity: newFabelement,
                version: version
            }

            if (this.#debug) {console.log(`✴️ [${this.id}] InteractionComponent | materializing ${newFabelement.id}`)}
            await this.#gate.invoke({
                entity: this.#kuinu,
                service: 'connectKuinu',
                functionname: 'materializeElement',
                args: newFabelement
            })
        }

        return newFabelement
    }

    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Intent Handling
    // -------------------------------------------------------------------------------------------------------------------------------------

    async #sendIntent({recipient, ancestor, intentType, intent, asynch, async: asynchronous, sourceLayer, targetLayer}) {
        return await this.#messenger.sendIntent({
            sender: this, 
            recipient: recipient,
            ancestor,
            intentType: intentType,
            intent: intent, 
            token: this.#messengerToken,
            async: asynchronous ?? asynch,
            sourceLayer,
            targetLayer
        })
    }

    
}
