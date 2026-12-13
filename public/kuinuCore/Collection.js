/**
 * @kuinuComponent
 * @name Collection
 * @file public/kuinuCore/Collection.js
 *
 * @purpose
 * Reusable InteractionComponent that reconciles a collection of child instances against declared item identities.
 *
 * @responsibilities
 * - Resolve item list, identifier field, child class and fulfillment
 * - Validate and normalize item identifiers
 * - Retain existing child instances and register new ones
 * - Request destruction of obsolete children and track pending removals
 * - Scope bindings and callbacks to raw item identifiers
 * - Reorder children and expose the current ordered collection
 *
 * @interfaces
 * - InteractionComponent: inherited layer capabilities and render hook
 * - Owner: className, idField, items and contractFulfillment inputs
 * - Child components: item-scoped fulfillment
 * - IC layer API: registerUIcomponent, removeUIcomponent, destructionStatus and reorderOwnedChildren
 * - Consumers: collectionItems output binding
 *
 * @architecturalContext
 * Ordinary IC without privileged framework access. Does not own application data. Retained children are not automatically refreshed by reconciliation. Partial successful changes are retained on failure. Real materialization and ordering require integration verification. Legacy muh output remains a placeholder.
 *
 * @internalStructure
 * - Static protocol declaration
 * - Layer definition and render hook
 * - Data model and output fulfillment
 * - Identity and retiring-item maps
 * - Scoped fulfillment helper
 * - Reconciliation algorithm
 * - Default and Rendered states
 * - Responsive inner shell
 */

import { InteractionComponent } from "./InteractionComponent.js"

export class Collection extends InteractionComponent {

    static declaration = {
        layer: 'Collection',
        semantics: {
            "purpose": "Reconcile repeated child instances",
            "description": "Reconciles child identities against supplied items and scopes bindings and callbacks to each item identifier.",
            "concepts": [
                "kuinu.webPage.frameworkDocumentation:collection"
            ],
            "guidance": "Does not own application data or automatically refresh retained children."
        },
        dataContract: {
            input: {
                value: {
                    className: {dataType: 'string', defaultValue: {value: {}, binding: {}}},
                    compositionMember: {dataType: 'string', optional: true, defaultValue: ""},
                    idField: {dataType: 'string', defaultValue: {value: {}, binding: {}}}
                },
                binding: {
                    items: {dataType: 'function'},
                    contractFulfillment: {dataType: 'function'}
                },
                callback: {}
            },
            output: {
                value: {muh: {dataType: 'function'}},
                binding: {collectionItems: {dataType: 'array'}},
                callback: {}
            }
        },
        intentContract: {
            inbound: {},
            outbound: {}
        }
    }

    // NADIRA — LAYER MIGRATION: Collection is a regular autonomous IC layer.
    // Its protected API stays bound to Collection even when subclasses declare
    // their own layers; no implicit contract, UI or state-machine merging.
    #interactionComponent = this.defineInteractionComponent({
        layer: Collection.declaration.layer,
        intentMapping: () => ({inbound: {}}),
        stateMachine: () => {return this.#stateMachine},
        outputFulfillment: () => {return this.#outputFulfillment},
        UIdefinition: ()=>{return this.#UIdefinition},
        dataModel: ()=>{return this.#dataModel},
        onRender: async ()=>{
            await this.#interactionComponent.stateChange({action: 'render', args: {}})
        }
    });   
    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Public API & Interaction Contract
    // -------------------------------------------------------------------------------------------------------------------------------------
    



    

    #scopeContractFulfillment(fulfillment, id) {
            //console.warn(this.id, "SCOPING:", fulfillment)
            const scoped = {
                value: {},
                binding: {},
                callback: {}
            };
            //console.log(fulfillment)
            // Values remain unchanged.
            for (const [name, value] of Object.entries(fulfillment.value ?? {})) {
                scoped.value[name] = value;
            }

            // Bindings receive the instance ID.
            for (const [name, binding] of Object.entries(fulfillment.binding ?? {})) {

                if (typeof binding !== 'function') {
                    throw new TypeError(`Binding '${name}' must be a function.`);
                }

                scoped.binding[name] = (...args) => binding(id, ...args);
            }

            // Callbacks receive the instance ID.
            for (const [name, callback] of Object.entries(fulfillment.callback ?? {})) {

                if (typeof callback !== 'function') {
                    throw new TypeError(`Callback '${name}' must be a function.`);
                }

                scoped.callback[name] = (...args) => callback(id, ...args);
            }

            //console.warn(this.id, "SCOPING - result:", scoped)

            return scoped;
        }    
    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Data Model
    // -------------------------------------------------------------------------------------------------------------------------------------

    #outputFulfillment = {
        value: {
            muh: ()=>{return "wawawawa!"}
        },
        binding: {
            collectionItems: async ()=>{
                return this.#collectionItems
            }
        },
        callback: {}          
    }


