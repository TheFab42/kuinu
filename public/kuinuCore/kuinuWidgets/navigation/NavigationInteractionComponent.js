
import { InteractionComponent } from "../../InteractionComponent.js"


/**
 * @kuinuComponent
 * @name NavigationInteractionComponent
 * @file public/kuinuCore/kuinuWidgets/navigation/NavigationInteractionComponent.js
 *
 * @purpose
 * Compose application navigation destinations and forward user selection to the owner.
 *
 * @responsibilities
 * - Resolve navigation items, home picture, height and marker colors
 * - Compose home button and collection of NavItems
 * - Subscribe to itemClick and selection intents
 * - Activate selected item and inactivate others
 * - Forward home and item click events to owner
 *
 * @interfaces
 * - Owner: navigation data and outbound event
 * - Collection: child reconciliation and collectionItems output
 * - NavItem: itemClick, activate and inactivate
 * - PicElement: home picture
 * - BasicInteractionComponent: layout shells
 * - InteractionComponent: layer and subscription APIs
 *
 * @architecturalContext
 * Owns navigation interaction rather than destination routing. Owner decides workflow changes. Some declared options are not wired, and color contract arrays differ from string-valued internal models; responsive behavior needs integration verification.
 *
 * @internalStructure
 * - Static contracts and semantics
 * - Data model
 * - Default-state itemClick action
 * - Class subscription initialization
 * - Home button and responsive layout
 * - Collection fulfillment
 */
export class NavigationInteractionComponent extends InteractionComponent {

    static declaration = {
        ownership: {children: ["kuinu.Collection"]},
        layer: 'NavigationInteractionComponent',
        semantics: {
            "purpose": "Present navigation destinations",
            "description": "Composes home and navigation items, manages selection markers and forwards selection to the owner.",
            "concepts": [
                "kuinu.webPage.frameworkDocumentation:widget",
                "kuinu.webPage:navigation"
            ],
            "guidance": "The owner decides destination routing."
        },
        dataContract: {
            input: {
                value: {
                    hasBar: {dataType: 'boolean', defaultValue: true},
                    barWidth: {dataType: 'number', defaultValue: 3},
                    barColor: {dataType: 'string', defaultValue: "#F50000"},
                    height: {dataType: 'number', defaultValue: 50},  
                    hasHomeButton: {dataType: 'boolean', defaultValue: true},      
                },
                binding: {
                    homePicURL: {dataType: 'string', defaultValue: null},
                    items: {dataType: 'array', format: 'object', defaultValue: []},
                    active: {dataType: 'array', format: {breakpoint: 'string', color: 'string'}, defaultValue: [{breakpoint: 'screen', color: "#FFFFFF"}]},
                    inactive: {dataType: 'array', format: {breakpoint: 'string', color: 'string'}, defaultValue: [{breakpoint: 'screen', color: "#FFFFFF"}]},
                    activeHover: {dataType: 'array', format: {breakpoint: 'string', color: 'string'}, defaultValue: [{breakpoint: 'screen', color: "#FFFFFF"}]},
                    inactiveHover: {dataType: 'array', format: {breakpoint: 'string', color: 'string'}, defaultValue: [{breakpoint: 'screen', color: "#FFFFFF"}]},
                },
                callback: {}        
            }
        },
        intentContract: {
            inbound: {
                itemClick: {
    
                },            
            },
            outbound: {
                event: {action: 'string', element: 'entity'},
                activate: {},
                inactivate: {},
                pending: {},
                cancelPending: {}
            }
        }
    }


    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Initial Registration & Semantics
    // -------------------------------------------------------------------------------------------------------------------------------------


