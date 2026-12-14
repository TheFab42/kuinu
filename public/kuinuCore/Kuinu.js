/**
 * @kuinuComponent
 * @name Kuinu
 * @file public/kuinuCore/Kuinu.js
 *
 * @purpose
 * Central runtime coordinator and bootstrap entry point for a Kuinu application.
 *
 * @responsibilities
 * - Initialize runtime infrastructure and load domain declarations
 * - Create and register framework instances and connect their capabilities
 * - Coordinate materialization and presentation operations
 * - Manage responsive breakpoint registration
 * - Coordinate owner-authorized destruction and registration failure cleanup
 *
 * @interfaces
 * - ModuleRegistry: domain loading, class resolution and instance identity
 * - Gate: framework service connections
 * - Messenger: registration and intent routing
 * - ContractHandler: fulfillment infrastructure
 * - InstanceLifecycle: admission and destruction
 * - StateMachine: bootstrap behavior
 * - Workspace and FabElement: visual materialization
 * - Entry Orchestrator: application startup
 *
 * @architecturalContext
 * Coordinates framework mechanics rather than application business logic. Delegates domain authorization, behavioral execution and presentation policy to dedicated components. Destruction acceptance is distinct from completion.
 *
 * @internalStructure
 * - Bootstrap state machine and configuration
 * - Gate service definitions and instance factories
 * - Materialization promise cache
 * - Registration and subscription coordination
 * - Presentation reverse tracking and disposal helpers
 * - Internal BreakpointManager
 */

import { Gate } from "./Gate.js"
import { ModuleRegistry } from "./ModuleRegistry.js";
import { SemanticResolver } from "./SemanticResolver.js"
import { Messenger } from "./Messenger.js";
import { Workspace } from "./Workspace.js";
import { FabElement } from "./FabElement.js";
import { ContractHandler } from "./ContractHandler.js";
import { StateMachine } from "./StateMachine.js";
import { InstanceLifecycle } from "./InstanceLifecycle.js";

export class Kuinu {
    static declaration = {
        "identity": {
            "id": "Kuinu",
            "name": "Kuinu",
            "type": "Infrastructure"
        },
        "semantics": {
            "description": "Coordinates bootstrap, registry, runtime services, entry orchestration and presentation; does not implement application business logic."
        },
        "properties": {},
        "relations": {
            "implements": [
                "frameworkBootstrap"
            ]
        }
    }


    static type = "Kuinu"
    static get version() { return "5.0.0-rc.1"; }
    static get codename() { return "Nadira"; }
    static get releaseName() {
        return `${this.codename} v${this.version}`;
    }
    static get NPG()     { return "#C7F000"; }    
    // NPG — Nadira Protocol Green
    // Canonical Kuinu color, defined September 2026.
    // Color definition: ChatGPT (OpenAI)    
    // Do not "improve".    


    // ---------------------------------------------------------------------------------------------------------------------------------
    //      Public API
    // ---------------------------------------------------------------------------------------------------------------------------------

    get id () {return this.#id}   
    async start() {
        return await this.#statemachine.transition({requestor: this, action: "bootstrap", token: this.#statemachineToken, parameters: {}})
    } 

    // ---------------------------------------------------------------------------------------------------------------------------------
    //      Protected API
    // ---------------------------------------------------------------------------------------------------------------------------------

    async accept(connector) {
        this.#gate.accept({accessToken: this.#gateToken, connection: connector})
    }  

    #responsiveLayoutUnregister

    #registerResponsive(args) {
        this.#responsiveLayoutRegister(args)     
    }

    async #createFabElement({requestor, className, domain, id, owner, parent, contractHandler, events, parameters, style, subscriptions, layer, registerInputContract, compositionToken}) {

