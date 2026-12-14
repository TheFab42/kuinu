import { InteractionComponent } from "kuinu/InteractionComponent.js"


export class LayoutComponent extends InteractionComponent {
    static declaration = {
        identity: {
            id: "LayoutComponent",
            name: "Layout Component",
            type: "InteractionComponent"
        },

        semantics: {
            "purpose": "Demonstrate responsive composition and layer-specific fulfillment",
            "description": "Arranges base and derived components across breakpoints and supplies separate contracts for their inheritance layers."
        },
        relations: {represents: ["kuinu.demo.proofOfConcepts.layouts:responsiveLayout","kuinu.demo.proofOfConcepts.collections:layerContracts"],},

        layer: {
            dataContract: {
                input: {value: {embedded: {dataType: "boolean", defaultValue: false}}, binding: {}, callback: {}}
            },

            intentContract: {inbound: {}, outbound: {}},

            intentMapping: ({
                inbound: {}
            }),

            dataModel: {
                embedded: {dataType: "boolean", defaultValue: false, resolve: [{method: "value", source: "embedded"}]}
            },

            stateMachine: {
                defaultState: "Default", initialAction: "activate",
                rules: {
                    Default: {definition: {id: 0, priority: -1},
                        actions: {
                            activate: {interState: "Activating", target: "Activated", action: "Default_activate"},
                        },
                    },
                    Activating: {definition: {id: 1, priority: -1}, actions: {}},
                    Activated: {definition: {id: 2, priority: -1}, actions: {}},
                }
            }
        }
    }


    #interactionComponent = this.defineInteractionComponent({
        layer: LayoutComponent.declaration.identity.id,

