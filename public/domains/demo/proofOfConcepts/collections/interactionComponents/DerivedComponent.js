import { InteractionComponent } from "kuinu/InteractionComponent.js"
import { NestedComponent } from "./NestedComponent.js"

export class DerivedComponent extends NestedComponent {

    static declaration = {
        layer: 'DerivedComponent',
        semantics: {
            "purpose": "Demonstrate independent derived-layer contracts",
            "description": "Extends NestedComponent with its own contract and explicit ancestor data aliases.",
            "concepts": [
                "kuinu.demo.proofOfConcepts.collections:layerContracts"
            ]
        },
        dataContract: {
            input: {
            value: {
                heightDerived: {dataType: 'number', defaultValue: null},
                width: {dataType: 'number', defaultValue: null}
            },
            binding: {
                labelDerived: {dataType: 'function', defaultValue: null},
                value: {dataType: 'function', defaultValue: null}
            },
            callback: {
                callbackDerived: {dataType: 'function', defaultValue: null},
                calculate: {dataType: 'function', defaultValue: null}
            }
        }
        },
        intentContract: {inbound: {}, outbound: {}}
    }


    #interactionComponent = this.defineInteractionComponent({
        layer: DerivedComponent.declaration.layer,
        intentMapping: () => ({inbound: {}}),
        muhDerived: "waah",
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
            heightDerived: {dataType: 'number', defaultValue: null, resolve: [{method: 'value', source: 'heightDerived'}]},
            width: {dataType: 'number', defaultValue: null, resolve: [{method: 'value', source: 'width'}]},
            labelDerived: {dataType: 'string', defaultValue: null, resolve: [{method: 'binding', source: 'labelDerived'}]},
            value: {dataType: 'string', defaultValue: null, resolve: [{method: 'binding', source: 'value'}]},
            callbackDerived: {dataType: 'function', defaultValue: null, resolve: [{method: 'callback', source: 'callbackDerived'}]},
            calculate: {dataType: 'function', defaultValue: null, resolve: [{method: 'callback', source: 'calculate'}]}
        }},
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

    });     


    #outerShellStyle = []


    #UIdefinition = { // no subcomponents
        default: {}
    }

    #dataModel = {
    }   
}

// 
