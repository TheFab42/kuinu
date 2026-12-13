import { InteractionComponent } from "../../InteractionComponent.js"


/**
 * @kuinuComponent
 * @name NavItem
 * @file public/kuinuCore/kuinuWidgets/navigation/NavItem.js
 *
 * @purpose
 * Represents a selectable navigation destination with a label and active marker.
 *
 * @responsibilities
 * - Resolve label, height and marker colors
 * - Handle activate and inactivate intents
 * - Refresh marker after selection changes
 * - Send itemClick to navigation ancestor
 *
 * @interfaces
 * - NavigationInteractionComponent: inbound activate/inactivate and outbound itemClick
 * - Collection: item-scoped input fulfillment
 * - TextElement: label
 * - BasicInteractionComponent: shell and marker
 * - InteractionComponent: behavior
 *
 * @architecturalContext
 * Owns local selection representation, not navigation routing. Hover refresh is commented out; marker size and visibility are not fully wired, and mobile styles are absent.
 *
 * @internalStructure
 * - Static contracts
 * - Active and hover flags
 * - Selection state machine
 * - Shell, label and marker definitions
 * - Data model and intent mapping
 */
export class NavItem extends InteractionComponent {

    static declaration = {
        layer: 'NavItem',
        semantics: {
            "purpose": "Represent a selectable navigation destination",
            "description": "Displays a label and active marker and reports selection to the navigation ancestor.",
            "concepts": [
                "kuinu.webPage.frameworkDocumentation:widget",
                "kuinu.webPage:navigation"
            ]
        },
        dataContract: {
            input: {
                value: {
                    hasMarker: {dataType: 'boolean', defaultValue: null},
                    markerSize: {dataType: 'number', defaultValue: null},
                    itemHeight: {dataType: 'string', defaultValue: null},
                },
                binding: {
                    label: {dataType: 'string', defaultValue: null},
                    markerColorActive: {dataType: 'string', defaultValue: null},
                    markerColorInactive: {dataType: 'string', defaultValue: null},                    
                },
                callback: {}
            }
        },
        intentContract: {
            inbound: {
                activate: {},
                inactivate: {},
                pending: {},
                cancelPending: {}
            }, 
            outbound: {
                itemClick: {}
            }
            
        }
    }


    #isHovered = false
    #isActive = false
    #isPending = false



