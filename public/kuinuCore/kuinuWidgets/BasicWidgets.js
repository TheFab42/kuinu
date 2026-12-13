import { InteractionComponent } from "../InteractionComponent.js"




/**
 * @kuinuComponent
 * @name PicElement
 * @file public/kuinuCore/kuinuWidgets/BasicWidgets.js
 *
 * @purpose
 * Display an owner-provided picture as a CSS background.
 *
 * @responsibilities
 * - Resolve picture path from value binding
 * - Derive CSS URL
 * - Compose a responsive picture shell
 *
 * @interfaces
 * - Owner: value binding
 * - InteractionComponent: layer behavior and data resolution
 * - BasicInteractionComponent: picture shell
 *
 * @architecturalContext
 * Display-only IC. Mobile styles omit backgroundImage; duplicate dataModel and UIdefinition keys currently resolve to their last declarations.
 *
 * @internalStructure
 * - Static contract
 * - Activation state machine
 * - Picture path and URL derivation
 * - Responsive child styles
 */
export class PicElement extends InteractionComponent {

    static declaration = {
        layer: 'PicElement',
        semantics: {
            "purpose": "Display a supplied picture",
            "description": "Resolves a bound picture path into a CSS background URL.",
            "concepts": [
                "kuinu.webPage.frameworkDocumentation:widget"
            ],
            "guidance": "Current mobile styles omit the background image."
        },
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

/**
 * @kuinuComponent
 * @name TextElement
 * @file public/kuinuCore/kuinuWidgets/BasicWidgets.js
 *
 * @purpose
 * Render owner-provided text content inside a span.
 *
 * @responsibilities
 * - Resolve text from value binding
 * - Supply resolved content to child span
 * - Provide basic activation behavior
 *
 * @interfaces
 * - Owner: value binding
 * - InteractionComponent: layer capabilities
 * - BasicInteractionComponent: span with innerHTML
 *
 * @architecturalContext
 * Display-only IC. Uses innerHTML rather than escaped text; callers must provide trusted content.
 *
 * @internalStructure
 * - Static contract
 * - Text data model
 * - Span UI definition
 * - Activation state machine
 */
export class TextElement extends InteractionComponent {

    static declaration = {
        layer: 'TextElement',
        semantics: {
            "purpose": "Display supplied text content",
            "description": "Resolves a bound value and renders it in a span.",
            "concepts": [
                "kuinu.webPage.frameworkDocumentation:widget"
            ],
            "guidance": "Supply trusted content because rendering uses innerHTML."
        },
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