import { InteractionComponent } from "kuinu/InteractionComponent.js"


export class CollectionComponent extends InteractionComponent {
    static declaration = {
        identity: {
            id: "CollectionComponent",
            name: "Collection Component",
            type: "InteractionComponent"
        },

        semantics: {
            "purpose": "Provide a minimal component for collection experiments",
            "description": "Declares empty input and intent contracts and an empty UI; not a collection implementation.",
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
        layer: CollectionComponent.declaration.identity.id,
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
