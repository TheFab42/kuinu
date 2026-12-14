import { InteractionComponent } from "kuinu/InteractionComponent.js"
import { NestedComponent } from "./NestedComponent.js"

export class DerivedComponent extends NestedComponent {
    static declaration = {
        identity: {
            id: "DerivedComponent",
            name: "Derived Component",
            type: "InteractionComponent"
        },

        semantics: {
            "purpose": "Demonstrate independent derived-layer contracts",
            "description": "Extends NestedComponent with its own contract and explicit ancestor data aliases."
        },
        relations: {represents: ["kuinu.demo.proofOfConcepts.collections:layerContracts"]},

        layer: {
            dataContract: {
                input: {
                value: {
                    heightDerived: {dataType: 'number', defaultValue: null},
                    width: {dataType: 'number', defaultValue: null}
                },
                binding: {
                    labelDerived: {dataType: 'string', defaultValue: null},
                    value: {dataType: 'string', defaultValue: null}
                },
                callback: {
                    callbackDerived: {dataType: 'function', defaultValue: null},
                    calculate: {dataType: 'function', defaultValue: null}
                }
            }
            },

            intentContract: {inbound: {}, outbound: {}},

            intentMapping: ({
                inbound: {}
            }),

            dataModel: {
                nestedHeightNested: {dataType: 'number', defaultValue: null, resolve: [{method: 'derive', source: 'heightNested', layer: 'NestedComponent', modifier: "nestedHeightNested_modifier"}]},
                nestedWidth: {dataType: 'number', defaultValue: null, resolve: [{method: 'derive', source: 'width', layer: 'NestedComponent', modifier: "nestedWidth_modifier"}]},
                nestedLabelNested: {dataType: 'string', defaultValue: null, resolve: [{method: 'derive', source: 'labelNested', layer: 'NestedComponent', modifier: "nestedLabelNested_modifier"}]},
                nestedValue: {dataType: 'string', defaultValue: null, resolve: [{method: 'derive', source: 'value', layer: 'NestedComponent', modifier: "nestedValue_modifier"}]},
                nestedCallbackNested: {dataType: 'function', defaultValue: null, resolve: [{method: 'derive', source: 'callbackNested', layer: 'NestedComponent', modifier: "nestedCallbackNested_modifier"}]},
                nestedCalculate: {dataType: 'function', defaultValue: null, resolve: [{method: 'derive', source: 'calculate', layer: 'NestedComponent', modifier: "nestedCalculate_modifier"}]},
                heightDerived: {dataType: 'number', defaultValue: null, resolve: [{method: 'value', source: 'heightDerived'}]},
                width: {dataType: 'number', defaultValue: null, resolve: [{method: 'value', source: 'width'}]},
                labelDerived: {dataType: 'string', defaultValue: null, resolve: [{method: 'binding', source: 'labelDerived'}]},
                value: {dataType: 'string', defaultValue: null, resolve: [{method: 'binding', source: 'value'}]},
                callbackDerived: {dataType: 'function', defaultValue: null, resolve: [{method: 'callback', source: 'callbackDerived'}]},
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
        layer: DerivedComponent.declaration.identity.id,
        muhDerived: "waah",

        outerShellStyle: ()=>{return ["screen", "laptop", "mobile"].map(breakpoint => ({
            when: {breakpoint}, style: {display: "block", width: "100%", minWidth: "0", maxWidth: "100%", height: "auto", boxSizing: "border-box", overflowWrap: "anywhere", wordBreak: "break-word"}
        }))},

        UIdefinition: ()=>{return {default: {
            pocHeadingDerived: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: () => "DerivedComponent — layer view"}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            },
            pocNestedHeightNested: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: async () => {
                    return 'Derived ← Nested.heightNested: ' + (await this.#interactionComponent.data('nestedHeightNested'))
                }}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            },
            pocNestedWidth: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: async () => {
                    return 'Derived ← Nested.width: ' + (await this.#interactionComponent.data('nestedWidth'))
                }}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            },
            pocNestedLabelNested: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: async () => {
                    return 'Derived ← Nested.labelNested: ' + (await this.#interactionComponent.data('nestedLabelNested'))
                }}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            },
            pocNestedValue: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: async () => {
                    return 'Derived ← Nested.value: ' + (await this.#interactionComponent.data('nestedValue'))
                }}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            },
            pocNestedCallbackNested: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: async () => {
                    return 'Derived ← Nested.callbackNested: ' + (await (await this.#interactionComponent.data('nestedCallbackNested'))())
                }}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            },
            pocNestedCalculate: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: async () => {
                    return 'Derived ← Nested.calculate: ' + (await (await this.#interactionComponent.data('nestedCalculate'))())
                }}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            },
            pocHeightDerived: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: async () => {
                    return 'Derived ← Derived.heightDerived: ' + (await this.#interactionComponent.data('heightDerived'))
                }}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            },
            pocWidth: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: async () => {
                    return 'Derived ← Derived.width: ' + (await this.#interactionComponent.data('width'))
                }}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            },
            pocLabelDerived: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: async () => {
                    return 'Derived ← Derived.labelDerived: ' + (await this.#interactionComponent.data('labelDerived'))
                }}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            },
            pocValue: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: async () => {
                    return 'Derived ← Derived.value: ' + (await this.#interactionComponent.data('value'))
                }}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            },
            pocCallbackDerived: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: async () => {
                    return 'Derived ← Derived.callbackDerived: ' + (await (await this.#interactionComponent.data('callbackDerived'))())
                }}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            },
            pocCalculate: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: async () => {
                    return 'Derived ← Derived.calculate: ' + (await (await this.#interactionComponent.data('calculate'))())
                }}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            }
        }}},

        actions: {
            Default_activate: async ()=>{}
        },

        modifiers: {
            nestedHeightNested_modifier: (input) => input,
            nestedWidth_modifier: (input) => input,
            nestedLabelNested_modifier: (input) => input,
            nestedValue_modifier: (input) => input,
            nestedCallbackNested_modifier: (input) => input,
            nestedCalculate_modifier: (input) => input
        }
    });


    #outerShellStyle = []


    #UIdefinition = { // no subcomponents
        default: {}
    }
}

// 
