import { InteractionComponent } from "../kuinuCore/InteractionComponent.js"




export class PicElement extends InteractionComponent {

    #interactionComponent = this.defineInteractionComponent({
        registration: () => {return {instantiationPolicy: {scope: 'global', deny: []}}},
        semantics: () => {return {
            purpose: ' ',
            userGoal: ' ',
            guidance: ' '
        }},
        outerShellStyle: ()=>{return {}},
        inputContract: ()=>{return {
            value: {},
            binding: {
                value: {dataType: 'function', defaultValue: null}
            },
            callback: {}
        }},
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
        dataModel: ()=>{return {
            picturePath: {
                dataType: 'string',
                defaultValue: "wuh",
                resolve: [
                {method: 'binding', source: 'value'}
                ],
            },
            pictureURL: {
                dataType: 'string',
                defaultValue: "wuh",
                resolve: [
                    {method: 'derive', source: 'picturePath', modifier: (input)=>{
                        return "url("+ input + ")"
                    }}
                ],
            },
        }},
        UIdefinition: ()=>{return {
                default: {
                [this.id + '-bgPic']: {
                    parent: this, className: 'BasicInteractionComponent',      
                        style: [
                            {
                            when: {breakpoint: "screen"},  
                            style: {display: "block", backgroundImage: async ()=>{
                                return await this.#interactionComponent.data('pictureURL')
                            }, backgroundColor: "transparent", backgroundPosition: "center center", width: "100%", height: "100%", backgroundRepeat: "no-repeat", backgroundSize: "100% 100%"},
                            },
                            {
                            when: {breakpoint: "laptop"},
                            style: {display: "block", backgroundImage: async ()=>{
                                return await this.#interactionComponent.data('pictureURL')
                            }, backgroundColor: "transparent", backgroundPosition: "center center", width: "100%", height: "100%", backgroundRepeat: "no-repeat", backgroundSize: "100% 100%"},
                            },
                            {
                            when: {breakpoint: "mobile"},
                            style: {display: "block", backgroundColor: "transparent", width: "100%", height: "100%", backgroundPosition: "center center", backgroundRepeat: "no-repeat", backgroundSize: "100% 100%"},
                            }
                        ]}
        }}},
        intentContract: () => {return {inbound: {}, outbound: {}}},
    });     


}

// 

export class TextElement extends InteractionComponent {

    #UIdefinition = {
        default: {
            [this.id + '-textSpan']: {
                parent: this, className: 'BasicInteractionComponent',   
                parameters: {
                    tag: 'span',
                    innerHTML: async ()=>{
                        return await this.#interactionComponent.data('text')
                    }
                },  
            },                              
        }
    }

    #dataModel = {
        text: {
            dataType: 'string',
            defaultValue: "wuh",
            resolve: [
              {method: 'binding', source: 'value'}
            ],
        }
    }

    #interactionComponent = this.defineInteractionComponent({
        inputContract: ()=>{return {
            value: {},
            binding: {
                value: {dataType: 'function', defaultValue: null}
            },
            callback: {}
        }},
        dataModel: ()=>{return this.#dataModel},
        UIdefinition: ()=>{return this.#UIdefinition},
        outerShellStyle: ()=>{return {}},
        intentContract: () => {return {inbound: {}, outbound: {}}},
        registration: () => {return {instantiationPolicy: {scope: 'global', deny: []}}},
        semantics: () => {return {
            purpose: ' ',
            userGoal: ' ',
            guidance: ' '
        }},
        stateMachine: () => {return {
            defaultState: "Default", initialAction: "activate",
            rules: { 
                Default: {definition: {id: 0, priority: -1},
                    actions: {
                        activate: {interState: "Activating", target: "Activated", action: async ()=>{}},                     
                    },
                },   
            }}}
    }); 


    
}