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
            "description": "Declares an empty contract and UI with a minimal activation rule; no collection behavior is implemented here.",
            "concepts": [
                "kuinu.webPage.frameworkDocumentation:collection"
            ]
        },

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
        outerShellStyle: ()=>{return []},
        UIdefinition: ()=>{return {default: {}}},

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