        this.#instanceLifecycle.assertAlive(requestor)
        this.#instanceLifecycle.assertAlive(owner)
        this.#instanceLifecycle.assertAlive(parent)
        if (!requestor || !className ||!id || !owner || !parent) {
            if (!requestor) {console.error(`⭐️ [kuinu] create Element | requestor is missing`)}
            if (!className) {console.error(`⭐️ [kuinu] create Element | className is missing`)}
            if (!id) {console.error(`⭐️ [kuinu] create Element | id is missing`)}
            if (!owner) {console.error(`⭐️ [kuinu] create Element | owner is missing`)}
            if (!parent) {console.error(`⭐️ [kuinu] create Element | parent is missing`)}
            throw new Error("Kuinu | missing mandatory element factory arguments")
        }
        else {
            const classDefinition = (await this.#getModule({className, domain, requestor}))?.classDefinition   
            if (!classDefinition) {
                throw new Error(`⭐️ [kuinu] create FabElement || ${requestor.id} tried to create a FabElement with the class name '${className}' however such a module does not exist.`)
            }
            else {
                this.#instanceLifecycle.assertAlive(requestor)
                this.#instanceLifecycle.assertAlive(owner)
                this.#instanceLifecycle.assertAlive(parent)
                const newElement = new classDefinition({
                    id: id,
                    owner: owner,
                    parent: parent,
                    kuinu: this,
                    messenger: this.#messengerAPI,
                    registry: this.#registry,
                    contractHandler: contractHandler,
                    parameters: parameters,
                    events: events, 
                    style: style,
                });  
                
                await this.#registerInstance(newElement, owner, undefined, layer, compositionToken)
                try {
                // initialize post-constructor activities for InteractionComponents
                if (newElement.constructor.type != 'FabElement') {
                    const isActivated = await this.#gate.invoke({
                        entity: newElement,
                        service: 'connectInteractionComponent',
                        functionname: 'activate',
                        args: {registerInputContract: registerInputContract ? () => registerInputContract(newElement) : undefined}
                    })
                    if (isActivated !== true) throw new Error("Kuinu | IC activation failed: " + id)
                }
                if (newElement.constructor.type !== 'FabElement') await this.#applyInstantiationSubscriptions(newElement, owner, subscriptions)
                else if (subscriptions !== undefined) throw new Error("Kuinu | FabElement does not support subscriptions")
                } catch (error) {
                    await this.#cleanupFailedRegistration(newElement, error)
                    throw error
                }
                return newElement                 
            }    

     
        } 
    }    

    async #createWorkspace({requestor, id, owner, parent, style, parameters, compositionToken}) {
        this.#instanceLifecycle.assertAlive(requestor)
        this.#instanceLifecycle.assertAlive(owner)
        this.#instanceLifecycle.assertAlive(parent)
        if (!requestor || !id || !owner || (parent === undefined)) {
            if (!requestor) {console.error(`⭐️ [kuinu] create Workspace | requestor is missing`)}
            if (!id) {console.error(`⭐️ [kuinu] create Workspace | id is missing`)}
            if (!owner) {console.error(`⭐️ [kuinu] create Workspace | owner is missing`)}
            if (parent === undefined) {console.error(`⭐️ [kuinu] create Workspace | parent is missing`)}
            throw new Error("Kuinu | missing mandatory workspace factory arguments")
        }        
        
        const myWorkspace = new Workspace({
            id: id,
            owner: owner,
            parent: parent,
            kuinu: this,
            registry: this.#registry,
            style: style,
            parameters: parameters
        });       

        await this.#registerInstance(myWorkspace, owner, 'kuinu.Workspace', undefined, compositionToken)
        return myWorkspace
    
    }    

    async #createOrchestrator({requestor, className, id, owner, workspace, domain, subscriptions, compositionToken, contractHandler = this.#contractHandler}) {
        this.#instanceLifecycle.assertAlive(requestor)
        this.#instanceLifecycle.assertAlive(owner)
        this.#instanceLifecycle.assertAlive(workspace)
        if (!requestor || !className || !id || !owner || !workspace) {
            if (!requestor) {console.error(`⭐️ [kuinu] create Orchestrator | requestor is missing`)}
            if (!className) {console.error(`⭐️ [kuinu] create Orchestrator | className is missing`)}
            if (!id) {console.error(`⭐️ [kuinu] create Orchestrator | id is missing`)}
            if (!owner) {console.error(`⭐️ [kuinu] create Orchestrator | owner is missing`)}
            if (!workspace) {console.error(`⭐️ [kuinu] create Orchestrator | workspace is missing`)}
            throw new Error("Kuinu | missing mandatory orchestrator factory arguments")
        }
        else {

            const classDefinition = (await this.#getModule({className, domain, requestor}))?.classDefinition   
            if (!classDefinition) {
                console.error(`⭐️ [kuinu] create orchestrator | ${requestor.id} tried to create an orchestrator with the class name '${className}' however such a module does not exist (or has incorrect data in the domainModel)`)
            }
            else {
            this.#instanceLifecycle.assertAlive(requestor)
            this.#instanceLifecycle.assertAlive(owner)
            this.#instanceLifecycle.assertAlive(workspace)
            const myOrchestrator = new classDefinition ({
                id: id,
                kuinu: this,
                owner: owner,
                workspace: workspace, 
                messenger: this.#messengerAPI,
                contractHandler: contractHandler
            })


            await this.#registerInstance(myOrchestrator, owner, undefined, undefined, compositionToken)
            try {
            const initialized = await this.#gate.invoke({
                entity: myOrchestrator,
                service: 'connectOrchestrator',
                functionname: 'initialize',
                args: {}
            })
            if (initialized !== true) throw new Error("Kuinu | Orchestrator initialization failed: " + id)
            await this.#applyInstantiationSubscriptions(myOrchestrator, owner, subscriptions)
            // connect the orchestrator with its workspace
            await this.#gate.invoke({
                entity: workspace,
                service: 'connectWorkspace',
                functionname: 'registerOrchestrator',
                args: myOrchestrator
            })  
            

            } catch (error) {
                await this.#cleanupFailedRegistration(myOrchestrator, error)
                throw error
            }
            return myOrchestrator

            }            

        }        
    }    

    async #connectWorkspace({workspace, orchestrator}) {
        if (!workspace || !orchestrator) {
            if (!workspace) {console.error(`⭐️ [kuinu] connect Workspace | workspace is missing`)}
            if (!orchestrator) {console.error(`⭐️ [kuinu] connect Workspace | orchestrator is missing`)}
            return
        }

        await this.#gate.invoke({
            entity: workspace,
            service: 'connectWorkspace',
            functionname: 'registerOrchestrator',
            args: orchestrator
        })              
    }    

    #presentationWorkspaces = new WeakMap()
    #instanceLifecycle = new InstanceLifecycle()
    #materializationRequests = new WeakMap()

    async #materializeFabElement(element) {
        this.#instanceLifecycle.assertAlive(element)
        // One materialization attempt per instance, including Workspace slots.
        // Retain failures: a partially materialized instance must not be retried implicitly.
        let request = this.#materializationRequests.get(element)
        if (!request) {
            request = Promise.resolve().then(async () => {
                this.#instanceLifecycle.assertAlive(element)
                if (element.state !== "Materialized") {
                    await this.#gate.invoke({
                        entity: element,
                        service: 'connectFabelement',
                        functionname: 'stateTransition',
                        args: {action: "materialize"}
                    })
                }
                if (element.state !== "Materialized") {
                    throw new Error(`Kuinu | [${element.id}] materialization did not complete: ${element.state}`)
                }
                this.#instanceLifecycle.assertAlive(element)
                if (element.constructor.type === 'Workspace') {
                    await this.#gate.invoke({
                        entity: element,
                        service: 'connectWorkspace',
                        functionname: 'materializeSlots',
                        args: {}
                    })
                }
                return true
            })
            this.#materializationRequests.set(element, request)
        }
        return await request
    }


    async #registerInstance(entity, owner, moduleId, layer, compositionToken) {
        await this.#gate.invoke({entity: this.#registry, service: "connectRegistry", functionname: "registerInstance", args: {entity, owner, moduleId, layer, compositionToken}})
    }

    async #createAPI({className, domain, id, parentWorkspace, orchestrator, triggerIntent, subscriptions, compositionToken}, requestor) {
        this.#instanceLifecycle.assertAlive(requestor)
        this.#instanceLifecycle.assertAlive(parentWorkspace)
        const module = await this.#getModule({className, domain, requestor, type: "api"})
        if (!module) throw new Error("Kuinu | unknown API: " + className)
        this.#instanceLifecycle.assertAlive(requestor)
        this.#instanceLifecycle.assertAlive(parentWorkspace)
        const api = new module.classDefinition({id, parentOrchestrator: requestor, parentWorkspace, kuinu: this, orchestrator, triggerIntent,
            messenger: this.#messengerAPI})
        await this.#registerInstance(api, requestor, undefined, undefined, compositionToken)
        try {
            await api.initializeMessenger()
            await this.#applyInstantiationSubscriptions(api, requestor, subscriptions)
        } catch (error) {
            await this.#cleanupFailedRegistration(api, error)
            throw error
        }
        return api
    }

    async #applyInstantiationSubscriptions(entity, owner, subscriptions) {
        try {
            const connect = args => this.#messengerAPIprivate.connectInstantiation({owner, masterToken: this.#messengerToken, ...args})
            await connect({sender: entity, recipient: owner, automatic: true})
            await this.#messengerAPIprivate.establishDeclaredSubscriptions({
                declarer: entity,
                masterToken: this.#messengerToken
            })
            if (subscriptions === undefined) return
            if (!Array.isArray(subscriptions)) {
                if (!subscriptions || typeof subscriptions !== "object" || Object.keys(subscriptions).some(key => !["outbound", "connections"].includes(key))) throw new Error("Kuinu | invalid subscriptions")
                if (subscriptions.outbound !== undefined) {
                    if (!Array.isArray(subscriptions.outbound) || !subscriptions.outbound.length) throw new Error("Kuinu | invalid outbound subscriptions")
                    await connect({sender: owner, recipient: entity, intents: subscriptions.outbound})
                }
                subscriptions = subscriptions.connections ?? []
                if (!Array.isArray(subscriptions)) throw new Error("Kuinu | invalid subscription connections")
            }
            const recipients = new Set()
            for (const subscription of subscriptions) {
                if (!subscription || !subscription.recipient || !Array.isArray(subscription.intents) || !subscription.intents.length ||
                    Object.keys(subscription).some(key => !["recipient", "intents"].includes(key))) {
                    throw new Error("Kuinu | invalid instantiation subscription")
                }
                if (recipients.has(subscription.recipient)) throw new Error("Kuinu | duplicate subscription recipient")
                recipients.add(subscription.recipient)
                await this.#messengerAPIprivate.connectInstantiation({owner, sender: entity, recipient: subscription.recipient, intents: subscription.intents, masterToken: this.#messengerToken})
            }
        } catch (error) {
            throw error
        }
    }

    async #prepareWorkspaceDisposal(workspace) {
        const invokeCleanup = (entity, service, functionname, args) => this.#gate.invokeCleanup({
            entity, service, functionname, args, accessToken: this.#gateToken
        })
        const inventory = await invokeCleanup(workspace, "connectWorkspace", "prepareDisposal", {})
        const slots = new Set(inventory.slots.map(slot => slot.entity))
        for (const entity of inventory.presentations) {
            const parent = entity.parent
            if (slots.has(parent)) await invokeCleanup(entity, "connectFabelement", "detachStructure", {expectedParent: parent})
            await invokeCleanup(workspace, "connectWorkspace", "releasePresentation", {entity})
            const workspaces = this.#presentationWorkspaces.get(entity)
            workspaces?.delete(workspace)
            if (!workspaces?.size) this.#presentationWorkspaces.delete(entity)
        }
        for (const slot of inventory.slots) {
            await invokeCleanup(slot.entity, "connectFabelement", "detachStructure", {expectedParent: workspace})
        }
    }

    // Owner-authorized nonblocking destruction coordination.
    #destroyOwnedTree({entity, requestor, cleanupResources = async () => {}}) {
        if (typeof cleanupResources !== "function") throw new Error("Kuinu | destruction resource cleanup required")
        return this.#instanceLifecycle.requestDestruction({
            entity,
            requestor,
            prepare: async target => {
                if (target instanceof Workspace) await this.#prepareWorkspaceDisposal(target)
            },
            ownedInstances: async owner => {
                return await this.#gate.invoke({
                    entity: this.#registry, service: "connectRegistry",
                    functionname: "ownedInstances", args: {owner}
                })
            },
            cleanup: async target => {
                for (const workspace of [...(this.#presentationWorkspaces.get(target) ?? [])]) {
                    await this.#gate.invokeCleanup({
                        entity: workspace, service: "connectWorkspace", functionname: "releasePresentation",
                        args: {entity: target}, accessToken: this.#gateToken
                    })
                    this.#presentationWorkspaces.get(target)?.delete(workspace)
                }
                this.#presentationWorkspaces.delete(target)
                await cleanupResources(target)
                if (target instanceof FabElement) {
                    this.#responsiveLayoutUnregister?.({fabElement: target})
                    await this.#gate.invokeCleanup({
                        entity: target, service: "connectFabelement", functionname: "releaseResources",
                        args: {}, accessToken: this.#gateToken
                    })
                }
                ContractHandler.releaseEntity(target)
                await this.#messengerAPIprivate.unregister({entity: target, masterToken: this.#messengerToken})
                await this.#gate.invoke({
                    entity: this.#registry, service: "connectRegistry",
                    functionname: "unregisterDestroyedInstance", args: {entity: target}
                })
                await this.#messengerAPIprivate.refreshSubscriptions({masterToken: this.#messengerToken})
                this.#gate.releaseEntity({entity: target, accessToken: this.#gateToken})
            }
        })
    }

    #destructionStatus({entity, requestor}) {
        return this.#instanceLifecycle.destructionStatus({entity, requestor})
    }

    async #cleanupFailedRegistration(entity, originalError) {
        // Registration cleanup only; complete instance destruction is a separate lifecycle concern.
        this.#instanceLifecycle.failRegistration(entity)
        try {
            await this.#messengerAPIprivate.unregister({entity, masterToken: this.#messengerToken})
        } catch (error) {
            console.error("Kuinu | Messenger cleanup failed", error, originalError)
        }
        try {
            await this.#gate.invoke({entity: this.#registry, service: "connectRegistry", functionname: "unregisterInstance", args: {entity}})
        } catch (error) {
            console.error("Kuinu | registry cleanup failed", error, originalError)
        }
    }

    async #getModule({className, domain, requestor, type}) {
            const myResult = await this.#gate.invoke({
                entity: this.#registry,
                service: 'connectRegistry',
                functionname: 'getModule',
                args: {className, domain, requestor, type}
            })      
            return myResult
    }    

    // ---------------------------------------------------------------------------------------------------------------------------------
    //         Internal Properties
    // ---------------------------------------------------------------------------------------------------------------------------------

    #debug = false
    #gate
    #gateToken = {}

    #id
    #appId
    #appVersion
    #responsive
    #initialLayout

    #domainModelPath
    #css
    #icon

    #kuinuRootShell
    #shellStyle = [
        {
        when: {breakpoint: "screen"},  
        style: {display: "grid", width: "100%", minWidth: "0", gridTemplateAreas: '"header" "main"', gridTemplateColumns: "minmax(0, 1fr)", backgroundColor: "transparent"}
        },       
        {
        when: {breakpoint: "laptop"},  
        style: {display: "grid", width: "100%", minWidth: "0", gridTemplateAreas: '"header" "main"', gridTemplateColumns: "minmax(0, 1fr)", backgroundColor: "transparent"}
        },      
        {
        when: {breakpoint: "mobile"},  
        style: {display: "grid", width: "100%", gridTemplateAreas: '"header" "main" "footer"', gridTemplateColumns: "100%", backgroundColor: "transparent"}
        },                      
    ]
    #entryOrchestrator

    #breakpointManager
    #registry
    #semanticResolver
    #responsiveLayoutRegister

    #breakpointDefinition = {}
    #messenger = {} // object
    #messengerAPI 
    #messengerAPIprivate
    #messengerToken = {}

    #runtimeContext

    #contractHandler
    #contractToken = {}

    #statemachine
    #statemachineToken = {} // token object for statemachine access     
    #statemachineDefinition = {
        defaultState: "Instantiated",
        rules: {    
            Instantiated: {definition: {id: 0, priority: 0},
                actions: {
                    bootstrap: {interState: "Bootstrapping", target: "Bootstrapping", action: async () => {
                        const success = await this.#bootstrap()

                        if (success) {
                            console.log(`⭐️ [kuinu] booting | boot [${this.#appId}]`)
                            await this.#statemachine.transition({
                                requestor: this,
                                action: "boot",
                                token: this.#statemachineToken
                            })
                        }
                        else {
                            throw new Error("Kuinu bootstrap failed")
                        }
                    }},    
                }
            },    
            Bootstrapping: {definition: {id: 0, priority: 0}, 
                actions: {
                    boot: {interState: "Booting", target: "Booted", action: async () => {
                        await this.#boot()
                    }},    
                    bootstrap: {action: () => {
                        console.log(`⭐️ [kuinu] starting | this instance has already been bootstrapped`);
                    }},                      
                },          
            },  
            Booting: {definition: {id: 0, priority: 0}, actions: {
                    boot: {action: () => {
                        console.log(`⭐️ [kuinu] starting | this instance has already been booted`);
                    }},     
                    bootstrap: {action: () => {
                        console.log(`⭐️ [kuinu] starting | this instance has already been bootstrapped`);
                    }},                     
                },},  
            Booted: {definition: {id: 0, priority: 0}, actions: {
                    boot: {action: () => {
                        console.log(`⭐️ [kuinu] starting | this instance has already been booted`);
                    }},    
                    bootstrap: {action: () => {
                        console.log(`⭐️ [kuinu] starting | this instance has already been bootstrapped`);
                    }},                        
                },},                   
        }    
    }
    
    // ---------------------------------------------------------------------------------------------------------------------------------
    //         Constructor
    // ---------------------------------------------------------------------------------------------------------------------------------
    
    constructor({appId, version, entryOrchestrator, icon, responsive, initialLayout, domainModel, css}){   

        console.log(`⭐️ [kuinu] initializing | framework version: Kuinu ${this.constructor.releaseName}`);
        this.#id = 'kuinu'
        this.#statemachine = new StateMachine({
            parent: this, 
            token: this.#statemachineToken, 
            lifecycleDefinition: this.#statemachineDefinition
        })        
        this.#appId = appId || crypto.randomUUID()
        this.#appVersion = version || '1.0'
        this.#entryOrchestrator = entryOrchestrator
        this.#responsive = responsive || []
        this.#initialLayout = initialLayout || {
                header: { max: 1, gridArea: "header", policies: ["Invisible", "Replace", "Coexist"]},
                main: { max: 1, gridArea: "main", policies: ["Invisible", "Replace", "Coexist"]},
                sidebarLeft: { max: 1, gridArea: "sidebarLeft", policies: ["Invisible", "Replace", "Coexist"]},
                sidebarRight: { max: 1, gridArea: "sidebarRight", policies: ["Invisible", "Replace", "Coexist"]},
                footer: { max: 1, gridArea: "footer", policies: ["Invisible", "Replace", "Coexist"]},
                modal: { max: 1, gridArea: "modal", policies: ["Invisible", "Replace", "Coexist"]},                
            }

        if (!domainModel) throw new Error('Kuinu | application domain model URL required')
        this.#domainModelPath = new URL(domainModel, document.baseURI).href
        this.#css = css || null     
        this.#icon = icon || null  
        this.#runtimeContext = {
            appVersion: this.#appVersion,
            layout: ()=>{return this.#responsive},
        }
        
        this.#gate = new Gate({
            parent: this,
            parentClass: "Kuinu",
            accessToken: this.#gateToken,
            expose: {
                'connectKuinu2Workspace': {
                    isPresentationAlive: ({entity}) => this.#instanceLifecycle.isAlive(entity),
                    trackPresentation: ({entity, tracked}, caller) => {
                        if (!entity || typeof tracked !== "boolean") throw new Error("Kuinu | invalid presentation tracking")
                        if (tracked) {
                            this.#instanceLifecycle.assertAlive(entity)
                            const workspaces = this.#presentationWorkspaces.get(entity) ?? new Set()
                            workspaces.add(caller)
                            this.#presentationWorkspaces.set(entity, workspaces)
                        } else {
                            const workspaces = this.#presentationWorkspaces.get(entity)
                            workspaces?.delete(caller)
                            if (!workspaces?.size) this.#presentationWorkspaces.delete(entity)
                        }
                    },
                    createElement: async (args, caller)=>{
                        return await this.#createFabElement({...args, requestor: caller})
                    },
                    createWorkspace: async (args, caller)=>{
                        const myWorkspace = await this.#createWorkspace({...args, requestor: caller})
                        await this.#materializeFabElement(myWorkspace)
                        return myWorkspace
                    },
                    setPresentationPending: async ({entity, pending})=>{
                        return await this.#gate.invoke({entity, service: 'connectFabelement', functionname: 'setPresentationPending', args: {pending}})
                    },
                    setModalActive: async ({entity, active})=>{
                        if (!this.#instanceLifecycle.isAlive(entity)) return false
                        return await this.#gate.invoke({
                            entity, service: 'connectFabelement',
                            functionname: 'setModalActive', args: {active}
                        })
                    },
                    movePresentation: async ({entity, parked}, caller)=>{
                        if (!this.#instanceLifecycle.isAlive(entity)) return false
                        return await this.#gate.invoke({
                            entity,
                            service: 'connectFabelement',
                            functionname: 'movePresentation',
                            args: {workspace: caller, parked}
                        })
                    },
                    setParent: async ({entity, parent})=>{
                        await this.#gate.invoke({
                            entity: entity,
                            service: 'connectFabelement',
                            functionname: 'setParent',
                            args: parent
                        })
                    },
                    materializeElement: async (args)=>{return await this.#materializeFabElement(args)},
                },
                'connectKuinu2Orchestrator': {
                    discoverStructure: (args, caller) => this.#gate.invoke({entity: this.#registry, service: "connectRegistry", functionname: "discoverStructure", args: {requester: caller, limit: args?.limit}}),
                    discoverDomainModel: (args, caller) => this.#gate.invoke({entity: this.#registry, service: "connectRegistry", functionname: "discoverDomainModel", args: {requester: caller, limit: args?.limit}}),
                    discoverSemantics: (args, caller) => this.#semanticResolver.discover({requester: caller}, {kind: args?.kind, limit: args?.limit}),
                    describeSemantics: (args, caller) => this.#semanticResolver.describe({requester: caller}, {semanticId: args?.semanticId}),
                    resolveSemantics: (args, caller) => this.#semanticResolver.resolve({requester: caller}, {capabilityId: args?.capabilityId}),
                    discoverKnowledge: (args, caller) => this.#semanticResolver.discoverKnowledge({requester: caller}, {kind: args?.kind, limit: args?.limit, projection: args?.projection}),
                    describeKnowledge: (args, caller) => this.#semanticResolver.describeKnowledge({requester: caller}, {semanticId: args?.semanticId}),
                    resolveKnowledge: (args, caller) => this.#semanticResolver.resolveKnowledge({requester: caller}, {
                        entityId: args?.entityId, property: args?.property, context: args?.context
                    }),
                    resolveRuntimeEntity: (args, caller) => this.#gate.invoke({
                        entity: this.#registry,
                        service: "connectRegistry",
                        functionname: "resolveRuntimeEntity",
                        args: {runtimeId: args?.runtimeId, requester: caller ?? args?.requester}
                    }),
                    resolveAgenticCapabilities: (args, caller) => this.#gate.invoke({
                        entity: this.#registry,
                        service: "connectRegistry",
                        functionname: "resolveAgenticCapabilities",
                        args: {runtimeId: args?.runtimeId, requester: caller ?? args?.requester}
                    }),
                    resolveAgenticCapability: (args, caller) => this.#gate.invoke({
                        entity: this.#registry,
                        service: "connectRegistry",
                        functionname: "resolveAgenticCapability",
                        args: {runtimeId: args?.runtimeId, capability: args?.capability, requester: caller ?? args?.requester}
                    }),
                    subscriptionKnowledge: (args, caller) => this.#messengerAPIprivate.subscriptionKnowledge({
                        masterToken: this.#messengerToken,
                        requester: caller
                    }),
                    requestDestruction: ({entity}, caller) => this.#destroyOwnedTree({entity, requestor: caller}),
                    destructionStatus: ({entity}, caller) => this.#destructionStatus({entity, requestor: caller}),
                    lookupOwnedInstance: (args, caller) => this.#gate.invokeSync({
                        entity: this.#registry, service: "connectRegistry", functionname: "lookupOwnedInstance",
                        args: {id: args.id, domain: args.domain, layer: args.layer, type: args.type, owner: caller}
                    }),
                    createElement: async (args, caller)=>{return await this.#createFabElement({...args, requestor: caller})},
                    createOrchestrator: async (args, caller)=>{return await this.#createOrchestrator({...args, requestor: caller})},
                    reserveComposition: ({member, layer}, caller) => this.#gate.invoke({entity: this.#registry, service: 'connectRegistry', functionname: 'reserveComposition', args: {owner: caller, member, layer}}),
                    releaseComposition: ({token}, caller) => this.#gate.invoke({entity: this.#registry, service: 'connectRegistry', functionname: 'releaseComposition', args: {owner: caller, token}}),
                    createAPI: async (args, caller)=>this.#createAPI(args, caller),
                    createWorkspace: async (args, caller)=>{
                        const workspace = await this.#createWorkspace({...args, requestor: caller})
                        await this.#materializeFabElement(workspace)
                        return workspace
                    },
                    getModule: async (args, caller)=>{return await this.#getModule({...args, requestor: caller})},
                    connectWorkspace: async (args)=>{return await this.#connectWorkspace(args)},
                },
                'connectFabelement2Kuinu': {
                    registerResponsive: async (args)=>{await this.#registerResponsive(args)},
                    getRuntimeContext: ()=>{return this.#runtimeContext},
                },
                'connectKuinu2InteractionComponent': {
                    reserveComposition: ({member, layer}, caller) => this.#gate.invoke({entity: this.#registry, service: 'connectRegistry', functionname: 'reserveComposition', args: {owner: caller, member, layer}}),
                    releaseComposition: ({token}, caller) => this.#gate.invoke({entity: this.#registry, service: 'connectRegistry', functionname: 'releaseComposition', args: {owner: caller, token}}),
                    reorderOwnedChildren: ({parent, children}, caller) => {
                        if (!Array.isArray(children) || new Set(children).size !== children.length || parent.owner !== caller || children.some(child => child.owner !== caller || child.parent !== parent || !this.#instanceLifecycle.isAlive(child))) {
                            throw new Error("Kuinu | invalid owned child ordering")
                        }
                        return this.#gate.invoke({entity: parent, service: "connectFabelement", functionname: "reorderChildren", args: {children, owner: caller}})
                    },
                    requestDestruction: ({entity}, caller) => this.#destroyOwnedTree({entity, requestor: caller}),
                    destructionStatus: ({entity}, caller) => this.#destructionStatus({entity, requestor: caller}),
                    lookupOwnedInstance: (args, caller) => this.#gate.invokeSync({
                        entity: this.#registry, service: "connectRegistry", functionname: "lookupOwnedInstance",
                        args: {id: args.id, domain: args.domain, layer: args.layer, type: args.type, owner: caller}
                    }),
                    createElement: async (args, caller)=>{
                        return await this.#createFabElement({...args, requestor: caller})
                    },
                    materializeElement: async (args)=>{return await this.#materializeFabElement(args)},
                    setBGPic: async (args)=>{return await this.#setBGPic(args)},
                },
            },
            accept: {
                'connectRegistry2Kuinu': {localId: 'connectRegistry', level: 'instance'},
                'connectWorkspace2Kuinu': {localId: 'connectWorkspace', level: 'instance', return: 'connectKuinu2Workspace'},
                'connectFabelement2Kuinu': {localId: 'connectFabelement', level: 'instance', return: 'connectFabelement2Kuinu'},
                'connectOrchestrator2Kuinu': {localId: 'connectOrchestrator', level: 'instance', return: 'connectKuinu2Orchestrator'},
                'connectOrchestrator2Owner': {localId: 'connectOwner', level: 'instance'},
                'connectMessenger2Kuinu': {localId: 'connectMessenger', level: 'instance'},
                'connectFabelement2owner': {localId: 'connectOwnedFabEl', level: 'instance'},
                'connectInteractionComponent2kuinu': {localId: 'connectInteractionComponent', level: 'instance', return: 'connectKuinu2InteractionComponent'},
                'connectOrchestrator2Workspace': {localId: 'connectWorkspaceAsOrchestrator', level: 'instance'},
            }, 
        })
        
        this.#registry = new ModuleRegistry({kuinu: this, instanceLifecycle: this.#instanceLifecycle, inspectSubscription: args => this.#messengerAPIprivate?.inspectSubscription({...args, masterToken: this.#messengerToken})})
        this.#semanticResolver = new SemanticResolver({
            readSnapshot: () => this.#gate.invoke({entity: this.#registry, service: "connectRegistry", functionname: "semanticSnapshot", args: {}}),
            canRead: (context, node) => this.#gate.invoke({entity: this.#registry, service: "connectRegistry", functionname: "authorizeSemanticRead", args: {requester: context?.requester, semanticId: node.id}})
        })
        this.#contractHandler = new ContractHandler({
            parent: this
        })

    }

    // ---------------------------------------------------------------------------------------------------------------------------------
    //      Internal Functions
    // ---------------------------------------------------------------------------------------------------------------------------------        


    //      Bootstrap
    // ---------------------------------------------------------------------------------------------------------------------------------        

    async #bootstrap() {
        // bootstrapping the kuinu framework

        this.#messenger = new Messenger({
            assertAlive: entity => this.#instanceLifecycle.assertAlive(entity),
            beginExecution: entities => this.#instanceLifecycle.beginExecution(entities),
            kuinu: this, 
            masterToken: this.#messengerToken,
            authorizeIntent: args => this.#gate.invoke({entity: this.#registry, service: 'connectRegistry', functionname: 'authorizeIntent', args}),
            resolveClassIdentity: entity => this.#gate.invoke({entity: this.#registry, service: 'connectRegistry', functionname: 'resolveClassIdentity', args: {entity}}),
            resolveClassSubscription: args => this.#gate.invoke({entity: this.#registry, service: 'connectRegistry', functionname: 'resolveClassSubscription', args}),
            resolveTargets: args => this.#gate.invoke({entity: this.#registry, service: 'connectRegistry', functionname: 'resolveTargets', args}), 
            resolveSubscriptionDeclarations: args => this.#gate.invoke({entity: this.#registry, service: 'connectRegistry', functionname: 'resolveSubscriptionDeclarations', args}),
            resolveSubscriptionTargets: args => this.#gate.invoke({entity: this.#registry, service: 'connectRegistry', functionname: 'resolveSubscriptionTargets', args}),
            resolveRuntimeIdentity: async entity => this.#gate.invoke({entity: this.#registry, service: 'connectRegistry', functionname: 'resolveRuntimeIdentity', args: {entity}}),
            intentContract: {outbound: {
                start: {}
            }, inbound: {}}, 
            receiveIntent: async (args)=>{await this.#receiveIntent(args)}
        })         

        this.#messengerAPIprivate = await this.#gate.invoke({
            entity: this.#messenger,
            service: 'connectMessenger',
            functionname: 'access',
            args: {}
        })

        this.#messengerAPI = Object.freeze({
            register: this.#messengerAPIprivate.register,
            unregister: this.#messengerAPIprivate.unregister,
            subscribe: this.#messengerAPIprivate.subscribe,
            connectOwned: this.#messengerAPIprivate.connectOwned,
            subscribeClasses: this.#messengerAPIprivate.subscribeClasses,
            unsubscribe: this.#messengerAPIprivate.unsubscribe,
            establishDeclaredSubscriptions: this.#messengerAPIprivate.establishDeclaredSubscriptions,
            subscribeDeclaration: this.#messengerAPIprivate.subscribeDeclaration,
            unsubscribeDeclaration: this.#messengerAPIprivate.unsubscribeDeclaration,
            refreshSubscriptions: this.#messengerAPIprivate.refreshSubscriptions,
            releaseSubscriptions: this.#messengerAPIprivate.releaseSubscriptions,
            subscriptionKnowledge: this.#messengerAPIprivate.subscriptionKnowledge,
            sendIntent: this.#messengerAPIprivate.sendIntent,
            executeActions: this.#messengerAPIprivate.executeActions,
            broadcast: this.#messengerAPIprivate.broadcast
        })   

        for (let layoutItem of this.#responsive) {
            this.#breakpointDefinition[layoutItem.layout] = layoutItem.breakpoint
        }

        this.#breakpointManager = new BreakpointManager({registration: (args)=>{
            this.#responsiveLayoutRegister = args.register
            this.#responsiveLayoutUnregister = args.unregister
        }, responsive: this.#responsive});

        // creating main DOM shell
        this.#kuinuRootShell = await this.#createWorkspace({
            id: "kuinuRootShell",
            requestor: this,
            owner: this,
            parent: null,
            parameters: {
                slots: this.#initialLayout
            },
            style: this.#shellStyle
        })

        if (!this.#kuinuRootShell) {
            console.error(`⭐️ [kuinu] bootstrap | shell could not be created. Aborting bootstrap process.`)
            return false
        }            
        
        await this.#gate.invoke({
            entity: this.#registry,
            service: 'connectRegistry',
            functionname: 'loadKuinuDomainModel',
            args: {}
        })

        await this.#gate.invoke({
            entity: this.#registry,
            service: 'connectRegistry',
            functionname: 'loadDomainModel',
            args: {path: this.#domainModelPath}
        })  

        await this.#materializeFabElement(this.#kuinuRootShell)

        if (this.#kuinuRootShell.state === "Materialized") {
            this.#debugLog('log', `⭐️ [kuinu] bootstrap | shell materialized`)
        }
        else {
            console.error(`⭐️ [kuinu] bootstrap | shell could not be materialized. Aborting bootstrap process. Shell state is: "${this.#kuinuRootShell.state}", should be "Materialized".`)
            return false
        }

        console.log(`⭐️ [kuinu] bootstrap | domain tree:`, await this.#gate.invoke({
            entity: this.#registry,
            service: 'connectRegistry',
            functionname: 'domainTree',
            args: {}
        }))
        
        Object.seal(this)
        Object.freeze(Kuinu.prototype)   

        return true   
    }

    async #receiveIntent({intent, args}) {
        // do nothing - kuinu does not need an intent handler because it communicates via Gate.
    }

    async #boot() {
        
        if (this.#css) this.#loadCSSStylesheet();
        if (this.#icon) this.#loadIcon();
        
        this.#debugLog('log', `⭐️ [kuinu] booting | initializing system orchestrator`)

        // Create and start first Orchestrator
        this.#entryOrchestrator = await this.#createOrchestrator({
            requestor: this,
            className: this.#entryOrchestrator.className,
            id: this.#entryOrchestrator.id,
            domain: this.#entryOrchestrator.domain,
            owner: this,
            workspace: this.#kuinuRootShell, 
        })    

        if (!this.#entryOrchestrator) throw new Error("Kuinu | entry Orchestrator could not be created")
        await this.#messengerAPIprivate.setConnection({
            sender: this,
            recipient: this.#entryOrchestrator,
            masterToken: this.#messengerToken,
            intents: ["start"]
        })  

        await this.#gate.invoke({
            entity: this.#entryOrchestrator,
            service: 'connectOrchestrator',
            functionname: 'activate',
            args: {}
        })  

        await this.#messengerAPIprivate.sendIntent({
            sender: this,
            recipient: this.#entryOrchestrator,
            token: this.#messengerToken,
            intentType: "start",
            intent: {}
        })  

    }  

    //      Helper Functions
    // -------------------------------------------------------------------------------------------------------------------------------------        


    #loadCSSStylesheet() {
        const head = document.head

        // Remove all existing CSS definitions
        document.querySelectorAll('link[rel="stylesheet"], style')
            .forEach(element => element.remove())

        // Add the single kuinu base stylesheet
        const link = document.createElement('link')
        link.rel = 'stylesheet'
        link.href = this.#css

        head.appendChild(link)

        console.log("⭐️ [kuinu] booting | CSS loaded:", this.#css)
    }   

    #loadIcon() {
        const head = document.head

        // Remove previous kuinu icon
        document.querySelector('#kuinuIcon')?.remove()

        // Add new icon
        const link = document.createElement('link')
        link.id = 'kuinuIcon'
        link.rel = 'icon'
        link.href = this.#icon

        head.appendChild(link)

        console.log("⭐️ [kuinu] booting | icon loaded:", this.#icon)
    }      

    #setBGPic(path) {
        // needs to be implemented in the future, for now just log the path
        console.warn(path)
    }

    #debugLog(type, msg) {
        if (this.#debug) {
            console[type](msg)
        }
    }

}

