/**
 * @kuinuComponent
 * @name Workspace
 * @file public/kuinuCore/Workspace.js
 *
 * @purpose
 * Visual presentation context providing slots, settings and policy-based admission of components.
 *
 * @responsibilities
 * - Materialize layout slots
 * - Accept authorized presentation claims
 * - Resolve visibility, priority, capacity and policy conflicts
 * - Serialize presentation changes and attempt recovery after failures
 * - Expose contextual settings and prepare structural disposal
 *
 * @interfaces
 * - FabElement: shell and structural representation
 * - Orchestrator via Gate: claims and priority refresh
 * - Kuinu via Gate: slot creation, materialization, movement and cleanup
 * - PresentationResolver: admission decisions
 * - RuntimeConstraints: settings merge
 *
 * @architecturalContext
 * Controls presentation rather than business behavior or component ownership. Hide and withdrawal do not destroy instances. Recovery is best effort; native modal behavior requires integration verification.
 *
 * @internalStructure
 * - Slot configuration and presentation records
 * - Gate service declarations
 * - Settings accessors
 * - Serialized presentation queue
 * - Resolution and claim handling
 * - Disposal preparation and release
 */

import { FabElement } from "./FabElement.js";
import { Gate } from "./Gate.js";
import { resolvePresentations } from "./PresentationResolver.js";
import { mergeSettings } from "./RuntimeConstraints.js";
import { ValueDeclaration } from "./ValueDeclaration.js";
import { LayerDeclaration } from "./LayerDeclaration.js";


export class Workspace extends FabElement{
    static declaration = {
        identity: {
            id: "Workspace",
            name: "Workspace",
            type: "Workspace"
        },
        semantics: {
            "purpose": "Resolve component presentation",
            "description": "Materializes slots, processes authorized presentation claims and resolves priority, capacity and visibility.",
            "guidance": "Presentation withdrawal does not destroy an instance."
        },
        relations: {
            represents: ["kuinu.framework.presentation:workspaceRole"]
        },
        layer: {
            serviceContract: {
                present: {
                    parameters: {
                        claims: {dataType: "array"},
                        ownerOrchestrator: {dataType: "object"},
                        id: {dataType: "string", optional: true},
                        targetWorkspace: {dataType: "string", optional: true},
                        resolvePriority: {dataType: "function", optional: true},
                        createdAt: {dataType: "number"}
                    },
                    result: {dataType: "object"}
                },
                withdraw: {
                    parameters: {entity: {dataType: "object"}},
                    result: {dataType: "boolean"}
                },
                resolveTarget: {
                    parameters: {slot: {dataType: "string"}},
                    result: {dataType: "object"}
                },
                updateSettings: {
                    parameters: {settings: {dataType: "object"}},
                    result: {dataType: "object"}
                },
                removeSettings: {
                    parameters: {names: {dataType: "array"}},
                    result: {dataType: "object"}
                },
                getSettingsContext: {
                    parameters: {},
                    result: {dataType: "object"}
                }
            }
        }
    }


    // ------------------------------------------------------------------------------------------
    //            Protected API 
    // ------------------------------------------------------------------------------------------


    // ------------------------------------------------------------------------------------------
    //            Base attributes
    // ------------------------------------------------------------------------------------------

    static type = "Workspace";
    static baseType = "Workspace"

    #slots = {}

       

    #registry_workspace
    #kuinu
    #owner
    #debug
    #settingsModifiers = new Set()

    #gate 
    #gateToken = {} 
    #definition

    defineWorkspace(definition) {
        if (this.#definition) throw new Error("Workspace | duplicate instance definition")
        const declaration = this.#classDeclaration()
        if (definition.layer !== declaration.layer) throw new Error("Workspace | instance layer does not match declaration")
        definition = LayerDeclaration.fulfill(declaration, definition, {
            component: this.id, layer: declaration.layer, entityType: "Workspace"
        })
        this.#definition = Object.freeze({...definition})
        return Object.freeze({
            invoke: async (name, inputArgs, caller) => {
                const contract = declaration.serviceContract[name]
                if (!contract) throw new Error("Workspace | unknown service: " + name)
                for (const key of Object.keys(inputArgs)) {
                    if (!Object.hasOwn(contract.parameters, key)) throw new Error("Workspace | unexpected argument: " + key)
                }
                for (const [key, entry] of Object.entries(contract.parameters)) {
                    if (inputArgs[key] === undefined && entry.optional) continue
                    if (!ValueDeclaration.validateValue(inputArgs[key], entry)) throw new Error("Workspace | invalid argument: " + key)
                }
                const result = await this.#definition.services()[name]({inputArgs, caller})
                if (contract.result && !ValueDeclaration.validateValue(result, contract.result)) throw new Error("Workspace | invalid service result: " + name)
                return result
            }
        })
    }

    #classDeclaration() {
        const declarations = Object.values(this.constructor.kuinuDeclarations ?? {})
        if (!declarations.length && this.constructor === Workspace) {
            const {stateMachine, intentMapping, dataModel, composition, subscriptions, ...contracts} = LayerDeclaration.normalize(Workspace.declaration.layer, {component: "Workspace", layer: "Workspace", entityType: "Workspace"})
            return {...contracts, layer: "Workspace", targetBehavior: {stateMachine, intentMapping, dataModel, composition, subscriptions}}
        }
        if (declarations.length !== 1) throw new Error("Workspace | exactly one class declaration layer required")
        return declarations[0]
    }

