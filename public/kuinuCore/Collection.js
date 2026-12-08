
import { InteractionComponent } from "./InteractionComponent.js"

export class Collection extends InteractionComponent {

    static declaration = {
        layer: 'Collection',
        semantics: {description: "muh"},
        dataContract: {
            input: {
                value: {
                    className: {dataType: 'string', defaultValue: {value: {}, binding: {}}},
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
            inbound: {intent: {}},
            outbound: {intent: {}}
        }
    }

    // NADIRA — LAYER MIGRATION: Collection is a regular autonomous IC layer.
    // Its protected API stays bound to Collection even when subclasses declare
    // their own layers; no implicit contract, UI or state-machine merging.
    #interactionComponent = this.defineInteractionComponent({
        layer: Collection.declaration.layer,
        intentMapping: () => ({inbound: {
            intent: [{action: "intent"}],
            intent2owner: [{action: "intent2owner"}]
        }}),
        stateMachine: () => {return this.#stateMachine},
        outputFulfillment: () => {return this.#outputFulfillment},
        UIdefinition: ()=>{return this.#UIdefinition},
        dataModel: ()=>{return this.#dataModel},
        onRender: async ()=>{
            await this.#interactionComponent.stateChange({action: 'render', args: {}})
        },
        configuration: () => {
            return {
                messengerRegistration: 'proxy'
            }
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
        idField: {
            dataType: 'string',
            resolve: [{method: 'value', source: 'idField'}]
        },
        items: {
            dataType: 'object',
            resolve: [
                {method: 'binding', source: 'items'}

            ]
        },
        contractFulfillment: {
            dataType: 'function',
            resolve: [
              {method: 'binding', source: 'contractFulfillment'}
            ],
        },
    }  



    // -------------------------------------------------------------------------------------------------------------------------------------
    //         State Machine
    // -------------------------------------------------------------------------------------------------------------------------------------


#collectionItems = []
    #onItemCreated

    constructor(args) {
        super(args)
        this.#onItemCreated = args.parameters?.onItemCreated
    }

#stateMachine = {
        //InteractionComponentinitialization: async (args)=>(this.#initialize(args)),
        defaultState: "Default",
        initialAction: null,
        rules: {
            Default: {
                definition: {id: 0, priority: -1},
                actions: {
                    render: {interState: "Rendering", target: "Rendered", action: async (args)=>{
                        const items = await this.#interactionComponent.data('items')
                        const idField = await this.#interactionComponent.data('idField')
                        const className = await this.#interactionComponent.data('className')
                        const contractFulfillment = await this.#interactionComponent.data('contractFulfillment')
                    
                        for (let entity of items) {
                            const id = entity[idField]
                            const idText = `${this.id}-${id}`
                            const scopedFulfillment = this.#scopeContractFulfillment(contractFulfillment, id);

                            const collectionElement = await this.#interactionComponent.registerUIcomponent({
                                version: 'default', 
                                id: id, 
                                definition: {
                                    parent: 'innerShell', className: className,   
                                    style: [],    
                                    contractFulfillment: scopedFulfillment,    
                                },  
                                
                            })
                            if (this.#onItemCreated) await this.#onItemCreated(collectionElement)
                            this.#collectionItems.push(collectionElement)
                        }
                        //await this.#intent2Owner({type: intent.intent, intent: {id: intent.id, args: intent.args}})
                    }},                    
                    intent2owner: {interState: "Sending", target: "Default", action: async (intent)=>{
                        console.log("COLLECTION intent:", intent)
                        //await this.#intent2Owner({type: intent.intent, intent: {id: intent.id, args: intent.args}})
                    }},
                    intent2item: {interState: "Sending", target: "Default", action: async (intent)=>{
                        console.log("COLLECTION intent:", intent)
                        //await this.#sendIntent({type: intent.intent, intent: {id: intent.id, args: intent.args}})
                    }},                    
                },
            },  
            Rendering: {
                definition: {id: 0, priority: -1},
                actions: {},
            }, 
            Rendered: {
                definition: {id: 0, priority: -1},
                actions: {},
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
                    style: {display: "inline-block", width: "fit-content", height: "fit-content"}
                    },
                    {
                    when: {breakpoint: "laptop"},
                    style: {display: "inline-block", width: "fit-content", height: "fit-content"}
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



