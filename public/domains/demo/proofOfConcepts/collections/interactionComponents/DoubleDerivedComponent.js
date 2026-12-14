import { InteractionComponent } from "kuinu/InteractionComponent.js"
import { DerivedComponent } from "./DerivedComponent.js"

export class DoubleDerivedComponent extends DerivedComponent {
    static declaration = {
        identity: {
            id: "DoubleDerivedComponent",
            name: "Double Derived Component",
            type: "InteractionComponent"
        },

        semantics: {
            "purpose": "Demonstrate multi-level contract inheritance",
            "description": "Extends DerivedComponent with independent inputs and explicit aliases to both ancestor layers."
        },
        relations: {represents: ["kuinu.demo.proofOfConcepts.collections:layerContracts"]},

        layer: {
            dataContract: {
                input: {
                value: {
                    heightDoubleDerived: {dataType: 'number', defaultValue: null},
                    width: {dataType: 'number', defaultValue: null}
                },
                binding: {
                    labelDoubleDerived: {dataType: 'string', defaultValue: null},
                    value: {dataType: 'string', defaultValue: null}
                },
                callback: {
                    callbackDoubleDerived: {dataType: 'function', defaultValue: null},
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
                derivedHeightDerived: {dataType: 'number', defaultValue: null, resolve: [{method: 'derive', source: 'heightDerived', layer: 'DerivedComponent', modifier: "derivedHeightDerived_modifier"}]},
                derivedWidth: {dataType: 'number', defaultValue: null, resolve: [{method: 'derive', source: 'width', layer: 'DerivedComponent', modifier: "derivedWidth_modifier"}]},
                derivedLabelDerived: {dataType: 'string', defaultValue: null, resolve: [{method: 'derive', source: 'labelDerived', layer: 'DerivedComponent', modifier: "derivedLabelDerived_modifier"}]},
                derivedValue: {dataType: 'string', defaultValue: null, resolve: [{method: 'derive', source: 'value', layer: 'DerivedComponent', modifier: "derivedValue_modifier"}]},
                derivedCallbackDerived: {dataType: 'function', defaultValue: null, resolve: [{method: 'derive', source: 'callbackDerived', layer: 'DerivedComponent', modifier: "derivedCallbackDerived_modifier"}]},
                derivedCalculate: {dataType: 'function', defaultValue: null, resolve: [{method: 'derive', source: 'calculate', layer: 'DerivedComponent', modifier: "derivedCalculate_modifier"}]},
                heightDoubleDerived: {dataType: 'number', defaultValue: null, resolve: [{method: 'value', source: 'heightDoubleDerived'}]},
                width: {dataType: 'number', defaultValue: null, resolve: [{method: 'value', source: 'width'}]},
                labelDoubleDerived: {dataType: 'string', defaultValue: null, resolve: [{method: 'binding', source: 'labelDoubleDerived'}]},
                value: {dataType: 'string', defaultValue: null, resolve: [{method: 'binding', source: 'value'}]},
                callbackDoubleDerived: {dataType: 'function', defaultValue: null, resolve: [{method: 'callback', source: 'callbackDoubleDerived'}]},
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
        layer: DoubleDerivedComponent.declaration.identity.id,

        outerShellStyle: ()=>{return ["screen", "laptop", "mobile"].map(breakpoint => ({
            when: {breakpoint}, style: {display: "block", width: "100%", minWidth: "0", maxWidth: "100%", height: "auto", boxSizing: "border-box", overflowWrap: "anywhere", wordBreak: "break-word"}
        }))},

        UIdefinition: ()=>{return {default: {
            pocHeadingDoubleDerived: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: () => "DoubleDerivedComponent — layer view"}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            },
            pocNestedHeightNested: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: async () => {
                    return 'DoubleDerived ← Nested.heightNested: ' + (await this.#interactionComponent.data('nestedHeightNested'))
                }}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            },
            pocNestedWidth: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: async () => {
                    return 'DoubleDerived ← Nested.width: ' + (await this.#interactionComponent.data('nestedWidth'))
                }}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            },
            pocNestedLabelNested: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: async () => {
                    return 'DoubleDerived ← Nested.labelNested: ' + (await this.#interactionComponent.data('nestedLabelNested'))
                }}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            },
            pocNestedValue: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: async () => {
                    return 'DoubleDerived ← Nested.value: ' + (await this.#interactionComponent.data('nestedValue'))
                }}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            },
            pocNestedCallbackNested: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: async () => {
                    return 'DoubleDerived ← Nested.callbackNested: ' + (await (await this.#interactionComponent.data('nestedCallbackNested'))())
                }}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            },
            pocNestedCalculate: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: async () => {
                    return 'DoubleDerived ← Nested.calculate: ' + (await (await this.#interactionComponent.data('nestedCalculate'))())
                }}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            },
            pocDerivedHeightDerived: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: async () => {
                    return 'DoubleDerived ← Derived.heightDerived: ' + (await this.#interactionComponent.data('derivedHeightDerived'))
                }}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            },
            pocDerivedWidth: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: async () => {
                    return 'DoubleDerived ← Derived.width: ' + (await this.#interactionComponent.data('derivedWidth'))
                }}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            },
            pocDerivedLabelDerived: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: async () => {
                    return 'DoubleDerived ← Derived.labelDerived: ' + (await this.#interactionComponent.data('derivedLabelDerived'))
                }}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            },
            pocDerivedValue: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: async () => {
                    return 'DoubleDerived ← Derived.value: ' + (await this.#interactionComponent.data('derivedValue'))
                }}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            },
            pocDerivedCallbackDerived: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: async () => {
                    return 'DoubleDerived ← Derived.callbackDerived: ' + (await (await this.#interactionComponent.data('derivedCallbackDerived'))())
                }}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            },
            pocDerivedCalculate: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: async () => {
                    return 'DoubleDerived ← Derived.calculate: ' + (await (await this.#interactionComponent.data('derivedCalculate'))())
                }}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            },
            pocHeightDoubleDerived: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: async () => {
                    return 'DoubleDerived ← DoubleDerived.heightDoubleDerived: ' + (await this.#interactionComponent.data('heightDoubleDerived'))
                }}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            },
            pocWidth: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: async () => {
                    return 'DoubleDerived ← DoubleDerived.width: ' + (await this.#interactionComponent.data('width'))
                }}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            },
            pocLabelDoubleDerived: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: async () => {
                    return 'DoubleDerived ← DoubleDerived.labelDoubleDerived: ' + (await this.#interactionComponent.data('labelDoubleDerived'))
                }}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            },
            pocValue: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: async () => {
                    return 'DoubleDerived ← DoubleDerived.value: ' + (await this.#interactionComponent.data('value'))
                }}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            },
            pocCallbackDoubleDerived: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: async () => {
                    return 'DoubleDerived ← DoubleDerived.callbackDoubleDerived: ' + (await (await this.#interactionComponent.data('callbackDoubleDerived'))())
                }}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "block", color: "#000000", fontSize: "16px", width: "auto", marginLeft: "12px"}
                }))
            },
            pocCalculate: {
                parent: this, className: 'TextElement',
                contractFulfillment: {binding: {value: async () => {
                    return 'DoubleDerived ← DoubleDerived.calculate: ' + (await (await this.#interactionComponent.data('calculate'))())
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
            nestedCalculate_modifier: (input) => input,
            derivedHeightDerived_modifier: (input) => input,
            derivedWidth_modifier: (input) => input,
            derivedLabelDerived_modifier: (input) => input,
            derivedValue_modifier: (input) => input,
            derivedCallbackDerived_modifier: (input) => input,
            derivedCalculate_modifier: (input) => input
        }
    });


    #outerShellStyle = []


    #UIdefinition = { // no subcomponents
        default: {}
    }
}

// 