    #stateMachine = {
        defaultState: "Inactive",
        initialAction: null,
        rules: {
            Inactive: {
                definition: {id: 0, priority: -1},
                actions: {
                    pending: {target: "Pending", action: async ()=>{
                        this.#isPending = true
                        await this.#interactionComponent.refreshInteractionComponent('navText')
                    }},
                    activate: {interState: "Activating", target: "Active", action: async ()=>{
                        this.#isActive = true
                        await this.#interactionComponent.refreshInteractionComponent('navBar')
                        
                    }},
                    inactivate: {interState: "Inactivating", target: "Inactive", action: async ()=>{
                        this.#isActive = false
                        await this.#interactionComponent.refreshInteractionComponent('navBar')
                    }},
                },
            },  
            Activating: {
                definition: {id: 0, priority: -1}, actions: {},
            },             
            Active: {
                definition: {id: 0, priority: -1},
                actions: {
                    pending: {target: "Pending", action: async ()=>{
                        this.#isPending = true
                        await this.#interactionComponent.refreshInteractionComponent('navText')
                    }},
                    inactivate: {interState: "Inactivating", target: "Inactive", action: async ()=>{
                        this.#isActive = false
                        await this.#interactionComponent.refreshInteractionComponent('navBar')
                    }},
                    activate: {interState: "Activating", target: "Active", action: async ()=>{
                        this.#isActive = true
                        await this.#interactionComponent.refreshInteractionComponent('navBar')
                        
                    }},
                },
            }, 
            Pending: {
                definition: {id: 2, priority: -1},
                actions: {
                    activate: {target: "Active", action: async ()=>{
                        this.#isPending = false
                        this.#isActive = true
                        await this.#interactionComponent.refreshInteractionComponent('navText')
                        await this.#interactionComponent.refreshInteractionComponent('navBar')
                    }},
                    cancelPending: {target: "Inactive", action: async ()=>{
                        this.#isPending = false
                        this.#isActive = false
                        await this.#interactionComponent.refreshInteractionComponent('navText')
                        await this.#interactionComponent.refreshInteractionComponent('navBar')
                    }}
                }
            },
            Inactivating: {
                definition: {id: 0, priority: -1}, actions: {},
            },               
        }         
    } 

    #UIdefinition = {
        default: {
            innerShell: {
                parent: this, className: 'BasicInteractionComponent',   
                parameters: {}, 
                style: [
                    {
                        when: {breakpoint: 'screen'},  
                        style: { cursor: "pointer", userSelect: "none", display: "grid", gridTemplateAreas: '"text" "navBar"', width: "fit-content", height: async ()=>{return await this.#interactionComponent.data('itemHeight')}, placeSelf: "center left", marginLeft: "10px", marginRight: "10px", clear: "none", float: "left"}
                    },
                    {
                        when: {breakpoint: 'laptop'},  
                        style: { cursor: "pointer", userSelect: "none", display: "grid", gridTemplateAreas: '"text" "navBar"', width: "fit-content", height: async ()=>{return await this.#interactionComponent.data('itemHeight')}, marginLeft: "10px", marginRight: "10px", clear: "none", float: "left"}
                    },
                ],    
                events: [
                    {event: 'mouseover', function: async ()=>{
                        this.#isHovered = true
                        //await this.#interactionComponent.refreshInteractionComponent('navBar')
                    }},
                    {event: 'mouseout', function: async ()=>{
                        this.#isHovered = false
                        //await this.#interactionComponent.refreshInteractionComponent('navBar')
                    }},
                    {event: 'click', function: async ()=>{
                        await this.#interactionComponent.sendIntent({
                            ancestor: {className: "NavigationInteractionComponent", domain: "kuinu.widgets.navigation"},
                            intentType: 'itemClick', intent: {miiiieh: 'wuh', id: this.id, interactionComponent: this}, async: false
                        })
                    }}
                ]              
            },
            navText: {
                parent: 'innerShell', className: 'TextElement',   
                style: [
                    {
                        when: {breakpoint: 'screen'},  
                        style: { cursor: "pointer", userSelect: "none", display: "inline-block", gridArea: "text", paddingRight: "20px", backgroundRepeat: "no-repeat", backgroundPosition: "right center", backgroundSize: "16px 16px", backgroundImage: ()=> this.#isPending ? `url("${new URL("../../resources/spinner.gif", import.meta.url).href}")` : "none", placeSelf: "center center", clear: "none", float: "left", marginLeft: "20px", marginRight: "20px", marginTop: "15px"}
                    },
                    {
                        when: {breakpoint: 'laptop'},  
                        style: { cursor: "pointer", userSelect: "none", display: "inline-block", gridArea: "text", paddingRight: "20px", backgroundRepeat: "no-repeat", backgroundPosition: "right center", backgroundSize: "16px 16px", backgroundImage: ()=> this.#isPending ? `url("${new URL("../../resources/spinner.gif", import.meta.url).href}")` : "none", placeSelf: "center center", clear: "none", float: "left", marginLeft: "20px", marginRight: "20px"}
                    },
                ],    
                contractFulfillment: {
                    binding: {
                        value: async ()=>
                            {
                                return await this.#interactionComponent.data('itemLabel')
                            }
                    }
                },    
            },     
            navBar: {
                parent: 'innerShell', className: 'BasicInteractionComponent',   
                parameters: {}, 
                style: [
                    {
                        when: ()=>{if (!this.#isActive) {return true}}, 
                        style: { display: "inline-block", gridArea: "navBar", clear: "none", float: "left", width: "100%", height: "3px", backgroundColor: async ()=>{return await this.#interactionComponent.data('markerColorInactive')}}
                    },
                    {
                        when: ()=>{if (this.#isActive) {return true}},  
                        style: { display: "inline-block", gridArea: "navBar", clear: "none", float: "left", width: "100%", height: "3px", backgroundColor: async ()=>{return await this.#interactionComponent.data('markerColorActive')}}
                    },
                ],       
            },                           
        }
    }


    #dataModel = {
        itemLabel: {
            dataType: 'string',
            defaultValue: "MIH",
            resolve: [
              {method: 'binding', source: 'label'}
            ],            
        },
        itemHeight: {
            dataType: 'string',
            defaultValue: "35px",
            resolve: [
              {method: 'value', source: 'itemHeight'}
            ],            
        },        
        hasMarker: {
            dataType: 'boolean',
            defaultValue: true,
            resolve: [{method: 'value', source: 'hasMarker'}],
        },
        markerColorActive: {
            dataType: 'string',
            defaultValue: "#175c81",
            resolve: [{method: 'binding', source: 'markerColorActive'}],
        },
        markerColorInactive: {
            dataType: 'string',
            defaultValue: "#8c7c1d",
            resolve: [{method: 'binding', source: 'markerColorInactive'}],
        }
    }




    #interactionComponent = this.defineInteractionComponent({
        layer: NavItem.declaration.layer,
        intentMapping: () => ({inbound: {
            activate: [{action: "activate"}],
            inactivate: [{action: "inactivate"}],
            pending: [{action: "pending"}],
            cancelPending: [{action: "cancelPending"}]
        }}),
        dataModel: ()=>{return this.#dataModel},
        UIdefinition: ()=>{return this.#UIdefinition},
        stateMachine: () => {return this.#stateMachine},
    }); 


    
}