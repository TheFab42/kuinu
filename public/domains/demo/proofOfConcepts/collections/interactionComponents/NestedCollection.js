import { InteractionComponent } from "kuinu/InteractionComponent.js"


export class NestedCollection extends InteractionComponent {

    static declaration = {
        layer: 'NestedCollection',
        semantics: {
            "purpose": "Provide a minimal interaction component for collection experiments",
            "description": "Declares an empty contract and UI with a minimal activation rule; no collection behavior is implemented here.",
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
        layer: NestedCollection.declaration.layer,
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