    #workspace = this.defineWorkspace({
        layer: Workspace.declaration.identity.id,
        services: {
            present: async ({inputArgs, caller}) => await this.#handleRequest(inputArgs, caller),
            withdraw: async ({inputArgs}) => await this.#releasePresentation(inputArgs.entity),
            updateSettings: async ({inputArgs, caller}) => await this.#updateSettings(inputArgs.settings, caller),
            removeSettings: async ({inputArgs, caller}) => await this.#removeSettings(inputArgs.names, caller),
            getSettingsContext: async () => this.#settingsContext(),
            resolveTarget: async ({inputArgs}) => {
                const entity = this.#slots[inputArgs.slot]?.entity
                if (!entity) throw new Error("Workspace | unknown target")
                return entity
            }
        }
    })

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
                    prepareDisposal: (args, caller) => {
                        if (caller !== this.#kuinu) throw new Error("Workspace | unauthorized disposal")
                        return this.#prepareDisposal()
                    },
                    releasePresentation: ({entity}, caller) => {
                        if (caller !== this.#kuinu) throw new Error("Workspace | unauthorized presentation cleanup")
                        return this.#workspace.invoke("withdraw", {entity}, caller)
                    },
                    registerOrchestrator: (orchestrator)=>{
                        this.#connectOrchestrator(orchestrator)
                        //this.#gate.expose({entity: orchestrator, service: 'connectOrchestrator2Workspace', accessToken: this.#gateToken}) 
                    },
                    testConnection: ()=>{
                        console.warn(`[${this.id}] Workspace | connection successful`)
                    }
                },
                'connectOrchestrator2Workspace': {
                    requestPresentation: async (args, caller)=>{return await this.#workspace.invoke("present", args, caller)},
                    resolveTarget: async (args, caller)=>{return await this.#workspace.invoke("resolveTarget", args, caller)},
                    updateSettings: async (args, caller)=>{return await this.#workspace.invoke("updateSettings", args, caller)},
                    removeSettings: async (args, caller)=>{return await this.#workspace.invoke("removeSettings", args, caller)},
                    getSettingsContext: async (args, caller)=>{return await this.#workspace.invoke("getSettingsContext", args, caller)},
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
                const capacity = slot.capacity === undefined ? (slot.gridArea === "modal" ? 1 : Infinity) : slot.capacity
                if (capacity !== Infinity && (!Number.isSafeInteger(capacity) || capacity < 1)) {
                    throw new Error(`Workspace | invalid slot capacity: ${name}`)
                }
                return [name, {gridArea: slot.gridArea, accessibleLabel: slot.accessibleLabel, capacity}]
            }))
        }
        this.#declaredSettings = mergeSettings({}, parameters?.settings ?? {})
        this.#localSettings = mergeSettings({}, parameters?.settings ?? {})
        this.#settingsContract = Object.freeze({...parameters?.settingsContract ?? {}})
        for (const [name, entry] of Object.entries(this.#settingsContract)) {
            if (!Object.hasOwn(this.#localSettings, name) && entry?.defaultValue !== undefined) {
                const defaults = Object.create(null)
                for (const [key, value] of Object.entries(this.#localSettings)) defaults[key] = value
                defaults[name] = entry.defaultValue
                this.#localSettings = mergeSettings({}, defaults)
                this.#declaredSettings = mergeSettings({}, defaults)
            }
        }
        this.#underlyingWorkspace = parameters?.underlyingWorkspace instanceof Workspace
            ? parameters.underlyingWorkspace
            : null
    }

    #connectOrchestrator(orchestrator) {
        this.#settingsModifiers.add(orchestrator)
        this.#gate.expose({entity: orchestrator, service: 'connectOrchestrator2Workspace', accessToken: this.#gateToken})     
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
                        functionname: 'createElement',
                        args: {
                            requestor: this,
                            className: "FabElement",
                            domain: "kuinu",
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
                    await this.#gate.invoke({
                        entity: this.#kuinu,
                        service: 'connectKuinu',
                        functionname: 'materializeElement',
                        args: myElement
                    })

                    slot.entity = myElement
                    slot.materializedEntities = new WeakMap()

                }

            }
        }
    }    


 


    #localSettings = Object.freeze({})
    #declaredSettings = Object.freeze({})
    #settingsContract = Object.freeze({})
    #underlyingWorkspace = null
    get localSettings() {return this.#localSettings}
    get declaredSettings() {return this.#declaredSettings}
    get settingsContext() {return this.#settingsContext()}
    get settings() {
        return this.#settingsContext().effective
    }
    #settingsContext() {
        const underlying = this.#underlyingWorkspace
        const seen = new Set([this])
        const layers = []
        let cursor = underlying
        while (cursor instanceof Workspace) {
            if (seen.has(cursor)) throw new Error("Workspace | cyclic settings context")
            seen.add(cursor)
            layers.push(cursor)
            cursor = cursor.underlyingWorkspace
        }
        const orderedLayers = [...layers].reverse()
        let effective = Object.freeze({})
        for (const layer of orderedLayers) effective = mergeSettings(effective, layer.localSettings)
        effective = mergeSettings(effective, this.#localSettings)
        const provenance = Object.create(null)
        for (const layer of orderedLayers) {
            for (const [key] of Object.entries(layer.localSettings)) {
                provenance[key] = layer.id
            }
        }
        for (const [key] of Object.entries(this.#localSettings)) provenance[key] = this.id
        return Object.freeze({
            effective,
            provenance: Object.freeze(provenance),
            local: this.#localSettings,
            declared: this.#declaredSettings
        })
    }
    get underlyingWorkspace() { return this.#underlyingWorkspace }
    #updateSettings(settings, caller) {
        if (!caller || !this.#settingsModifiers.has(caller)) throw new Error("Workspace | authorized settings caller required")
        if (!settings || typeof settings !== "object" || Array.isArray(settings)) throw new Error("Settings | invalid update")
        const next = Object.create(null)
        for (const [key, value] of Object.entries(this.#localSettings)) next[key] = value
        for (const [key, value] of Object.entries(settings)) {
            if (["__proto__", "prototype", "constructor"].includes(key)) throw new Error("Settings | unsafe key")
            if (Object.keys(this.#settingsContract).length && !Object.hasOwn(this.#settingsContract, key)) throw new Error("Settings | undeclared setting: " + key)
            if (Object.hasOwn(this.#settingsContract, key) && !ValueDeclaration.validateValue(value, this.#settingsContract[key])) throw new Error("Settings | invalid value: " + key)
            next[key] = value
        }
        this.#localSettings = mergeSettings({}, next)
        return this.#settingsContext()
    }
    #removeSettings(names, caller) {
        if (!caller || !this.#settingsModifiers.has(caller)) throw new Error("Workspace | authorized settings caller required")
        if (!Array.isArray(names) || names.some(name => typeof name !== "string")) throw new Error("Settings | invalid removal")
        if (Object.keys(this.#settingsContract).length) {
            for (const name of names) if (!Object.hasOwn(this.#settingsContract, name)) throw new Error("Settings | undeclared setting: " + name)
        }
        const next = Object.create(null)
        for (const [key, value] of Object.entries(this.#localSettings)) {
            if (!names.includes(key)) next[key] = value
        }
        this.#localSettings = mergeSettings({}, next)
        return this.#settingsContext()
    }

    
    // ------------------------------------------------------------------------------------------
    //          Public API
    // ------------------------------------------------------------------------------------------  



    //            Add Objects
    // ------------------------------------------------------------------------------------------    


    #presentations = new Map()
    #presentationSequence = 0
    #presentationQueue = Promise.resolve()
    #disposalRequested = false

    #enqueuePresentation(operation) {
        const result = this.#presentationQueue.then(operation)
        this.#presentationQueue = result.catch(() => {})
        return result
    }

    #prepareDisposal() {
        this.#disposalRequested = true
        return this.#enqueuePresentation(() => ({
            presentations: [...this.#presentations.keys()],
            slots: Object.values(this.#slots).filter(slot => slot.entity).map(slot => ({
                entity: slot.entity, modal: slot.gridArea === "modal"
            }))
        }))
    }

    #trackPresentation(entity, tracked) {
        return this.#gate.invoke({
            entity: this.#kuinu, service: "connectKuinu", functionname: "trackPresentation",
            args: {entity, tracked}
        })
    }

    #releasePresentation(entity) {
        return this.#enqueuePresentation(async () => {
            if (!entity) throw new Error("Workspace | presentation entity required")
            if (!this.#presentations.delete(entity)) return false
            // Destruction is permanent: never restore a removed claim on resolution failure.
            // Physical removal of the destroyed shell belongs to resource cleanup.
            if (!this.#disposalRequested) await this.#resolvePresentationSlotsNow()
            return true
        })
    }

    async #resolvePresentationSlots() {
        return this.#enqueuePresentation(() => {
            if (this.#disposalRequested) throw new Error("Workspace | disposal requested")
            return this.#resolvePresentationSlotsNow()
        })
    }

    async #resolvePresentationSlotsNow() {
        const eligible = []
        for (const record of this.#presentations.values()) {
            if (await this.#gate.invoke({entity: this.#kuinu, service: "connectKuinu", functionname: "isPresentationAlive", args: {entity: record.entity}})) eligible.push(record)
        }
        const resolutions = Object.keys(this.#slots).map(slot => {
            const records = eligible.filter(record => record.slot === slot)
            return {slot, ...resolvePresentations(records, this.#slots[slot].capacity)}
        })
        for (const {slot, visible, parked} of resolutions) {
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
            if (this.#disposalRequested) throw new Error("Workspace | disposal requested")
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
                    if (!["withdraw", "show", "hide"].includes(action)) throw new Error("Invalid presentation action")
                    try {
                        if (action === "withdraw") {
                            await this.#gate.invoke({
                                entity: this.#kuinu, service: 'connectKuinu',
                                functionname: 'movePresentation',
                                args: {entity: item.entity, parked: true}
                            })
                            this.#presentations.delete(item.entity)
                        } else {
                            this.#presentations.set(item.entity, {...existing, visible: action === "show"})
                        }
                        await this.#resolvePresentationSlotsNow()
                        if (action === "withdraw") await this.#trackPresentation(item.entity, false)
                    } catch (error) {
                        this.#presentations.set(item.entity, existing)
                        try { await this.#resolvePresentationSlotsNow() } catch (recoveryError) {
                            console.error("Presentation action recovery failed", recoveryError)
                        }
                        throw error
                    }
                    continue
                }
                const slot = this.#slots[item.slot]
                if (!item.entity || !slot?.entity) throw new Error("Invalid presentation slot or entity")
                const policy = (item.policy ?? "coexist").toLowerCase()
                const reveal = (item.reveal ?? "OnComplete").toLowerCase()
                if (!["progressive", "oncomplete"].includes(reveal)) throw new Error("Invalid presentation reveal")
                if (!["coexist", "replace", "stay"].includes(policy)) throw new Error("Invalid presentation policy")
                if (existing && existing.slot !== item.slot) throw new Error("Withdraw presentation before changing slots")
                await this.#gate.invoke({
                    entity: this.#kuinu, service: 'connectKuinu',
                    functionname: 'setParent',
                    args: {entity: item.entity, parent: slot.entity}
                })
                const setPending = pending => this.#gate.invoke({
                    entity: this.#kuinu, service: 'connectKuinu',
                    functionname: 'setPresentationPending', args: {entity: item.entity, pending}
                })
                if (item.entity.state !== "Materialized") {
                    if (reveal === "oncomplete" || slot.gridArea === "modal") await setPending(true)
                    try {
                        await this.#gate.invoke({
                            entity: this.#kuinu, service: 'connectKuinu',
                            functionname: 'materializeElement', args: item.entity
                        })
                    } catch (error) {
                        try { await setPending(true) } catch (cleanupError) { console.error("Presentation isolation failed", cleanupError) }
                        throw error
                    }
                }
                const presentation = {
                    entity: item.entity, owner: caller, slot: item.slot, policy,
                    visible: true, reveal, sequence: ++this.#presentationSequence,
                    resolvePriority: () => item.priority ?? claim.priority ?? claim.resolvePriority?.() ?? 0
                }
                try {
                    if (slot.gridArea === "modal") await setPending(false)
                    this.#presentations.set(item.entity, presentation)
                    await this.#resolvePresentationSlotsNow()
                    if (slot.gridArea !== "modal") await setPending(false)
                    await this.#trackPresentation(item.entity, true)
                } catch (error) {
                    if (existing) this.#presentations.set(item.entity, existing)
                    else this.#presentations.delete(item.entity)
                    if (!existing) {
                        try { await setPending(true) } catch (cleanupError) {
                            console.error("Presentation isolation failed", cleanupError)
                        }
                        try {
                            await this.#gate.invoke({
                                entity: this.#kuinu, service: 'connectKuinu',
                                functionname: 'movePresentation',
                                args: {entity: item.entity, parked: true}
                            })
                        } catch (cleanupError) {
                            console.error("Presentation parking failed", cleanupError)
                        }
                    }
                    try { await this.#resolvePresentationSlotsNow() } catch (recoveryError) {
                        console.error("Presentation resolution recovery failed", recoveryError)
                    }
                    throw error
                }
                materializedEntities[item.id] = {entity: item.entity, state: item.entity.state}
            }
            return {claimId: claim.id, materializedEntities}
        })
    }

    #debugLog(type, msg) {
        if (this.#debug) {
            console[type](msg)
        }
    }

}



