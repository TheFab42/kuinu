// -------------------------------------------------------------------------------------------------------------------------------------
//         KUINU v5 | Workspace
// -------------------------------------------------------------------------------------------------------------------------------------
//
//   Workspaces:
//      - handle DOM representation
//      - provide layout and slots for materializtion / rendering
//      - materialize / render interaction comppinents on intent
//      - provide policy-based resolution of rendering conflicts
//      - hanlde user-settings
//
// -------------------------------------------------------------------------------------------------------------------------------------


import { FabElement } from "./FabElement.js";
import { Gate } from "./Gate.js";
import { resolvePresentations } from "./PresentationResolver.js";
import { mergeSettings } from "./RuntimeConstraints.js";

const safebox = {}

export class Workspace extends FabElement{

    // ------------------------------------------------------------------------------------------
    //            Protected API 
    // ------------------------------------------------------------------------------------------

    materialize({token}) {

            this.requestState("Materialized")

    }

    // ------------------------------------------------------------------------------------------
    //            Base attributes
    // ------------------------------------------------------------------------------------------

    static type = "Workspace";
    static baseType = "Workspace"

    get fabElements () {return this.instanceRegistry.fabElements}
    get workspaces () {return this.instanceRegistry.workspaces}
    get InteractionComponents () {return this.instanceRegistry.InteractionComponents}
    get apis () {return this.instanceRegistry.apis}

    #claims = {}
    #slots = {}

       

    #registry_workspace
    #kuinu
    #owner
    #debug

    #gate 
    #gateToken = {} 

