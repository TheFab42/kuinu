import { InteractionComponent } from "../InteractionComponent.js"




export class PicElement extends InteractionComponent {

    static declaration = {
        layer: 'PicElement',
        semantics: {purpose: ' ', userGoal: ' ', guidance: ' '},
        dataContract: {input: {value: {}, binding: {value: {dataType: 'function', defaultValue: null}}, callback: {}}},
        intentContract: {inbound: {}, outbound: {}}
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: PicElement.declaration.layer,
        intentMapping: () => ({inbound: {}}),
        outerShellStyle: ()=>{return {}},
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
    });     


}

// 

export class TextElement extends InteractionComponent {

    static declaration = {
        layer: 'TextElement',
        semantics: {purpose: ' ', userGoal: ' ', guidance: ' '},
        dataContract: {input: {value: {}, binding: {value: {dataType: 'function', defaultValue: null}}, callback: {}}},
        intentContract: {inbound: {}, outbound: {}}
    }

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
        layer: TextElement.declaration.layer,
        intentMapping: () => ({inbound: {}}),
        dataModel: ()=>{return this.#dataModel},
        UIdefinition: ()=>{return this.#UIdefinition},
        outerShellStyle: ()=>{return {}},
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
            }}}
    }); 


    
}