    #interactionComponent = this.defineInteractionComponent({
        layer: NavigationInteractionComponent.declaration.layer,
        intentMapping: () => ({inbound: {
            itemClick: [{action: "itemClick"}]
        }}),
        stateMachine: () => {return this.#stateMachine},
        dataModel: () => {return this.#dataModel},
        UIdefinition: ()=>{return this.#UIdefinition},
        onInitialize: async () => await this.#initialize(),
    }); 




    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Data Contract & Internal Data Model
    // -------------------------------------------------------------------------------------------------------------------------------------

    

    #dataModel = {
        pictureURL: {dataType: 'string',defaultValue: "no value passed",
            resolve: [
              {method: 'binding', source: 'homePicURL'}
            ],
        },
        heightInteger: {dataType: 'number', defaultValue: 65,
            resolve: [
              {method: 'value', source: 'height'}
            ],            
        },     
        height: {
            dataType: 'string', defaultValue: "65px",
            resolve: [
                {method: 'derive', source: 'heightInteger', modifier: (input)=>{
                    // access whatever needed via this.#interactionComponent.data, or
                    // this.#interactionComponent.outputContract(interactionComponent)
                    return input.toString() + "px"
                }}
            ],
        },    
        activeColor: {
            dataType: 'string', defaultValue: "",
            resolve: [
                {method: 'binding', source: 'active'}
            ],
        },           
        inactiveColor: {
            dataType: 'string', defaultValue: "",
            resolve: [
                {method: 'binding', source: 'inactive'}
            ],
        },
        navItems: {dataType: 'array', default: [],
            resolve: [
              {method: 'binding', source: 'items'}
            ],            
        }
    }     
    
    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Intent Contract
    // -------------------------------------------------------------------------------------------------------------------------------------
    

    // -------------------------------------------------------------------------------------------------------------------------------------
    //         State Machine
    // -------------------------------------------------------------------------------------------------------------------------------------


