/**
 * @kuinuComponent
 * @name FabElement
 * @file public/kuinuCore/FabElement.js
 *
 * @purpose
 * Base visual representation for Kuinu elements, InteractionComponents and Workspaces, managing their DOM shells and responsive styling.
 *
 * @responsibilities
 * - Materialize a DOM shell and preserve it during refresh
 * - Resolve conditional stylesets and reconcile applied properties
 * - Serialize refresh and presentation visibility changes
 * - Manage structural parentage and shell ordering
 * - Register responsive and DOM event callbacks
 * - Release visual resources during destruction
 *
 * @interfaces
 * - Kuinu via Gate: materialization, responsive registration, structural movement and cleanup
 * - InteractionComponent and Workspace: inherited visual representation
 * - StateMachine: internal rendering lifecycle
 * - ModuleRegistry: lifecycle callback binding
 * - Browser DOM: shell, attributes, events and native dialogs
 *
 * @architecturalContext
 * Visual representation is separate from ownership and application behavior. Refresh is not rematerialization. Stylesets are exclusive rather than cumulative. Recovery does not guarantee DOM rollback; reusable dematerialization is deferred.
 *
 * @internalStructure
 * - Identity, owner and structural parent
 * - Internal rendering state machine
 * - Gate capabilities
 * - Shell and presentation parking state
 * - Serialized refresh queue
 * - Style resolution and reconciliation
 * - Responsive and event handling
 * - Resource release
 */

import { StateMachine } from './StateMachine.js';
import { Gate } from "./Gate.js";


export class FabElement {
    static declaration = {
        "identity": {
            "id": "FabElement",
            "name": "FabElement",
            "type": "Infrastructure"
        },
        "semantics": {
            "description": "Materializes visual shells and manages responsive layout and styling; visual parentage is distinct from ownership."
        },
        "properties": {},
        "relations": {
            "implements": [
                "visualElementRole"
            ]
        }
    }

    static #executionTrackers = new WeakMap()

