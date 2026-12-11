import { InteractionComponent } from "../kuinuCore/InteractionComponent.js"


export class BasicInteractionComponent extends InteractionComponent {

    static declaration = {
        layer: 'BasicInteractionComponent',
        semantics: {purpose: ' ', userGoal: ' ', guidance: ' '},
        dataContract: {input: {value: {}, binding: {}, callback: {}}},
        intentContract: {inbound: {}, outbound: {}}
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: BasicInteractionComponent.declaration.layer,
        intentMapping: () => ({inbound: {}}),
        stateMachine: () => {return {
            defaultState: "Default", initialAction: "activate",
            rules: { 
                Default: {definition: {id: 0, priority: -1},
                    actions: {
                        activate: {interState: "Activating", target: "Activated", action: async ()=>{}},                     
                    },
                },
                Activating: {definition: {id: 1, priority: -1}, actions: {}},
                Activated: {definition: {id: 2, priority: -1}, actions: {}},   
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
