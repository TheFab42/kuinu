import { InteractionComponent } from "kuinu/InteractionComponent.js"


export class NestedComponent extends InteractionComponent {
    static declaration = {
        identity: {
            id: "NestedComponent",
            name: "Nested Component",
            type: "InteractionComponent"
        },

        semantics: {
            "purpose": "Demonstrate base-layer contract fulfillment",
            "description": "Displays resolved values, bindings and callbacks for the base inheritance layer."
        },
        relations: {represents: ["kuinu.demo.proofOfConcepts.collections:layerContracts"]},

        layer: {
            dataContract: {
                input: {
                value: {
                    heightNested: {dataType: 'number', defaultValue: null},
                    width: {dataType: 'number', defaultValue: null}
                },
                binding: {
                    labelNested: {dataType: 'string', defaultValue: null},
                    value: {dataType: 'string', defaultValue: null}
                },
                callback: {
                    callbackNested: {dataType: 'function', defaultValue: null},
                    calculate: {dataType: 'function', defaultValue: null}
                }
            }
            },

            intentContract: {inbound: {}, outbound: {}},

            intentMapping: ({
                inbound: {}
            }),

            dataModel: {
                heightNested: {dataType: 'number', defaultValue: null, resolve: [{method: 'value', source: 'heightNested'}]},
                width: {dataType: 'number', defaultValue: null, resolve: [{method: 'value', source: 'width'}]},
                labelNested: {dataType: 'string', defaultValue: null, resolve: [{method: 'binding', source: 'labelNested'}]},
                value: {dataType: 'string', defaultValue: null, resolve: [{method: 'binding', source: 'value'}]},
                callbackNested: {dataType: 'function', defaultValue: null, resolve: [{method: 'callback', source: 'callbackNested'}]},
                calculate: {dataType: 'function', defaultValue: null, resolve: [{method: 'callback', source: 'calculate'}]}
            },

            stateMachine: {
                defaultState: "Default", initialAction: "activate",
                rules: {
                    Default: {definition: {id: 0, priority: -1},
                        actions: {
                            activate: {interState: "Activating", target: "Activated", action: "Default_activate"},
                        },
                    },
                    Activating: {definition: {id: 1, priority: -1}, actions: {}},
                    Activated: {definition: {id: 2, priority: -1}, actions: {}},
                }
            }
        }
    }


    #interactionComponent = this.defineInteractionComponent({
        layer: NestedComponent.declaration.identity.id,
        muhNested: ()=>{return 'mieh'},

        outerShellStyle: ()=>{return ["screen", "laptop", "mobile"].map(breakpoint => ({
            when: {breakpoint}, style: {display: "block", width: "100%", minWidth: "0", maxWidth: "100%", height: "auto", boxSizing: "border-box", overflowWrap: "anywhere", wordBreak: "break-word"}
        }))},

        UIdefinition: ()=>{return {default: {
            pocHeadingNested: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: () => "NestedComponent — layer view"}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            },
            pocHeightNested: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: async () => {
                    return 'Nested ← Nested.heightNested: ' + (await this.#interactionComponent.data('heightNested'))
                }}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            },
            pocWidth: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: async () => {
                    return 'Nested ← Nested.width: ' + (await this.#interactionComponent.data('width'))
                }}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            },
            pocLabelNested: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: async () => {
                    return 'Nested ← Nested.labelNested: ' + (await this.#interactionComponent.data('labelNested'))
                }}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            },
            pocValue: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: async () => {
                    return 'Nested ← Nested.value: ' + (await this.#interactionComponent.data('value'))
                }}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            },
            pocCallbackNested: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: async () => {
                    return 'Nested ← Nested.callbackNested: ' + (await (await this.#interactionComponent.data('callbackNested'))())
                }}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            },
            pocCalculate: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: async () => {
                    return 'Nested ← Nested.calculate: ' + (await (await this.#interactionComponent.data('calculate'))())
                }}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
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