    static bindLifecycle(entity, beginExecution) {
        if (this.#executionTrackers.has(entity) || typeof beginExecution !== "function") throw new Error("FabElement | invalid lifecycle binding")
        this.#executionTrackers.set(entity, beginExecution)
    }

    #runCallback(callback) {
        if (this.#resourceReleaseRequested) return
        const track = FabElement.#executionTrackers.get(this)
        let finish
        try {
            finish = track ? track([this]) : () => {}
        } catch (error) {
            console.warn("FabElement | callback admission rejected", error)
            return
        }
        try {
            const result = callback()
            if (result && typeof result.then === "function") return Promise.resolve(result).finally(finish)
            finish()
            return result
        } catch (error) {
            finish()
            throw error
        }
    }


    static type = "FabElement"

    // ------------------------------------------------------------------------------------------
    //          Public API
    // ------------------------------------------------------------------------------------------    

    get id() {return this.#id}
    get state() {return this.#internalStatemachine.current} 
    get parent() {return this.#parent}   
    get owner() {
        return this.#owner
    }

    // ------------------------------------------------------------------------------------------
    //          Protected API
    // ------------------------------------------------------------------------------------------    

    async accept(connector) {
        this.#gate.accept({accessToken: this.#gateToken, connection: connector})
    }    
        
    #setParent(parent){
        if (!parent) {
            throw new Error(`[${this.id}] set parent | parent is not defined.`)
        }
        const visited = new Set([this])
        let ancestor = parent
        while (ancestor) {
            if (visited.has(ancestor)) throw new Error("FabElement | circular structural parentage")
            visited.add(ancestor)
            ancestor = ancestor.parent
        }
        this.#parent = parent
        //this.#gate.expose({entity: parent, exposeSelf: ()=>{return this}, service: 'connectFabelement2parent', accessToken: this.#gateToken})
    }

    // ------------------------------------------------------------------------------------------
    //          Internal Properties
    // ------------------------------------------------------------------------------------------    
    #debug = false
    
    #id
    #owner
    #parent
    #kuinu
    #messenger
    #registry

    #gate
    #gateToken = {}

    #parameters
    #propertiesStatic
    #propertiesDynamic
    #events

    #renderInteractionComponent = null
    #initializeInteractionComponent = null
    
    #shell = null
    #resourceReleaseRequested = false
    #eventController = new AbortController()
    #presentationParking = null
    #presentationPending = false

    #applyPresentationPending(shell) {
        if (!shell) return
        if (this.#presentationPending) {
            shell.inert = true
            shell.style.setProperty("opacity", "0", "important")
        } else {
            shell.inert = false
            shell.style.removeProperty("opacity")
        }
    }
    #runtimeContext
    #style = []
    #defaultStyle 
    #layout    
    #activeBreakpoint = null

    #properties = {
        global: {
            breakpoint: ()=>{return this.#calcBreakpoint()},
        },
        fabElement: {
            isHovered: false
        },
        custom: {

        }
    }    

    #internalStatemachine
    #internalStatemachineToken = {}    
    #internalStatemachineDefinition = {
        defaultState: "Created",
        initialAction: "create",
        rules: {
            Constructor: {
                definition: {id: 0, priority: 0},
                actions: {
                    create: {interState: null, target: "Created", action: ()=>{}},
                },  
            },
            Created: {
                definition: {id: 0, priority: 0},
                actions: {
                    materialize: {interState: "Materializing", target: "Materialized", action: async (parameters)=>{
                        await this.#resolveParameters() 
                        this.#layout = this.#runtimeContext.layout()                   
                        if (!!this.constructor.contract) {
                            await this.#registry.bindContract({requestor: this, classDefinition: this.constructor})
                        }  
                        if (this.#initializeInteractionComponent) {
                            await this.#initializeInteractionComponent()
                        }    
                        this.#shell = await this.#createDOMElement();
        
                        await this.#gate.invoke({
                            entity: this.#kuinu,
                            service: 'connectKuinu',
                            functionname: 'registerResponsive',
                            args: {
                                fabElement: this,
                                onBreakpointChange: (args)=>{this.#onBreakpointChange(args)}
                            }
                        })
                        this. #setBaseListeners()
                        await this.#setupEvents();
                        await this.#enqueueRefresh(()=>this.#refreshElement())
                        await this.#renderContent()
                    }},
                },               
            },
            Materializing: {definition: {id: 0, priority: 0}, actions: {}},  
            Materialized: {
                definition: {id: 0, priority: 0},
                actions: {
                    refresh: {interState: "Refreshing", target: "Materialized", action: async ()=>{await this.#refreshElement()}},
                    renderContent: {interState: "Refreshing", target: "Materialized", action: async (parameters)=>{await this.#renderContent(parameters)}},
                    dematerialize: {interState: "Dematerializing", target: "Dematerialized", action: async (parameters)=>{

                    }},
                },               
            },  
            Refreshing: {
                definition: {id: 0, priority: 0},
                actions: {
                    refreshFailed: {target: "Materialized"},
                    materialize: {interState: "Materializing", target: "Materialized", action: async (parameters)=>{
                        //await this.#materialize()
                    }},
                },                   
            },
            Initializing: {definition: {id: 0, priority: 0}, actions: {},               },        
            Initialized: {
                definition: {id: 0, priority: 0},
                actions: {
                    materialize: {interState: "Materializing", target: "Materialized", action: async (parameters)=>{
                        //await this.#materialize()
                    }},
                },               
            },  
            Rendering: {definition: {id: 0, priority: 0}, actions: {}},
            Dematerializing: {definition: {id: 0, priority: 0}, actions: {}},
            Dematerialized: {definition: {id: 0, priority: 0}, actions: {}},
            Rendered: {
                definition: {id: 0, priority: 0},
                actions: {},  
            },     
            Retiring: {definition: {id: 0, priority: 0}, actions: {}},
            Retired: {
                definition: {id: 0, priority: 0},
                actions: {},  
            }                            
        }
    }


    // ------------------------------------------------------------------------------------------
    //              Constructor
    // ------------------------------------------------------------------------------------------    


    constructor({id, owner, parent, kuinu, messenger, parameters, events, contractHandler, style, bootstrapInteractionComponent, bootstrapWorkspace}) {
        
        this.#id = id || "FabElement-"+this.uuId()
        this.#owner = owner || null
        this.#parent = parent || null
        this.#kuinu = kuinu || null
        this.#messenger = messenger || null
        this.#parameters = parameters;
        this.#style = style || [];
        if (bootstrapInteractionComponent) {
            this.#renderInteractionComponent = bootstrapInteractionComponent.renderContent
            this.#initializeInteractionComponent = bootstrapInteractionComponent.initialize
        }


        this.#gate = new Gate({
            accessToken: this.#gateToken,
            parent: this,
            parentClass: "FabElement",
            expose: {
                'connectFabelement2Kuinu': {
                    reorderChildren: ({children, owner}, caller) => {
                        if (caller !== kuinu || this.owner !== owner) throw new Error("FabElement | unauthorized child ordering")
                        return this.#enqueueRefresh(() => {
                            if (!this.#shell || children.some(child => !(child instanceof FabElement) || child.owner !== owner || child.#parent !== this || child.#shell?.parentNode !== this.#shell)) {
                                throw new Error("FabElement | invalid structural children")
                            }
                            for (const child of children) this.#shell.appendChild(child.#shell)
                        })
                    },
                    detachStructure: ({expectedParent}, caller) => {
                        if (caller !== kuinu) throw new Error("FabElement | unauthorized structural detachment")
                        return this.#enqueueRefresh(() => {
                            if (this.#parent !== expectedParent) return false
                            if (this.#shell) {
                                if (this.#shell instanceof HTMLDialogElement && this.#shell.open) this.#shell.close()
                                this.#shell.remove()
                            }
                            this.#parent = null
                            return true
                        })
                    },
                    releaseResources: (args, caller) => {
                        if (caller !== kuinu) throw new Error("FabElement | unauthorized resource cleanup")
                        return this.#releaseResources()
                    },
                    stateTransition: async (args)=>{
                        if (args.action === "refresh" || args.action === "renderContent") {
                            return await this.#refresh(args.action, args.parameters ?? {})
                        }
                        return await this.#internalStatemachine.transition({requestor: this, token: this.#internalStatemachineToken, action: args.action, parameters: args.parameters ?? {}})
                    },
                    setPresentationPending: ({pending})=>this.#enqueueRefresh(async () => {
                        if (this.#presentationPending === pending) return
                        if (!pending && this.#shell) {
                            await this.#applyResolvedStyles(true)
                        } else {
                            this.#presentationPending = pending
                            this.#applyPresentationPending(this.#shell)
                        }
                    }),
                    setModalActive: ({active})=>{
                        const dialog = this.#shell
                        if (!(dialog instanceof HTMLDialogElement)) throw new Error("Invalid modal shell")
                        if (active) {
                            dialog.hidden = false
                            dialog.style.removeProperty("display")
                            if (!dialog.open) dialog.showModal()
                            else if (!dialog.contains(document.activeElement)) dialog.focus()
                        } else {
                            if (dialog.open) dialog.close()
                            dialog.hidden = true
                            dialog.style.setProperty("display", "none", "important")
                        }
                    },
                    movePresentation: ({workspace, parked})=>{
                        if (!this.#shell || !this.#parent.#shell || !workspace.#shell) {
                            throw new Error("Presentation shell is not materialized")
                        }
                        if (parked && !workspace.#presentationParking) {
                            const parking = document.createElement("div")
                            parking.hidden = true
                            parking.style.display = "none"
                            workspace.#shell.appendChild(parking)
                            workspace.#presentationParking = parking
                        }
                        const destination = parked ? workspace.#presentationParking : this.#parent.#shell
                        if (this.#shell.parentNode !== destination) destination.appendChild(this.#shell)
                    },
                    setParent: (args)=>{
                        this.#setParent(args)
                    },
                    testConnection: ()=>{
                        // DEBUG - only for testing purposes, should be removed in production
                        console.warn(`[${this.id}] FabElement | connection successful`)
                    }                    
                },
                'connectFabelement2parent': {
                    default: ()=>{
                        // DEBUG - not sure if later needed or not 
                    }
                },
                'connectChild': {
                    getShell: ()=>{
                        return this.#shell
                    },
                },
                'connectFabelement2owner': {
                    getGeometry: () => {
                        const rect = this.#shell.getBoundingClientRect()
                        return {x: rect.x, y: rect.y, width: rect.width, height: rect.height, coordinateSystem: "viewport"}
                    },
                    getShell: ()=>{
                        return this.#shell
                    },
                    refresh: async ()=>{
                        await this.#refresh()
                    }
                }
            },  
            accept: {
                'connectFabelement2Kuinu': {localId: 'connectKuinu', level: 'instance'},
                'connectSlots': {localId: 'accessWorkspace', level: 'instance', return: 'fabelementOwner'},
                'connectFabelement2parent': {localId: 'accessChild', level: 'instance', return: 'connectChild'},
                'connectChild': {localId: 'accessParent', level: 'instance'},
                'connectFabelement2owner': {localId: 'connectOwnedFabEl', level: 'instance'},
            }     
        })
        this.#gate.expose({entity: kuinu, exposeSelf: ()=>{return this}, service: 'connectFabelement2Kuinu', accessToken: this.#gateToken})     
        
        if (parent) {this.#gate.expose({entity: parent, exposeSelf: ()=>{return this}, service: 'connectFabelement2parent', accessToken: this.#gateToken})}
        if (owner) {this.#gate.expose({entity: owner, exposeSelf: ()=>{return this}, service: 'connectFabelement2owner', accessToken: this.#gateToken})}

        this.#propertiesStatic = {}
        this.#propertiesDynamic = {}

        this.#events = events || []

        this.#internalStatemachine = new StateMachine({
            parent: this, 
            token: this.#internalStatemachineToken,
            lifecycleDefinition: this.#internalStatemachineDefinition
        })
        
        this.#propertiesStatic = {}
        this.#propertiesDynamic = {}  

        Object.seal(this)
        if (new.target === FabElement) {
            Object.seal(this)
        }        
        Object.freeze(FabElement.prototype)  

    }



