import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class EntryInteractionComponent2 extends InteractionComponent {
    static declaration = {
        identity: {
            id: "EntryInteractionComponent2",
            name: "Entry Interaction Component 2",
            type: "InteractionComponent"
        },

        semantics: {
            "purpose": "Present the application entry screen.",
            "description": "Displays an entry title and embedded layout example in a responsive shell."
        },
        relations: {represents: ["kuinu.webPage:website"]},

        layer: {
            dataContract: {
                input: {
            value: {
                version: {dataType: 'string', defaultValue: 'default'}
            },
            binding: {},
            callback: {}
        }
            },

            intentContract: {
            inbound: {},
            outbound: {}
        },

            intentMapping: ({
                inbound: {}
            }),

            stateMachine: ({
                defaultState: "Default",
                initialAction: "instantiate",
                rules: {
                    Default: {
                        definition: {id: 0, priority: -1},
                        actions: {
                            instantiate: {interState: null, target: "Instantiated", action: "Default_instantiate"}
                        }
                    },
                    Instantiated: {definition: {id: 1, priority: -1}, actions: {}}
                }
            })
        }
    }


    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Initial Registration & Semantics
    // -------------------------------------------------------------------------------------------------------------------------------------

    #interactionComponent = this.defineInteractionComponent({
        layer: EntryInteractionComponent2.declaration.identity.id,
        actions: {
            Default_instantiate: async () => await this.#initialize()
        },
        UIdefinition: ()=>{return this.#UIdefinition}
    });




    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Internal Functions
    // -------------------------------------------------------------------------------------------------------------------------------------

    #initialize() {
        // would be needed if more complicated state transactions 
    }

    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Layout & UI Definition
    // -------------------------------------------------------------------------------------------------------------------------------------

    #UIdefinition = {
        default: {
            innerShell: {
                parent: this, className: 'BasicInteractionComponent',          
                style: [
                    {
                    when: {breakpoint: "screen"},  
                    style: {display: "grid", gridTemplateAreas: `'top1 top2 top3' 'mid1 mid2 mid3' 'bot1 bot2 bot3'`, width: "100%", height: "100%", backgroundColor: "#e5e4e4"}
                    },
                    {
                    when: {breakpoint: "laptop"},
                    style: {display: "grid", gridTemplateAreas: `'top1 top2 top3' 'mid1 mid2 mid3' 'bot1 bot2 bot3'`, width: "100%", height: "100%", backgroundColor: "#e5e4e4"}
                    },
                    {
                    when: {breakpoint: "mobile"},
                    style: {display: "grid", gridTemplateAreas: `'top1 top2 top3' 'mid1 mid2 mid3' 'bot1 bot2 bot3'`, width: "100%", height: "100%", backgroundColor: "#e5e4e4"}
                    } 
                ],
            },              
            title: {
                parent: 'innerShell', className: 'TextElement', 
                contractFulfillment: {
                    binding: {
                        value: ()=>{return "Entry Component"}
                    }
                },
                style: [
                    {
                    when: {breakpoint: "screen"},  
                    style: {display: "inline", marginLeft: "0px", marginTop: "0px", gridArea: "top1", color: "#000000", fontSize: "31px", width: "auto",  placeSelf: "center left"}
                    },                 
                    {
                    when: {breakpoint: "laptop"},
                    style: {display: "inline", marginLeft: "25px", marginTop: "0px", gridArea: "top1", color: "#000000", fontSize: "31px", width: "auto",  placeSelf: "center left"}
                    },
                    {
                    when: {breakpoint: "mobile"},
                    style: {display: "inline", marginLeft: "0px", marginTop: "25px", gridArea: "top1", color: "#000000", fontSize: "41px", width: "auto",  placeSelf: "center center"}
                    }
                ],
            },      
            layout: {
                parent: 'innerShell', className: 'LayoutComponent', 
                contractFulfillment: {
                    value: {embedded: false}
                },
                style: [
                    {
                    when: {breakpoint: "screen"},  
                    style: {display: "inline", marginLeft: "0px", marginTop: "0px", gridArea: "mid2", color: "#000000", fontSize: "41px", width: "auto",  placeSelf: "center left"}
                    },                 
                    {
                    when: {breakpoint: "laptop"},
                    style: {display: "inline", marginLeft: "25px", marginTop: "0px", gridArea: "mid2", color: "#000000", fontSize: "41px", width: "auto",  placeSelf: "center left"}
                    },
                    {
                    when: {breakpoint: "mobile"},
                    style: {display: "inline", marginLeft: "0px", marginTop: "25px", gridArea: "mid2", color: "#000000", fontSize: "41px", width: "auto",  placeSelf: "center center"}
                    }
                ],
            },                
        } 
    }
}