    constructor({id, owner, parent, kuinu, style, events, parameters}) {
        super({id, owner, parent, kuinu, style, events, parameters});

        this.#gate = new Gate({
            parent: this,
            parentClass: "Workspace",
            accessToken: this.#gateToken,
            expose: {
                'connectSlots': {
                    default: async ()=>{},
                },
                'connectWorkspace2Kuinu': {
                    materializeSlots: async ()=>{await this.#materializeSlots()},
                    registerOrchestrator: (orchestrator)=>{
                        this.#connectOrchestrator(orchestrator)
                        //this.#gate.expose({entity: orchestrator, service: 'connectOrchestrator2Workspace', accessToken: this.#gateToken}) 
                    },
                    testConnection: ()=>{
                        console.warn(`[${this.id}] Workspace | connection successful`)
                    }
                },
                'connectOrchestrator2Workspace': {
                    requestPresentation: async (args, caller)=>{return await this.#handleRequest(args, caller)},
                    refreshPresentations: async ()=>{return await this.#resolvePresentationSlots()},
                    testConnection: ()=>{
                        console.warn(`[${this.id}] Workspace | connection successful`)
                    }                    
                }
            },
            accept: {
                'connectKuinu2Workspace': {localId: 'connectKuinu', level: 'instance'},
                'connectFabelement2owner': {localId: 'connectOwnedFabEl', level: 'instance'},
                'connectOrchestrator2Workspace': {localId: 'connectOwnedFabEl', level: 'instance', return: 'connectOrchestrator2Workspace'}
            }
        })   

        this.#owner = owner
        this.#kuinu = kuinu   

        this.#gate.expose({entity: this.#kuinu, service: 'connectWorkspace2Kuinu', accessToken: this.#gateToken}) 
        
        this.#resolveParametersWorkspace(parameters)
    }  

    #resolveParametersWorkspace(parameters) {
        if (parameters?.slots) {
            this.#slots = Object.fromEntries(Object.entries(parameters.slots).map(([name, slot]) => {
                if (!slot || typeof slot.gridArea !== "string" || !slot.gridArea) {
                    throw new Error(`Workspace | invalid slot definition: ${name}`)
                }
                return [name, {gridArea: slot.gridArea, accessibleLabel: slot.accessibleLabel}]
            }))
        }
        this.#localSettings = mergeSettings({}, parameters?.settings ?? {})
    }

    #connectOrchestrator(orchestrator) {
        this.#gate.expose({entity: orchestrator, service: 'connectOrchestrator2Workspace', accessToken: this.#gateToken})     
    }


    async #onMaterializationWorkspace(token){
        await this.#materializeSlots()
    }
 
    async #materializeSlots() {


        if (this.#slots) {
            for (let mySlot in this.#slots) {
                const slot = this.#slots[mySlot]
                // requestor, className, id, owner, parent, parameters
                if (!slot.entity) {
                    const modal = slot.gridArea === 'modal'
                    const myElement = await this.#gate.invoke({
                        entity: this.#kuinu,
                        service: 'connectKuinu',
                        functionname: 'createWorkspace',
                        args: {
                            requestor: this,
                            className: "FabElement",
                            id: `${this.id}-${mySlot}`,
                            owner: this.#owner,
                            parent: this,
                            parameters: modal ? {tag: "dialog", accessibleLabel: slot.accessibleLabel ?? "Dialog"} : {},
                            style: [ // apply slot definition layout  
                                {
                                when: {breakpoint: "screen"},  
                                style: modal ? {maxWidth: "90vw", maxHeight: "90vh", overflow: "auto", margin: "auto", border: "none", padding: "0", background: "transparent"} : {gridArea: slot.gridArea, display: "block"},
                                },       
                                {
                                when: {breakpoint: "laptop"},  
                                style: modal ? {maxWidth: "90vw", maxHeight: "90vh", overflow: "auto", margin: "auto", border: "none", padding: "0", background: "transparent"} : {gridArea: slot.gridArea, display: "block"},
                                },      
                                {
                                when: {breakpoint: "mobile"},  
                                style: modal ? {maxWidth: "90vw", maxHeight: "90vh", overflow: "auto", margin: "auto", border: "none", padding: "0", background: "transparent"} : {gridArea: slot.gridArea, display: "block"},
                                },                      
                            ]   
                        }
                    })   

                    slot.entity = myElement
                    slot.materializedEntities = new WeakMap()

                }

            }
        }
    }    


 

    #presentationClaims = {}

    #localSettings = Object.freeze({})
    get localSettings() {return this.#localSettings}
    get settings() {
        let parent = this.parent
        while (parent && !(parent instanceof Workspace)) parent = parent.parent
        return mergeSettings(parent?.settings ?? {}, this.#localSettings)
    }

    
    // ------------------------------------------------------------------------------------------
    //          Public API
    // ------------------------------------------------------------------------------------------  



    //            Add Objects
    // ------------------------------------------------------------------------------------------    


    addSlots(slots = {}) {
        for (let mySlot in slots) {
            this.workspace.slots[mySlot] = slots[mySlot]
        }
    }


    //            Request Materialization Actions
    // ------------------------------------------------------------------------------------------        
    



    // ------------------------------------------------------------------------------------------
    //            Internal Functions
    // ------------------------------------------------------------------------------------------    

    async registerEntity(entity) {
        //console.log(entity)
        const entityType = entity.constructor.type
        //console.log(`[${this.id}] registering entity [${entity.id}]`)
        let isNotRegistered = true
        for (let elementName in this.fabElements) {
            if (elementName == entity.id) {isNotRegistered = false}
        }
        if (isNotRegistered) {
            this.instanceRegistry.fabElements[entity.id] = entity
            if (entityType == "Workspace" || entityType == "Composite") {this.instanceRegistry.workspaces[entity.id] = entity}
            if (entityType == "interactionComponent") {this.instanceRegistry.InteractionComponents[entity.id] = entity}
        }
    }


    //            Materialization & Space Management
    // ------------------------------------------------------------------------------------------  


    async requestDocking_triage(intent) {
        const myWorkspace = intent.entity 
        let myTargetWorkspace = intent.targetWorkspace
        //console.log(`[${this.id}] Docking of [${myWorkspace.id}] requested, for target [${myTargetWorkspace.id}] on slot ${intent.slot}`)
        // Check if target is allowed to host objects
        if (myTargetWorkspace.constructor.type == "Workspace" || myTargetWorkspace.constructor.type == "Workspace" || myTargetWorkspace.constructor.type == "Slot" ||(myTargetWorkspace.constructor.type == "Composite" && myWorkspace.constructor.type != "Workspace" && myWorkspace.constructor.type != "Workspace")) {
            // Case I am the target
            if (this.id == myTargetWorkspace.id) {
                // Case slot is "master"
                if (intent.slot == "master") {await this.materializeChildWorkspace(intent)}
                else {
                    if (Object.keys(this.workspace.slots).indexOf(intent.slot) < 0) {
                        //console.warn(`[${this.id}] ⚠️ Docking of [${myWorkspace.id}]. Slot "${intent.slot}" does not exist. Therefore materializing on main shell.`)
                        await this.materializeChildWorkspace(intent)
                    }
                    else { // Delegate to Slot
                        await this.waitForAtLeast("Materialized")
                        //console.log(`[${this.id}] Docking of [${myWorkspace.id}]. Slot "${intent.slot}" DOES exist. -> Delegate to Slot.`)
                        myTargetWorkspace = this.workspace.slots[intent.slot].workspace
                        //intent.slot = "master"
                        intent.targetWorkspace = myTargetWorkspace
                        await myTargetWorkspace.requestDocking_triage(intent)
                    }
                }
            }
            else { // Case I am not the target -> Delegate
                //console.log(`⚠️ [${this.id}] Docking of [${myWorkspace.id}] delegated to [${myTargetWorkspace.id}]`)
                await myTargetWorkspace.requestDocking_triage(intent)
            }
        }
        else {console.error(`[${this.id}] requested [${myTargetWorkspace.id}] to materialize [${myWorkspace.id}]. However, this is not allowed!`)}
    }

    async materializeChildWorkspace(intent) {
        if (!intent.entity) {
            console.error(`[${this.id}] requested materialization of an object that does not exist`)
        }
        else {
            this.instanceRegistry.materializedEntities[intent.entity.id] = intent.entity
            intent.entity.parent = this
            console.log(`🔲 [${this.id}] Docking [${intent.entity.id}] on shell [${this.id}]`)
            //this.show()
            await this.negotiatePolicy(intent)
            if (this.constructor.type != "Workspace") {
                await this.waitForAtLeast("Materialized")
            }
            // necessary due to asynchronos flows -> a Orchestrator may request docking of an InteractionComponent while the workspace still renders
            //console.log(intent.entity.state)
            if (intent.entity.state == "Created") {
                //await this.#lifecycle.transition({action: "initialize", parameters: {}, token: this.#getToken('lifecycle')})
                //await this.#lifecycle.transition({action: "render", parameters: {}, token: this.#getToken('lifecycle')})
            }
            else if (intent.entity.state == "Initialized" || intent.entity.state == "Materialized") {
                //await this.#lifecycle.transition({action: "render", parameters: {}, token: this.#getToken('lifecycle')})
            }                    
            else if (intent.entity.state == "Rendered") {
                if (intent.render == true) {
                    //await this.#lifecycle.transition({action: "render", parameters: {}, token: this.#getToken('lifecycle')})
                    await this.waitForAtLeast("Rendered")
                }
                await intent.entity.snapToParentShell()
            }            
        }
    }


    async negotiatePolicy(intent) { // override of Workspace
        let requestedPolicy = intent.policy
        const availabePolicies = this.workspace.policies
        let match = false
        // console.log(`[${this.id}] docking of [${intent.entity.id}] in progress. | resolving policies. Requested Policy: "${requestedPolicy}". Available Policies:`, availabePolicies)
        // Check available policies
        for (let myPolicy of availabePolicies) {
            if (myPolicy === requestedPolicy) {match = true}
        }
        if (match == false) {requestedPolicy = "CoexistTop"} // default

        // Execute Policies
        if (requestedPolicy === "Replace") {
            // hide all other elements
            if (this.priorityEntity == null) { // only replace if there is not a prio entity
                for (let myEntityName in this.instanceRegistry.materializedEntities) {
                    //console.log("hiding: ", myEntityName, "check: ", this.instanceRegistry.materializedEntities[myEntityName].id, intent.entity.id, this.instanceRegistry.materializedEntities[myEntityName].id != intent.entity.id)
                    if (this.instanceRegistry.materializedEntities[myEntityName].id != intent.entity.id) {
                        //console.warn("hiding", myEntityName, this.instanceRegistry.materializedEntities[myEntityName])
                        this.instanceRegistry.materializedEntities[myEntityName].hide()
                    }
                }
                intent.entity.show()
            }
            else {
                console.log(`🔲 [${this.id}] Policy resolution | tried to dock [${intent.entity.id}] on shell [${this.id}] but entity ${this.priorityEntity.id} has priority`)
            }
        }       

        if (requestedPolicy === "Priority") {
            // hide all other entities
            for (let myEntityName in this.instanceRegistry.materializedEntities) {
                if (this.instanceRegistry.materializedEntities[myEntityName].id != intent.entity.id) {
                    //console.warn("hiding", myEntityName, this.instanceRegistry.materializedEntities[myEntityName])
                    this.instanceRegistry.materializedEntities[myEntityName].hide()
                }
            }
            this.priorityEntity = intent.entity // declare the target entity as prio 1
            intent.entity.show()
        }           
        
        if (requestedPolicy === "Coexist") {
            intent.entity.show()
        }            
    }    

    hide() {
        //console.error(this.id, "hide")
        this.visible = false
    }
    show() {
        //console.error(this.id, "show")
        this.visible = true
    }    


    async requestDocking({entity, slot, policy = "CoexistTop", parentWorkspace = null, render = true}){
        let myParentWorkspace
        if (parentWorkspace != null) {myParentWorkspace = parentWorkspace}
        else {myParentWorkspace = kuinuWorkspace}   
        if (!!entity) {
            await kuinuWorkspace.requestDocking_triage({
                type: "requestDocking",
                slot: slot,
                entity: entity,
                targetWorkspace: myParentWorkspace,
                policy: policy,
                render: render
            }); 
        }
        else {
            console.error(`🔲 [${this.id}] requesting docking of an entity that does not exist!`)
        }          
    }

    #presentations = new Map()
    #presentationSequence = 0
    #presentationQueue = Promise.resolve()

    #enqueuePresentation(operation) {
        const result = this.#presentationQueue.then(operation)
        this.#presentationQueue = result.catch(() => {})
        return result
    }

    async #resolvePresentationSlots() {
        return this.#enqueuePresentation(() => this.#resolvePresentationSlotsNow())
    }

    async #resolvePresentationSlotsNow() {
        for (const slot of Object.keys(this.#slots)) {
            const records = [...this.#presentations.values()].filter(record => record.slot === slot)
            const {visible, parked} = resolvePresentations(records)
            const modal = this.#slots[slot].gridArea === "modal"
            for (const record of [...parked, ...visible]) {
                await this.#gate.invoke({
                    entity: this.#kuinu,
                    service: 'connectKuinu',
                    functionname: 'movePresentation',
                    args: {entity: record.entity, parked: parked.includes(record)}
                })
            }
            if (modal && this.#slots[slot].entity) {
                await this.#gate.invoke({
                    entity: this.#kuinu, service: "connectKuinu",
                    functionname: "setModalActive",
                    args: {entity: this.#slots[slot].entity, active: visible.length > 0}
                })
            }
        }
    }

    async #handleRequest(claim, caller) {
        return this.#enqueuePresentation(async () => {
            if (!caller || claim?.ownerOrchestrator !== caller) throw new Error("Invalid presentation owner")
            if (!Array.isArray(claim.claims)) throw new Error("Invalid presentation claims")
            const materializedEntities = {}
            for (const item of claim.claims) {
                if (!item?.entity || item.entity.owner !== caller) throw new Error("Invalid presentation entity owner")
                const existing = this.#presentations.get(item.entity)
                if (existing && existing.owner !== caller) throw new Error("Presentation owner mismatch")
                const action = item.action ?? "present"
                if (action !== "present") {
                    if (!existing) throw new Error("Unknown presentation")
                    if (action === "withdraw") {
                        await this.#gate.invoke({
                            entity: this.#kuinu, service: 'connectKuinu',
                            functionname: 'movePresentation',
                            args: {entity: item.entity, parked: true}
                        })
                        this.#presentations.delete(item.entity)
                    } else if (action === "show" || action === "hide") {
                        existing.visible = action === "show"
                    } else throw new Error("Invalid presentation action")
                    continue
                }
                const slot = this.#slots[item.slot]
                if (!item.entity || !slot?.entity) throw new Error("Invalid presentation slot or entity")
                const policy = (item.policy ?? "coexist").toLowerCase()
                if (!["coexist", "replace"].includes(policy)) throw new Error("Invalid presentation policy")
                if (existing && existing.slot !== item.slot) throw new Error("Withdraw presentation before changing slots")
                await this.#gate.invoke({
                    entity: this.#kuinu, service: 'connectKuinu',
                    functionname: 'setParent',
                    args: {entity: item.entity, parent: slot.entity}
                })
                if (item.entity.state !== "Materialized") {
                    await this.#gate.invoke({
                        entity: this.#kuinu, service: 'connectKuinu',
                        functionname: 'materializeElement', args: item.entity
                    })
                }
                this.#presentations.set(item.entity, {
                    entity: item.entity, owner: caller, slot: item.slot, policy,
                    visible: true, sequence: ++this.#presentationSequence,
                    resolvePriority: claim.resolvePriority ?? (() => claim.priority)
                })
                materializedEntities[item.id] = {entity: item.entity, state: item.entity.state}
            }
            await this.#resolvePresentationSlotsNow()
            return {claimId: claim.id, materializedEntities}
        })
    }

    #debugLog(type, msg) {
        if (this.#debug) {
            console[type](msg)
        }
    }

}



