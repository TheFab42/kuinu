import { InteractionComponent } from "kuinu/InteractionComponent.js"
import { DerivedComponent } from "./DerivedComponent.js"

export class DoubleDerivedComponent extends DerivedComponent {

    static declaration = {
        layer: 'DoubleDerivedComponent',
        semantics: {
            "purpose": "Demonstrate multi-level contract inheritance",
            "description": "Extends DerivedComponent with independent inputs and explicit aliases to both ancestor layers.",
            "concepts": [
                "kuinu.demo.proofOfConcepts.collections:layerContracts"
            ]
        },
        dataContract: {
            input: {
            value: {
                heightDoubleDerived: {dataType: 'number', defaultValue: null},
                width: {dataType: 'number', defaultValue: null}
            },
            binding: {
                labelDoubleDerived: {dataType: 'function', defaultValue: null},
                value: {dataType: 'function', defaultValue: null}
            },
            callback: {
                callbackDoubleDerived: {dataType: 'function', defaultValue: null},
                calculate: {dataType: 'function', defaultValue: null}
            }
        }
        },
        intentContract: {inbound: {}, outbound: {}}
    }


    #interactionComponent = this.defineInteractionComponent({
        layer: DoubleDerivedComponent.declaration.layer,
        intentMapping: () => ({inbound: {}}),
        outerShellStyle: ()=>{return ["screen", "laptop", "mobile"].map(breakpoint => ({
            when: {breakpoint}, style: {display: "block", width: "100%", height: "auto"}
        }))},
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
        // NADIRA — LAYER MIGRATION: explicit ancestor aliases; no contract merging.
        dataModel: ()=>{return {
            nestedHeightNested: {dataType: 'number', defaultValue: null, resolve: [{method: 'derive', source: 'heightNested', layer: 'NestedComponent', modifier: (input) => input}]},
            nestedWidth: {dataType: 'number', defaultValue: null, resolve: [{method: 'derive', source: 'width', layer: 'NestedComponent', modifier: (input) => input}]},
            nestedLabelNested: {dataType: 'string', defaultValue: null, resolve: [{method: 'derive', source: 'labelNested', layer: 'NestedComponent', modifier: (input) => input}]},
            nestedValue: {dataType: 'string', defaultValue: null, resolve: [{method: 'derive', source: 'value', layer: 'NestedComponent', modifier: (input) => input}]},
            nestedCallbackNested: {dataType: 'function', defaultValue: null, resolve: [{method: 'derive', source: 'callbackNested', layer: 'NestedComponent', modifier: (input) => input}]},
            nestedCalculate: {dataType: 'function', defaultValue: null, resolve: [{method: 'derive', source: 'calculate', layer: 'NestedComponent', modifier: (input) => input}]},
            derivedHeightDerived: {dataType: 'number', defaultValue: null, resolve: [{method: 'derive', source: 'heightDerived', layer: 'DerivedComponent', modifier: (input) => input}]},
            derivedWidth: {dataType: 'number', defaultValue: null, resolve: [{method: 'derive', source: 'width', layer: 'DerivedComponent', modifier: (input) => input}]},
            derivedLabelDerived: {dataType: 'string', defaultValue: null, resolve: [{method: 'derive', source: 'labelDerived', layer: 'DerivedComponent', modifier: (input) => input}]},
            derivedValue: {dataType: 'string', defaultValue: null, resolve: [{method: 'derive', source: 'value', layer: 'DerivedComponent', modifier: (input) => input}]},
            derivedCallbackDerived: {dataType: 'function', defaultValue: null, resolve: [{method: 'derive', source: 'callbackDerived', layer: 'DerivedComponent', modifier: (input) => input}]},
            derivedCalculate: {dataType: 'function', defaultValue: null, resolve: [{method: 'derive', source: 'calculate', layer: 'DerivedComponent', modifier: (input) => input}]},
            heightDoubleDerived: {dataType: 'number', defaultValue: null, resolve: [{method: 'value', source: 'heightDoubleDerived'}]},
            width: {dataType: 'number', defaultValue: null, resolve: [{method: 'value', source: 'width'}]},
            labelDoubleDerived: {dataType: 'string', defaultValue: null, resolve: [{method: 'binding', source: 'labelDoubleDerived'}]},
            value: {dataType: 'string', defaultValue: null, resolve: [{method: 'binding', source: 'value'}]},
            callbackDoubleDerived: {dataType: 'function', defaultValue: null, resolve: [{method: 'callback', source: 'callbackDoubleDerived'}]},
            calculate: {dataType: 'function', defaultValue: null, resolve: [{method: 'callback', source: 'calculate'}]}
        }},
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

    });     


    #outerShellStyle = []


    #UIdefinition = { // no subcomponents
        default: {}
    }

    #dataModel = {
    }   
}

// 
