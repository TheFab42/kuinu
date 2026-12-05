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

       

    #messenger
    #messengerToken = {}
    #registry_workspace
    #kuinu
    #owner
    #debug

    #gate 
    #gateToken = {} 

    #intentContract = {
        outbound: {

        },
        inbound: {
            requestPresentation: async (intent)=>{
                return await this.#handleRequest(intent.claim)
            }
        }
    }


    constructor({id, owner, parent, kuinu, messenger, style, events, parameters}) {
        super({id, owner, parent, kuinu, messenger, style, events});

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
                        this.#subscribe2Orchestrator(orchestrator)
                        //this.#gate.expose({entity: orchestrator, service: 'connectOrchestrator2Workspace', accessToken: this.#gateToken}) 
                    },
                    testConnection: ()=>{
                        console.warn(`[${this.id}] Workspace | connection successful`)
                    }
                },
                'connectOrchestrator2Workspace': {
                    requestPresentation: async (args)=>{await this.#handleRequest(args)},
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
        
        //console.log(safebox)
        //console.log("MIIIIIIIII", this.id, style)
        this.#messenger = messenger;
        this.#messenger.register({
            entity: this, 
            evel: 'workspace', 
            intentContract: this.#intentContract, 
            receiveIntent: async(args)=>{await this.#receiveIntent(args)}, 
            token: this.#messengerToken})
        
        this.#messenger.subscribe({subscriber: this, target: owner, token: this.#messengerToken})
        //console.warn(this)

/*         this.#messenger_container.list({
            entity: this, 
            intentHandler: async ({sender, intent, token})=>{return await this.#handleIntentInternal({sender: sender, intent: intent, token: ""})
            }                
        }) */

        this.#resolveParametersWorkspace(parameters)
    }  

    #receiveIntent({intent, args}) {
        
    }

    #resolveParametersWorkspace(parameters) {
        if (parameters?.slots) {this.#slots = parameters.slots}
    }

    #subscribe2Orchestrator(orchestrator) {
        this.#messenger.subscribe({subscriber: this, target: orchestrator, token: this.#messengerToken, intentHandler: async(args)=>{await this.#intentHandler(args)}})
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
                if (!slot.entity && slot.gridArea != 'modal') {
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
                            style: [ // apply slot definition layout  
                                {
                                when: {breakpoint: "screen"},  
                                style: {display: "block", gridArea: slot.gridArea},
                                },       
                                {
                                when: {breakpoint: "laptop"},  
                                style: {display: "block", gridArea: slot.gridArea},
                                },      
                                {
                                when: {breakpoint: "mobile"},  
                                style: {display: "block", gridArea: slot.gridArea},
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

    #settings = Object.create(parent?.settings || { color: "red" });

    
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

    async #handleRequest(claim) {
        //console.log(`🔲 [${this.id}] presentation request received`)
        const materializedEntities = {}
        this.#claims[claim.id] = claim
        for (let claimItem of claim.claims) {
            console.log(`🔲 [${this.id}] presentation request | present [${claimItem.id}] on slot '${claimItem.slot}' by policy '${claimItem.policy}', prio ${claim.priority}`)
            if (claimItem.entity) {
                if (this.#slots?.[claimItem.slot]) {
                    // check if the parent changes
                    const entityCheck = this.#slots?.[claimItem.slot].materializedEntities.get(claimItem.entity)
                    if (!entityCheck) {
                        await this.#gate.invoke({
                            entity: this.#kuinu,
                            service: 'connectKuinu',
                            functionname: 'setParent',
                            args: {entity: claimItem.entity, parent: this.#slots?.[claimItem.slot].entity}
                        })
                    }                              
                }
                else {
                    console.error(`🔲 [${this.id}] received claim to present [${claimItem.id}] on slot '${claimItem.slot}', however there is no such slot!`)
                    return
                }
                await this.#gate.invoke({
                    entity: this.#kuinu,
                    service: 'connectKuinu',
                    functionname: 'materializeElement',
                    args: claimItem.entity
                })

                materializedEntities[claimItem.id] = {
                    entity: claimItem.entity,
                    state: claimItem.entity.state,
                }

                this.#slots?.[claimItem.slot].materializedEntities.set(claimItem.entity, {
                    muh: 'miehj',
                    id: claimItem.entity.id
                })
                this.#debugLog('log', `🔲 [${this.id}] presentation request | resolution: [${claimItem.id}] has been presented on [${this.#slots?.[claimItem.slot].entity.id}]`)
                
            }
            else {
                console.error(`🔲 [${this.id}] received claim for an entity that does not exist!`, claimItem)
            }
            //const parent

        }
        const tempResult = {claimId: claim.id, materializedEntities: materializedEntities}
        return tempResult

    }

    //          Intent Handling
    // ------------------------------------------------------------------------------------------    
    async #intentHandler(intent) {
        //console.warn(intent)
        switch (intent.type) {
            case "request": {
                return await this.#handleRequest(intent.claim)
            }; break;
        }        
    }

    #debugLog(type, msg) {
        if (this.#debug) {
            console[type](msg)
        }
    }

}