// ------------------------------------------------------------------------------------------------------------------------------------
//         BreakpointManager - Responsive Layout
// -------------------------------------------------------------------------------------------------------------------------------------

export class BreakpointManager {

    #debug = true
    #activeBreakpoint = null;
    #lastWidth = null;
    #responsive

    #calculateActiveBreakpoint(width) {
        const breakpoint = this.#responsive.find(
            entry => width >= entry.breakpoint
        );

        return breakpoint?.layout ?? null;
    }

    constructor({registration, responsive}) {
        registration({
            register: ({fabElement, onBreakpointChange})=>{
                this.#register({fabElement, onBreakpointChange})
            },
            unregister: ({fabElement, onBreakpointChange})=>{
                this.#unregister(fabElement)
            }                 
        })
        this.#responsive = responsive
        this.fabElements = new Map(); 
        this.#lastWidth = window.innerWidth;
        window.addEventListener('resize', this.#breakpointChange.bind(this));
    }

    #register({fabElement, onBreakpointChange}) {
        this.fabElements.set(fabElement, {
            fabElement: fabElement,
            onBreakpointChange: onBreakpointChange,
        });
    }

    #unregister(fabElement) {
        this.fabElements.delete(fabElement);
    }

    #breakpointChange() {
        const newWidth = window.innerWidth;

        if (newWidth === this.#lastWidth) return;
        this.#lastWidth = newWidth;

        const newBreakpoint = this.#calculateActiveBreakpoint(newWidth);

        if (newBreakpoint === this.#activeBreakpoint) return;

        this.#activeBreakpoint = newBreakpoint;

        if (this.#debug) {
            console.log(
                `⭐️ [kuinu] BreakpointManager | breakpoint change: ${newBreakpoint} (${newWidth}px)`
            );
        }

        for (const fabElement of this.fabElements.values()) {
            fabElement.onBreakpointChange({
                breakpoint: newBreakpoint,
                width: newWidth
            });
        }
    }

}