        UIdefinition: ()=>{return {default: {
            title: {
                parent: this, className: 'TextElement', 
                contractFulfillment: {
                    binding: {
                        value: ()=>{return "Layout"}
                    }
                },
                style: [
                    {
                    when: {breakpoint: "screen"},  
                    style: {display: async () => await this.#interactionComponent.data("embedded") ? "none" : "inline", marginLeft: "0px", marginTop: "0px", gridArea: "top1", color: "#000000", fontSize: "41px", width: "auto",  placeSelf: "center left"}
                    },                 
                    {
                    when: {breakpoint: "laptop"},
                    style: {display: async () => await this.#interactionComponent.data("embedded") ? "none" : "inline", marginLeft: "25px", marginTop: "0px", gridArea: "top1", color: "#000000", fontSize: "41px", width: "auto",  placeSelf: "center left"}
                    },
                    {
                    when: {breakpoint: "mobile"},
                    style: {display: async () => await this.#interactionComponent.data("embedded") ? "none" : "inline", marginLeft: "0px", marginTop: "25px", gridArea: "top1", color: "#000000", fontSize: "41px", width: "auto",  placeSelf: "center center"}
                    }
                ],
            },   
            nestedComponent: {
                parent: this, className: 'NestedComponent', domain: 'kuinu.demo.proofOfConcepts.collections', 
                contractFulfillment: {
                    layerContracts: {
                        NestedComponent: {
                            value: {heightNested: 101, width: 102},
                            binding: {labelNested: async () => "NestedComponent / Nested label", value: async () => "NestedComponent / Nested value"},
                            callback: {callbackNested: async () => "NestedComponent / Nested callback", calculate: async () => "NestedComponent / Nested calculate"}
                        }
                    }
                },
                style: [
                    {
                    when: {breakpoint: "screen"},  
                    style: {display: "inline", marginLeft: "0px", marginTop: "0px", gridArea: "mid1", color: "#000000", fontSize: "41px", width: "auto", minWidth: "0", maxWidth: "100%", boxSizing: "border-box", overflowWrap: "anywhere", placeSelf: "center left"}
                    },                 
                    {
                    when: {breakpoint: "laptop"},
                    style: {display: "inline", marginLeft: "25px", marginTop: "0px", gridArea: "mid1", color: "#000000", fontSize: "41px", width: "auto", minWidth: "0", maxWidth: "100%", boxSizing: "border-box", overflowWrap: "anywhere", placeSelf: "center left"}
                    },
                    {
                    when: {breakpoint: "mobile"},
                    style: {display: "inline", marginLeft: "0px", marginTop: "25px", gridArea: "mid1", color: "#000000", fontSize: "41px", width: "auto", minWidth: "0", maxWidth: "100%", boxSizing: "border-box", overflowWrap: "anywhere", placeSelf: "center center"}
                    }
                ],
            },         
            derivedComponent: {
                parent: this, className: 'DerivedComponent', domain: 'kuinu.demo.proofOfConcepts.collections', 
                contractFulfillment: {
                    layerContracts: {
                        NestedComponent: {
                            value: {heightNested: 201, width: 202},
                            binding: {labelNested: async () => "DerivedComponent / Nested label", value: async () => "DerivedComponent / Nested value"},
                            callback: {callbackNested: async () => "DerivedComponent / Nested callback", calculate: async () => "DerivedComponent / Nested calculate"}
                        },
                        DerivedComponent: {
                            value: {heightDerived: 211, width: 212},
                            binding: {labelDerived: async () => "DerivedComponent / Derived label", value: async () => "DerivedComponent / Derived value"},
                            callback: {callbackDerived: async () => "DerivedComponent / Derived callback", calculate: async () => "DerivedComponent / Derived calculate"}
                        }
                    }
                },
                style: [
                    {
                    when: {breakpoint: "screen"},  
                    style: {display: "inline", marginLeft: "0px", marginTop: "0px", gridArea: "mid2", color: "#000000", fontSize: "41px", width: "auto", minWidth: "0", maxWidth: "100%", boxSizing: "border-box", overflowWrap: "anywhere", placeSelf: "center left"}
                    },                 
                    {
                    when: {breakpoint: "laptop"},
                    style: {display: "inline", marginLeft: "25px", marginTop: "0px", gridArea: "mid2", color: "#000000", fontSize: "41px", width: "auto", minWidth: "0", maxWidth: "100%", boxSizing: "border-box", overflowWrap: "anywhere", placeSelf: "center left"}
                    },
                    {
                    when: {breakpoint: "mobile"},
                    style: {display: "inline", marginLeft: "0px", marginTop: "25px", gridArea: "mid2", color: "#000000", fontSize: "41px", width: "auto", minWidth: "0", maxWidth: "100%", boxSizing: "border-box", overflowWrap: "anywhere", placeSelf: "center center"}
                    }
                ],
            },        
            DoubleDerivedComponent: {
                parent: this, className: 'DoubleDerivedComponent', domain: 'kuinu.demo.proofOfConcepts.collections', 
                contractFulfillment: {
                    layerContracts: {
                        NestedComponent: {
                            value: {heightNested: 301, width: 302},
                            binding: {labelNested: async () => "DoubleDerivedComponent / Nested label", value: async () => "DoubleDerivedComponent / Nested value"},
                            callback: {callbackNested: async () => "DoubleDerivedComponent / Nested callback", calculate: async () => "DoubleDerivedComponent / Nested calculate"}
                        },
                        DerivedComponent: {
                            value: {heightDerived: 311, width: 312},
                            binding: {labelDerived: async () => "DoubleDerivedComponent / Derived label", value: async () => "DoubleDerivedComponent / Derived value"},
                            callback: {callbackDerived: async () => "DoubleDerivedComponent / Derived callback", calculate: async () => "DoubleDerivedComponent / Derived calculate"}
                        },
                        DoubleDerivedComponent: {
                            value: {heightDoubleDerived: 321, width: 322},
                            binding: {labelDoubleDerived: async () => "DoubleDerivedComponent / DoubleDerived label", value: async () => "DoubleDerivedComponent / DoubleDerived value"},
                            callback: {callbackDoubleDerived: async () => "DoubleDerivedComponent / DoubleDerived callback", calculate: async () => "DoubleDerivedComponent / DoubleDerived calculate"}
                        }
                    }
                },
                style: [
                    {
                    when: {breakpoint: "screen"},  
                    style: {display: "inline", marginLeft: "0px", marginTop: "0px", gridArea: "mid3", color: "#000000", fontSize: "41px", width: "auto", minWidth: "0", maxWidth: "100%", boxSizing: "border-box", overflowWrap: "anywhere", placeSelf: "center left"}
                    },                 
                    {
                    when: {breakpoint: "laptop"},
                    style: {display: "inline", marginLeft: "25px", marginTop: "0px", gridArea: "mid3", color: "#000000", fontSize: "41px", width: "auto", minWidth: "0", maxWidth: "100%", boxSizing: "border-box", overflowWrap: "anywhere", placeSelf: "center left"}
                    },
                    {
                    when: {breakpoint: "mobile"},
                    style: {display: "inline", marginLeft: "0px", marginTop: "25px", gridArea: "mid3", color: "#000000", fontSize: "41px", width: "auto", minWidth: "0", maxWidth: "100%", boxSizing: "border-box", overflowWrap: "anywhere", placeSelf: "center center"}
                    }
                ],
            },                      
        }}},

        actions: {
            Default_activate: async ()=>{}
        }
    });


    #outerShellStyle = []


    #UIdefinition = { // no subcomponents
        default: {}
    }
}

// 