    #dataModel = {
        className: {
            dataType: 'string',
            resolve: [{method: 'value', source: 'className'}]
        },
        compositionMember: {
            dataType: 'string',
            resolve: [{method: 'value', source: 'compositionMember'}]
        },
        idField: {
            dataType: 'string',
            resolve: [{method: 'value', source: 'idField'}]
        },
        items: {
            dataType: 'array',
            resolve: [
                {method: 'binding', source: 'items'}

            ]
        },
        contractFulfillment: {
            dataType: 'object',
            resolve: [
              {method: 'binding', source: 'contractFulfillment'}
            ],
        },
    }  



    // -------------------------------------------------------------------------------------------------------------------------------------
    //         State Machine
    // -------------------------------------------------------------------------------------------------------------------------------------


#collectionItems = []
    #itemsById = new Map()
    #retiringItems = new Map()

    async #reconcile() {
        const items = await this.#interactionComponent.data('items')
        const idField = await this.#interactionComponent.data('idField')
        const className = await this.#interactionComponent.data('className')
        const compositionMember = await this.#interactionComponent.data('compositionMember')
        const fulfillment = await this.#interactionComponent.data('contractFulfillment')
        if (!Array.isArray(items) || typeof idField !== "string" || !idField.trim()) throw new Error("Collection | invalid items or idField")
        const desired = new Map()
        for (const item of items) {
            const rawId = item?.[idField]
            if ((typeof rawId !== "string" && typeof rawId !== "number") || !String(rawId).trim() || (typeof rawId === "number" && !Number.isFinite(rawId))) throw new Error("Collection | invalid item id")
            const id = String(rawId)
            if (desired.has(id) || id === "innerShell" || Object.hasOwn(Object.prototype, id)) throw new Error("Collection | duplicate or reserved item id: " + id)
            desired.set(id, rawId)
        }
        for (const [id, entity] of this.#retiringItems) {
            const status = await this.#interactionComponent.destructionStatus(entity)
            if (status.state === "Destroyed") this.#retiringItems.delete(id)
            else if (status.state === "DestructionFailed") throw status.error
            else if (desired.has(id)) throw new Error("Collection | item destruction still pending: " + id)
        }
        for (const [id, entity] of this.#itemsById) {
            if (!desired.has(id)) {
                await this.#interactionComponent.removeUIcomponent({id})
                this.#itemsById.delete(id)
                this.#retiringItems.set(id, entity)
                this.#collectionItems = [...this.#itemsById.values()]
            }
        }
        for (const [id, rawId] of desired) {
            if (this.#itemsById.has(id)) continue
            const style = [
                        {when: {breakpoint: "screen"}, style: {display: "inline", width: "100%", height: "100%"}},
                        {when: {breakpoint: "laptop"}, style: {display: "inline", width: "100%", height: "100%"}},
                        {when: {breakpoint: "mobile"}, style: {display: "inline-block", width: "100%", height: "100%"}}
                    ]
            const scopedFulfillment = this.#scopeContractFulfillment(fulfillment, rawId)
            let entity
            if (typeof compositionMember === "string" && compositionMember.trim() && typeof this.#interactionComponent.instantiate === "function") {
                entity = await this.#interactionComponent.instantiate({
                    component: compositionMember,
                    id,
                    parent: "innerShell",
                    contract: {
                        style,
                        value: scopedFulfillment.value,
                        binding: scopedFulfillment.binding,
                        callback: scopedFulfillment.callback
                    }
                })
            } else {
                entity = await this.#interactionComponent.registerUIcomponent({
                    version: "default", id,
                    definition: {
                        parent: "innerShell", className,
                        style,
                        contractFulfillment: scopedFulfillment
                    }
                })
            }
            this.#itemsById.set(id, entity)
            this.#collectionItems = [...this.#itemsById.values()]
        }
        const ordered = [...desired.keys()].map(id => this.#itemsById.get(id))
        await this.#interactionComponent.reorderOwnedChildren({parent: "innerShell", children: ordered})
        this.#collectionItems = ordered
    }

    #stateMachine = {
        defaultState: "Default",
        initialAction: null,
        rules: {
            Default: {
                definition: {id: 0, priority: -1},
                actions: {render: {target: "Rendered", action: async () => this.#reconcile()}}
            },
            Rendered: {
                definition: {id: 0, priority: -1},
                actions: {render: {target: "Rendered", action: async () => this.#reconcile()}}
            }
        }
    }

    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Layout & UI Definition
    // -------------------------------------------------------------------------------------------------------------------------------------


    #UIdefinition = {
        default: {
            innerShell: {
                parent: this, className: 'FabElement',          
                style: [
                    {
                    when: {breakpoint: "screen"},  
                    style: {display: "inline", width: "100%", height: "100%"}
                    },
                    {
                    when: {breakpoint: "laptop"},
                    style: {display: "inline", width: "100%", height: "100%"}
                    },
                    {
                    when: {breakpoint: "mobile"},
                    style: {display: "inline-block", width: "100%", height: "100%"}
                    } 
                ],
            },    
        } 
    }
    

}



