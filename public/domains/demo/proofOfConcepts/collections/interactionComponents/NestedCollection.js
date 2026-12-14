import { InteractionComponent } from "kuinu/InteractionComponent.js"


export class NestedCollection extends InteractionComponent {
    static declaration = {
        identity: {
            id: "NestedCollection",
            name: "Nested Collection",
            type: "InteractionComponent"
        },

        semantics: {
            "purpose": "Provide a minimal interaction component for collection experiments",
            "description": "Declares an empty contract and UI with a minimal activation rule; no collection behavior is implemented here."
        },
        relations: {represents: ["kuinu.webPage.frameworkDocumentation:collection"]},

        layer: {
            dataContract: {
                input: {value: {}, binding: {}, callback: {}}
            },

            intentContract: {inbound: {}, outbound: {}},

            intentMapping: ({
                inbound: {}
            }),

            dataModel: {},

            stateMachine: {
                defaultState: "Default", initialAction: "activate",
                rules: {
                    Default: {definition: {id: 0, priority: -1},
                        actions: {
                            activate: {interState: "Activating", target: "Activated", action: "Default_activate"},
                        },
                    },
                    Activating: {definition: {id: 1, priority: -1}, actions: {}},
                    Activated: {definition: {id: 2, priority: -1}, actions: {}}
                }
            }
        }
    }


    #interactionComponent = this.defineInteractionComponent({
        layer: NestedCollection.declaration.identity.id,
        outerShellStyle: ()=>{return ["screen","laptop","mobile"].map(breakpoint => ({
            when: {breakpoint},
            style: {display: "block", width: "100%", boxSizing: "border-box", padding: breakpoint === "mobile" ? "18px 12px" : "28px 24px"}
        }))},
        UIdefinition: ()=>{return {default: {
            page: {
                parent: this,
                className: "FabElement",
                parameters: {tag: "div", innerHTML: '<h1 class="kuinu-page-title">Nested Collections</h1><span class="kuinu-title-accent" aria-hidden="true"></span><p class="kuinu-page-subtitle">Collection-managed nested component ownership</p>'},
                style: [{when: {}, style: {display: "block", maxWidth: "980px", margin: "0 auto", fontFamily: "var(--kuinu-page-font)", color: "#252923"}}]
            },
            nestedComponent: {
                parent: "page",
                className: "NestedComponent",
                domain: "kuinu.demo.proofOfConcepts.collections",
                contractFulfillment: {
                    layerContracts: {
                        NestedComponent: {
                            value: {heightNested: 101, width: 102},
                            binding: {labelNested: async () => "NestedCollection / Nested label", value: async () => "NestedCollection / Nested value"},
                            callback: {callbackNested: async () => "NestedCollection / Nested callback", calculate: async () => "NestedCollection / Nested calculate"}
                        }
                    }
                },
                style: [{when: {}, style: {display: "block", marginTop: "16px", padding: "16px", border: "1px solid #D5D9D1", borderRadius: "12px", background: "#F3F4EF"}}]
            },
            derivedComponent: {
                parent: "page",
                className: "DerivedComponent",
                domain: "kuinu.demo.proofOfConcepts.collections",
                contractFulfillment: {
                    layerContracts: {
                        NestedComponent: {
                            value: {heightNested: 201, width: 202},
                            binding: {labelNested: async () => "NestedCollection / Derived nested label", value: async () => "NestedCollection / Derived nested value"},
                            callback: {callbackNested: async () => "NestedCollection / Derived nested callback", calculate: async () => "NestedCollection / Derived nested calculate"}
                        },
                        DerivedComponent: {
                            value: {heightDerived: 211, width: 212},
                            binding: {labelDerived: async () => "NestedCollection / Derived label", value: async () => "NestedCollection / Derived value"},
                            callback: {callbackDerived: async () => "NestedCollection / Derived callback", calculate: async () => "NestedCollection / Derived calculate"}
                        }
                    }
                },
                style: [{when: {}, style: {display: "block", marginTop: "12px", padding: "16px", border: "1px solid #D5D9D1", borderRadius: "12px", background: "#FFFFFF"}}]
            }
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