    // ------------------------------------------------------------------------------------------
    //      Private Functions
    // ------------------------------------------------------------------------------------------    


    // static getters
    get #tag() {return this.#propertiesStatic.tag}


    // dynamic parameters
    get #visible() {return this.#dynResolve(this.#propertiesDynamic.visible)}


    //          State Machine Functions
    // ------------------------------------------------------------------------------------------    
      

    async #resolveParameters() {
        this.#runtimeContext = await this.#gate.invoke({
            entity: this.#kuinu,
            service: 'connectKuinu',
            functionname: 'getRuntimeContext',
            args: {}
        })
        
        this.#propertiesStatic.tag = this.#parameters?.tag || 'div'
        this.#propertiesStatic.hasText = this.#parameters?.hasText || false
        this.#propertiesStatic.overrideElement = this.#parameters?.overrideElement || null
        this.#propertiesStatic.debug = this.#parameters?.debug || false
  
        this.#propertiesDynamic.innerHTML = this.#parameters?.innerHTML || null
        this.#propertiesDynamic.disableSelect = this.#parameters?.disableSelect || false
        this.#propertiesDynamic.readonly = this.#parameters?.readonly || false
        this.#propertiesDynamic.disabled = this.#parameters?.disabled || false
        this.#propertiesDynamic.visible = this.#parameters?.visible ?? true
        this.#propertiesDynamic.addClass = this.#parameters?.addClass || null      
        this.#propertiesDynamic.binding = this.#parameters?.binding || null
    
    }         


    async #renderContent(parameters) {
        if (this.#renderInteractionComponent) {
            await this.#renderInteractionComponent({version: 'default'})
        }
    }

    //            Rendering
    // ------------------------------------------------------------------------------------------

    #releaseResources() {
        this.#resourceReleaseRequested = true
        this.#eventController.abort()
        return this.#enqueueRefresh(() => {
            const shell = this.#shell
            if (shell) {
                if (shell instanceof HTMLDialogElement && shell.open) shell.close()
                shell.remove()
            }
            this.#shell = null
            this.#presentationParking = null
            this.#appliedStyles.clear()
        })
    }

    #refreshQueue = Promise.resolve()
    #appliedStyles = new Set()

    #enqueueRefresh(operation) {
        const request = this.#refreshQueue.then(operation)
        this.#refreshQueue = request.catch(() => {})
        return request
    }

    async #refresh(action = "refresh", parameters = {}) {
        return this.#enqueueRefresh(async () => {
            try {
                return await this.#internalStatemachine.transition({requestor: this, token: this.#internalStatemachineToken, action, parameters, strict: true})
            } catch (error) {
                if (this.state === "Refreshing") {
                    try {
                        await this.#internalStatemachine.transition({requestor: this, token: this.#internalStatemachineToken, action: "refreshFailed", strict: true})
                    } catch (recoveryError) {
                        console.error(`[${this.id}] refresh | lifecycle recovery failed`, recoveryError)
                    }
                }
                throw error
            }
        })
    }

    async #refreshElement() {
        await this.#setElementAttributes()
        await this.#applyResolvedStyles()
    }

    async #valueOf(input) {
        return typeof input === "function" ? await input() : await input
    }

    async #setElementAttributes() {
        if (!this.#shell) throw new Error(`[${this.id}] refresh | missing shell`)
        if (this.#propertiesDynamic.innerHTML && this.#propertiesStatic.tag === "span") {
            this.#shell.innerHTML = await this.#valueOf(this.#propertiesDynamic.innerHTML)
        }
    }

    async #setStyleAttributes() {
        return this.#enqueueRefresh(() => this.#applyResolvedStyles())
    }

    async #applyResolvedStyles(revealPresentation = false) {
        if (!this.#shell) throw new Error(`[${this.id}] style | missing shell`)
        const styles = await this.validStyle()
        const resolved = new Map()
        for (const [key, value] of Object.entries(styles)) {
            const property = key.startsWith("--") ? key : key.replace(/[A-Z]/g, letter => "-" + letter.toLowerCase()).replace(/^ms-/, "-ms-")
            resolved.set(property, await this.#valueOf(value))
        }
        const visible = await this.#visible
        const disableSelect = await this.#dynResolve(this.#propertiesDynamic.disableSelect)
        if (disableSelect) {
            for (const property of ["-webkit-touch-callout", "-webkit-user-select", "-khtml-user-select", "-moz-user-select", "-ms-user-select", "user-select"]) {
                resolved.set(property, "none")
            }
        }
        const shell = this.#shell
        if (revealPresentation) {
            this.#presentationPending = false
            this.#applyPresentationPending(shell)
        }
        const protectedProperty = key => (key === "display" && shell instanceof HTMLDialogElement) ||
            (key === "opacity" && this.#presentationPending)
        // Rebuild only the declaration-owned properties, synchronously.
        // Reapplying the full set also handles CSS shorthand/longhand interactions.
        for (const key of this.#appliedStyles) {
            if (!protectedProperty(key)) shell.style.removeProperty(key)
        }
        for (const [key, value] of resolved) {
            if (key !== "display" && !protectedProperty(key) && value != null) {
                shell.style.setProperty(key, String(value))
            }
        }
        if (!(shell instanceof HTMLDialogElement)) {
            shell.style.display = visible ? (resolved.get("display") ?? "") : "none"
        }
        this.#appliedStyles = new Set(resolved.keys())
    }

    async validStyle() {
        const validStyle = await this.getValidSet(this.#style)
        return validStyle.style
    }    

    async getValidSet(style) {  
        //console.log(this.id)
        const validSets = []
        if (!this.isArray(style)) {
            throw new Error(`[${this.id}] style | expected styleset array`)
        }        
        for (const styleset of style) {
            if (!styleset?.when) continue

            if (typeof(styleset.when) === 'function') {
                if (await styleset.when()) {
                    validSets.push(styleset)
                }
            }
            else {
                const check = Object.entries(styleset.when)
                    .every(([condition, value]) =>
                        this.getProperty(condition) === value
                    )
                if (check) validSets.push(styleset)
            }
        }

        if (validSets.length === 0) {
            return {
                when: {},
                style: {},
                check: "no valid styleset found"
            }
        }

        if (validSets.length > 1) {
            throw new Error(`[${this.id}] style | ${validSets.length} matching stylesets`)
        }

        return validSets[0]
    }    

    //      Responsive Layout & Breakpoints
    // ------------------------------------------------------------------------------------------

    async breakpoints() {
        const layout = this.#layout
        const bps = [];
        for (let s of [...await this.#style]) {
            if (!bps.some(bp => layout[bp.breakpoint] === layout[s.breakpoint])) bps.push({ breakpoint: layout[s.breakpoint], isTriggered: false });
        }
        bps.sort((a, b) => layout[a.breakpoint] - layout[b.breakpoint]);
        return bps;
    }

    async #onBreakpointChange({breakpoint, width}) {
        return await this.#runCallback(async () => {

        if (this.#resourceReleaseRequested) return
        // Remember the current global breakpoint.
        this.#activeBreakpoint = breakpoint;

        // Only refresh elements that are already materialized.
        if (this.state !== "Refreshing" &&
            this.state !== "Materialized") {
            return;
        }

        await this.#refresh();
        await this.#breakpointFunction();
        })
    }


    async #calculateActiveBreakpoint(width) {
        const layout = this.#layout
        let maxBP = 0;
        for (let bp of (await this.breakpoints()).map(b => layout[b.breakpoint])) if (width > bp) maxBP = Math.max(maxBP, bp);
        return maxBP;
    }   

    #calcBreakpoint() {
        const width = window.innerWidth;

        return [...this.#layout]
            .sort((a, b) => b.breakpoint - a.breakpoint)
            .find(item => width >= item.breakpoint)
            ?.layout;        
    }

    
    async #breakpointFunction() {
        const base = this.#style;
        if (typeof base.function === "function") await base.function();
    }    


    //      DOM Materialization
    // ------------------------------------------------------------------------------------------    
      

    async #createDOMElement() {
        if (this.#debug) {console.log(`⬜️ [${this.#id}] create DOM shell | creating shell for [${this.#id}], parent: ${this.#parent?.id}`)}
        if (!this.#parent?.id) {
            //console.error("Error - ", this.id, this.#parent)
        }
        
        //console.log(this.#parent)
        const parentShell = this.#parent ? this.#parent.#shell : document.body

        if (!parentShell) {
            throw new Error(`[${this.id}] DOM shell could not be created: parent [${this.#parent?.id}] has no shell`)
        }
        const myNewElement = document.createElement(this.#tag);
            myNewElement.id = `[${this.#id}]`;
            if (myNewElement instanceof HTMLDialogElement) {
                myNewElement.hidden = true
                myNewElement.style.setProperty("display", "none", "important")
                myNewElement.addEventListener("cancel", event => event.preventDefault(), {signal: this.#eventController.signal})
                myNewElement.setAttribute("aria-label", this.#parameters?.accessibleLabel ?? "Dialog")
            }
            if (this.#presentationPending) this.#applyPresentationPending(myNewElement)
            parentShell.appendChild(myNewElement); 
            //console.log(`⬜️ [${this.id}] create DOM element | fabElement has been materialized.`)        
    

        return myNewElement;
    }    

    #setBaseListeners() {
        this.#shell.addEventListener('mouseover', ()=>this.#runCallback(()=>{
            this.#properties.fabElement.isHovered = true
            //console.log(this.id, "hover ON")
            //this.#refresh()
        }), {signal: this.#eventController.signal})
        this.#shell.addEventListener('mouseout', ()=>this.#runCallback(()=>{
            this.#properties.fabElement.isHovered = false
            //console.log(this.id, "hover OFF")
            //this.#refresh()
        }), {signal: this.#eventController.signal})
    }


    //            Events
    // ------------------------------------------------------------------------------------------

    async #setupEvents() {
        if (this.id === "homeButton") {
        }
        for (let myEvent of this.#events) {
            const options = {signal: this.#eventController.signal, ...(["touchmove", "touchstart", "touchend"].includes(myEvent.event) ? {passive: false} : {})};
            this.#shell.addEventListener(myEvent.event, e => {
                try {
                    const result = this.#runCallback(() => myEvent.function(e, this))
                    if (result && typeof result.then === "function") result.catch(error => console.error("FabElement | event callback failed", error))
                } catch (error) {
                    console.error("FabElement | event callback failed", error)
                }
            }, options);
        }
    }


    //            Helper Functions
    // ------------------------------------------------------------------------------------------

    getProperty(key) {
        //console.log(key)
        let myValue
        if (this.#properties.global?.[key] != undefined) {
            return typeof(this.#properties.global?.[key]) === 'function' ? this.#properties.global?.[key]() : this.#properties.global?.[key]
        }
        if (this.#properties.fabElement?.[key] != undefined) {
            return typeof(this.#properties.fabElement?.[key]) === 'function' ? this.#properties.fabElement?.[key]() : this.#properties.fabElement?.[key]
        }
        if (this.#properties.custom?.[key] != undefined) {
            return typeof(this.#properties.custom?.[key]) === 'function' ? this.#properties.custom?.[key]() : this.#properties.custom?.[key]
        }                
    }

    async #dynResolve(attribute) {
        if (typeof(attribute) === 'function') {return await attribute()} 
        else {return attribute}
    }       

    isArray(input) {
        let myResult = false
        if(Object.prototype.toString.call(input) === '[object Array]') {myResult = true}
        return myResult
    }

    uuId() {
        return "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c => (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16));
    }    


} 