    #stateMachine = {
        defaultState: "Default",
        initialAction: null,
        rules: {
            Default: {
                definition: {id: 0, priority: -1},
                actions: {
                    itemClick: {interState: "Default", target: "Default", action: async (args)=>{
                        return await this.#navigate(args)

                    }},          
                },
            },  
        }         
    }    

    #navigationPending = false
    #activeItem = null

    async #navigate(args) {
        if (this.#navigationPending) return {outcome: "ignored", context: {reason: "navigationPending"}}
        this.#navigationPending = true
        const item = args.interactionComponent
        const pending = item && item !== this.#activeItem
        const send = (recipient, intentType) => this.#interactionComponent.sendIntent({
            recipient, intentType, intent: {}, async: true
        })
        let committed = false
        try {
            if (pending) {
                const response = await send(item, "pending")
                if (response.outcome !== "executed") return response
                await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
            }
            const response = await this.#interactionComponent.intent2Owner({
                type: "event", intent: {action: "click", element: args.element ?? "navItem", id: args.id}, async: true
            })
            if (response?.outcome !== "executed" || response.result?.outcome === "failed" ||
                response.result?.outcome === "ignored") return response
            if (item) await send(item, "activate")
            if (this.#activeItem && this.#activeItem !== item) await send(this.#activeItem, "inactivate")
            this.#activeItem = item ?? null
            committed = true
            return response
        } finally {
            try {
                if (pending && !committed) await send(item, "cancelPending")
            } finally {
                this.#navigationPending = false
            }
        }
    }

    async #initialize() {
        await this.#interactionComponent.subscribe({
            sender: {className: "NavigationInteractionComponent", domain: "kuinu.widgets.navigation"},
            recipient: {className: "NavItem", domain: "kuinu.widgets.navigation"},
            intents: ["activate", "inactivate", "pending", "cancelPending"]
        })
        await this.#interactionComponent.subscribe({
            sender: {className: "NavItem", domain: "kuinu.widgets.navigation"},
            recipient: {className: "NavigationInteractionComponent", domain: "kuinu.widgets.navigation"},
            intents: ["itemClick"]
        })
    }  

    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Internal Functions
    // -------------------------------------------------------------------------------------------------------------------------------------



    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Layout & UI Definition
    // -------------------------------------------------------------------------------------------------------------------------------------


    #UIdefinition = {
        default: {
            innerShell: {
                parent: this, className: 'BasicInteractionComponent',
                style: [
                    {
                        when: {breakpoint: "screen", isHovered: false},  
                        style: { display: "inline-block", clear: "none", float: "left", width: "100%", height: 'fit-content', marginLeft: "10px", marginTop: "10px"}},
                    {
                        when: {breakpoint: "laptop"},
                        style: {display: "inline-block", clear: "none", float: "left", marginLeft: "20px", marginRight: "20px", width: async ()=>{return await this.#interactionComponent.data('height')}, height: async ()=>{return await this.#interactionComponent.data('height')}}},
                    {
                        when: {breakpoint: "mobile"},
                        style: {display: "inline-block", gridArea: "row1", placeSelf: "center center", marginTop: "25px", width: "100px", height: "100px", backgroundColor: "transparent", backgroundSize: "100% 100%"},
                    }
                ],                 
            },
            homeButton: {
                parent: 'innerShell', className: 'PicElement', 
                contractFulfillment: {
                    binding: {
                        value: async ()=>
                            {
                                return await this.#interactionComponent.data('pictureURL')
                            }
                    }
                },    
                events: [
                    {
                        event: 'click', 
                        function: ()=>
                            {
                                return this.#navigate({element: 'homeButton'})
                            }
                    }
                ],            
                style: [
                    {
                        when: {breakpoint: "screen", isHovered: false},  
                        style: {cursor: "pointer", userSelect: "none", display: "inline-block", clear: "none", float: "left", marginRight: "15px", width: async ()=>{return await this.#interactionComponent.data('height')}, height: async ()=>{return await this.#interactionComponent.data('height')}}},
                    {
                        when: {breakpoint: "laptop"},
                        style: {cursor: "pointer", userSelect: "none", display: "inline-block", clear: "none", float: "left", marginLeft: "20px", marginRight: "20px", width: async ()=>{return await this.#interactionComponent.data('height')}, height: async ()=>{return await this.#interactionComponent.data('height')}}},
                    {
                        when: {breakpoint: "mobile"},
                        style: {cursor: "pointer", userSelect: "none", display: "inline", gridArea: "row1", placeSelf: "center center", marginTop: "25px", width: "100px", height: "100px", backgroundColor: "transparent", backgroundSize: "100% 100%"},
                    }
                ],                
            },   
            navElements: {
                parent: 'innerShell', className: 'BasicInteractionComponent',          
                style: [
                    {
                    when: {breakpoint: "screen"},  
                    style: {display: "inline", width: "100%", height: async ()=>{return await this.#interactionComponent.data('height')}}
                    },
                    {
                    when: {breakpoint: "laptop"},
                    style: {display: "inline", width: "100%"}
                    },
                    {
                    when: {breakpoint: "mobile"},
                    style: {display: "grid", gridTemplateAreas: `'top0 top1 top2 top3' 'row1 row1 row1 row1' 'row2 row2 row2 row2' 'middle0 middle1 middle2 middle3' 'middleB0 middleB1 middleB2 middleB3' 'bottom0 bottom1 bottom2 bottom3'`, width: "100%", height: "100%"}
                    } 
                ],
            },            
            navItemCollection: {
                parent: 'innerShell', className: 'Collection',
                contractFulfillment: {
                    value: {
                        className: 'NavItem',
                        compositionMember: '',
                        idField: 'id',         
                    },
                    binding: {
                        items: () => this.#interactionComponent.data('navItems'),
                        contractFulfillment: async () => {
                            return {
                                value: {
                                    hasMarker: true,
                                    markerSize: 28,
                                    itemHeight: await this.#interactionComponent.data('height')
                                },

                                binding: {
                                    label: async (id, args) => {
                                        const items = await this.#interactionComponent.data('navItems');
                                        return items.find(item => item.id === id)?.label;
                                    },
                                    markerColorActive: async () => {
                                        
                                        const myStyle = await this.#interactionComponent.data('activeColor')
                                        return this.#interactionComponent.data('activeColor')
                                    },
                                    markerColorInactive: () => this.#interactionComponent.data('inactiveColor'),
                                },
                                callback: {}
                            }
                        },   
                    },
                    callback: {
                                             
                    }
                },                
                style: [
                    {
                    when: {breakpoint: "screen"},  
                    style: {display: "inline", placeSelf: "center center", marginTop: "25px", width: "35px", height: async ()=>{return await this.#interactionComponent.data('height')}, backgroundColor: "transparent", backgroundSize: "100% 100%"},
                    },
                    {
                    when: {breakpoint: "laptop"},
                    style: {display: "block", placeSelf: "left center", marginTop: "25px", width: "100%", height: async ()=>{return await this.#interactionComponent.data('height')}, backgroundColor: "transparent", backgroundSize: "100% 100%"},
                    },
                    {
                    when: {breakpoint: "mobile"},
                    style: {display: "inline", gridArea: "row1", placeSelf: "center center", marginTop: "25px", width: "100px", height: "100px", backgroundColor: "transparent", backgroundSize: "100% 100%"},
                    }
                ],                
            },                  
        } 
    }
    

}







