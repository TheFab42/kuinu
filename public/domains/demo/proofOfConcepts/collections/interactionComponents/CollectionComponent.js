import { InteractionComponent } from "kuinu/InteractionComponent.js"


export class CollectionComponent extends InteractionComponent {

    static declaration = {
        layer: 'CollectionComponent',
        semantics: {
            "purpose": "Provide a minimal component for collection experiments",
            "description": "Declares empty input and intent contracts and an empty UI; not a collection implementation.",
            "concepts": [
                "kuinu.webPage.frameworkDocumentation:collection"
            ]
        },
        dataContract: {
            input: {value: {}, binding: {}, callback: {}}
        },
        intentContract: {inbound: {}, outbound: {}}
    }


    #interactionComponent = this.defineInteractionComponent({
        layer: CollectionComponent.declaration.layer,
        intentMapping: () => ({inbound: {}}),
        outerShellStyle: ()=>{return []},
        stateMachine: () => {return {
            defaultState: "Default", initialAction: "activate",
            rules: { 
                Default: {definition: {id: 0, priority: -1},
                    actions: {
                        activate: {interState: "Activating", target: "Activated", action: async ()=>{}},                     
                    },
                },   
            }     
        }},
        dataModel: ()=>{return {}},
        UIdefinition: ()=>{return {default: {}}},

        

    });     


    #outerShellStyle = []


    #UIdefinition = { // no subcomponents
        default: {}
    }

    #dataModel = {
    }   
}

// 
