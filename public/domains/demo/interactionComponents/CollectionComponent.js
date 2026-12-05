import { InteractionComponent } from "../../../kuinuCore/InteractionComponent.js"


export class CollectionComponent extends InteractionComponent {

    #interactionComponent = this.defineInteractionComponent({
        registration: () => {return {
            layer: 'CollectionComponent', 
            instantiationPolicy: {scope: 'global', deny: []}
        }},
        semantics: () => {return {
            purpose: ' ',
            userGoal: ' ',
            guidance: ' '
        }},
        outerShellStyle: ()=>{return []},
        inputContract: ()=>{return {value: {}, binding: {}, callback: {}}},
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
        intentContract: () => {return {inbound: {}, outbound: {}}},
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
