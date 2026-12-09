import { InteractionComponent } from "kuinu/InteractionComponent.js"
import { inspectProtocol } from "../inspectProtocol.js"
import { formatIntentFeedback } from "../formatIntentFeedback.js"

export class Bakery extends InteractionComponent {
    static declaration = {
        layer: "Bakery",
        semantics: {purpose: "Display bakery state and request available supplier actions"},
        dataContract: {
            input: {value: {}, binding: {}, callback: {}},
            output: {value: {}, binding: {pizzaPosition: {dataType: "object"}}, callback: {}}
        },
        settingsContract: {},
        intentContract: {
            inbound: {showBakeryState: {}, showFeedback: {}},
            outbound: {createPizza: {}, bakePizza: {}, feedConsumer: {}}
        }
    }
    #state = "Idle"
    #message = ""
    #actions = {Idle: "createPizza", PizzaCreated: "bakePizza", PizzaBaked: "feedConsumer"}
    #interactionComponent = this.defineInteractionComponent({
        layer: Bakery.declaration.layer,
        intentMapping: () => ({inbound: {showBakeryState: [{action: "showBakeryState"}], showFeedback: [{action: "showFeedback"}]}}),
        dataModel: () => ({}),
        outputFulfillment: () => ({binding: {pizzaPosition: () => {
            const anchor = document.querySelector("[data-pizza-flight-source]")
            if (!anchor) return {available: false}
            const rect = anchor.getBoundingClientRect()
            return {available: true, x: rect.left + rect.width * 0.5, y: rect.top + rect.height * 0.5}
        }}}),
        stateMachine: () => ({defaultState: "Default", rules: {
            Default: {definition: {id: 0, priority: 0}, actions: {
                showFeedback: {action: async ({message}) => {this.#message = message; await this.#interactionComponent.refreshInteractionComponent("feedback")}},
                showBakeryState: {action: async ({state, message}) => {
                    this.#message = message ?? ""
                    this.#state = state
                    for (const id of ["illustration", "status", "createPizza", "bakePizza", "feedConsumer", "feedback"]) {
                        await this.#interactionComponent.refreshInteractionComponent(id)
                    }
                }}
            }}
        }}),
        UIdefinition: () => ({default: {
            orchestratorShell: {parent: this, className: "BasicInteractionComponent", style: [{when: {}, style: {display: "grid", gap: "12px", padding: "14px", border: "1px solid #d4cbb9", borderRadius: "12px", backgroundColor: "#F4EFE4"}}]},
            orchestratorHeader: {parent: "orchestratorShell", className: "BasicInteractionComponent", style: [{when: {}, style: {display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", alignItems: "center", gap: "10px", minWidth: "0"}}]},
            orchestratorProtocolCode: {parent: "orchestratorHeader", className: "FabElement", parameters: {tag: "span", innerHTML: "&lt;/&gt;"}, events: [{event: "click", function: async () => {await inspectProtocol(new URL("../orchestrators/SupplierOrchestrator.js", import.meta.url))
            }}], style: [{when: {}, style: {display: "inline-flex", alignItems: "center", justifyContent: "center", gridColumn: "2", gridRow: "1", width: "36px", height: "30px", boxSizing: "border-box", fontSize: "14px", cursor: "pointer", backgroundColor: "#383b38", color: "#ffffff", fontWeight: "bold", borderRadius: "6px", padding: "6px 10px"}}]},
            orchestratorTitle: {parent: "orchestratorHeader", className: "FabElement", parameters: {tag: "span", innerHTML: '<span style="display:inline-block;background:#91ad00;color:white;border-radius:6px;width:30px;height:30px;line-height:30px;text-align:center;margin-right:10px;vertical-align:middle;font-size:16px">▶</span> Supplier Orchestrator'}, style: [{when: {}, style: {fontWeight: "bold", fontSize: "18px", gridColumn: "1", gridRow: "1", minWidth: "0", overflowWrap: "anywhere"}}]},
            shell: {parent: "orchestratorShell", className: "BasicInteractionComponent", style: [{when: {}, style: {
                display: "grid", gap: "12px", padding: "20px", border: "1px solid #c4d4e2",
                borderRadius: "18px", backgroundColor: "#e7f0f8", color: "#252923"
            }}]},
            icHeader: {parent: "shell", className: "BasicInteractionComponent", style: [{when: {}, style: {display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", alignItems: "center", gap: "10px"}}]},
            title: {parent: "icHeader", className: "FabElement", parameters: {tag: "span", innerHTML: '<span style="display:inline-block;background:#668fb3;color:white;border-radius:6px;width:30px;height:30px;line-height:30px;text-align:center;margin-right:10px;vertical-align:middle;font-size:14px">IC</span> InteractionComponent: Bakery.js'}, style: [{when: {}, style: {fontSize: "18px", fontWeight: "bold", gridColumn: "1", gridRow: "1", minWidth: "0", overflowWrap: "anywhere"}}]},
            protocolCode: {parent: "icHeader", className: "FabElement", parameters: {tag: "span", innerHTML: "&lt;/&gt;"}, events: [{event: "click", function: async () => {await inspectProtocol(new URL(import.meta.url))
            }}], style: [{when: {}, style: {display: "inline-flex", alignItems: "center", justifyContent: "center", gridColumn: "2", gridRow: "1", width: "36px", height: "30px", boxSizing: "border-box", fontSize: "14px", cursor: "pointer", backgroundColor: "#383b38", color: "#ffffff", fontWeight: "bold", borderRadius: "6px", padding: "6px 10px"}}]},
            illustration: {parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: () => ({"Idle":"<svg viewBox=\"0 0 240 160\" xmlns=\"http://www.w3.org/2000/svg\" style=\"width:100%;max-height:220px\"><g stroke=\"#292923\" stroke-width=\"2.5\" stroke-linejoin=\"round\"><path d=\"M16 130 L16 35 Q120 22 224 35 L224 130\" fill=\"#e8e2d3\"/><path d=\"M58 88 V57 Q120 -1 182 57 V88Z\" fill=\"#a99b85\"/><path data-pizza-flight-source=\"true\" d=\"M78 85 V60 Q120 22 162 60 V85Z\" fill=\"#38342e\"/><path d=\"M104 82 Q88 66 112 52 Q108 68 124 70 Q141 48 144 82\" fill=\"#e8a34b\"/><path d=\"M8 124 L232 122 L229 137 L12 139Z\" fill=\"#c4a984\"/></g><text x=\"120\" y=\"112\" text-anchor=\"middle\" font-size=\"12\" fill=\"#686257\">awaiting dough...</text></svg>","PizzaCreated":"<svg viewBox=\"0 0 240 160\" xmlns=\"http://www.w3.org/2000/svg\" style=\"width:100%;max-height:220px\"><g stroke=\"#292923\" stroke-width=\"2.5\" stroke-linejoin=\"round\"><path d=\"M16 130 L16 35 Q120 22 224 35 L224 130\" fill=\"#e8e2d3\"/><path d=\"M58 88 V57 Q120 -1 182 57 V88Z\" fill=\"#a99b85\"/><path data-pizza-flight-source=\"true\" d=\"M78 85 V60 Q120 22 162 60 V85Z\" fill=\"#38342e\"/><path d=\"M104 82 Q88 66 112 52 Q108 68 124 70 Q141 48 144 82\" fill=\"#e8a34b\"/><path d=\"M8 124 L232 122 L229 137 L12 139Z\" fill=\"#c4a984\"/></g><g transform=\"translate(120 100)\"><ellipse rx=\"65\" ry=\"24\" fill=\"#e8d3a8\" stroke=\"#292923\" stroke-width=\"3\"/><ellipse rx=\"56\" ry=\"18\" fill=\"#e6a18a\" stroke=\"#292923\" stroke-width=\"1.5\"/><g fill=\"#b84b38\" stroke=\"#292923\"><ellipse cx=\"-26\" cy=\"-5\" rx=\"8\" ry=\"4\"/><ellipse cx=\"17\" cy=\"7\" rx=\"8\" ry=\"4\"/><ellipse cx=\"32\" cy=\"-8\" rx=\"7\" ry=\"4\"/><ellipse cx=\"-8\" cy=\"9\" rx=\"7\" ry=\"4\"/></g></g></svg>","PizzaBaked":"<svg viewBox=\"0 0 240 160\" xmlns=\"http://www.w3.org/2000/svg\" style=\"width:100%;max-height:220px\"><g stroke=\"#292923\" stroke-width=\"2.5\" stroke-linejoin=\"round\"><path d=\"M16 130 L16 35 Q120 22 224 35 L224 130\" fill=\"#e8e2d3\"/><path d=\"M58 88 V57 Q120 -1 182 57 V88Z\" fill=\"#a99b85\"/><path data-pizza-flight-source=\"true\" d=\"M78 85 V60 Q120 22 162 60 V85Z\" fill=\"#38342e\"/><path d=\"M104 82 Q88 66 112 52 Q108 68 124 70 Q141 48 144 82\" fill=\"#e8a34b\"/><path d=\"M8 124 L232 122 L229 137 L12 139Z\" fill=\"#c4a984\"/></g><g transform=\"translate(120 100)\"><ellipse rx=\"65\" ry=\"24\" fill=\"#c78b42\" stroke=\"#292923\" stroke-width=\"3\"/><ellipse rx=\"56\" ry=\"18\" fill=\"#efb94c\" stroke=\"#292923\" stroke-width=\"1.5\"/><g fill=\"#b84b38\" stroke=\"#292923\"><ellipse cx=\"-26\" cy=\"-5\" rx=\"8\" ry=\"4\"/><ellipse cx=\"17\" cy=\"7\" rx=\"8\" ry=\"4\"/><ellipse cx=\"32\" cy=\"-8\" rx=\"7\" ry=\"4\"/><ellipse cx=\"-8\" cy=\"9\" rx=\"7\" ry=\"4\"/></g></g></svg>"})[this.#state]}},
            footer: {parent: "shell", className: "BasicInteractionComponent", style: [{when: {}, style: {display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", alignItems: "start", gap: "10px", borderTop: "1px solid #c4d4e2", paddingTop: "12px"}}]},
            actions: {parent: "footer", className: "BasicInteractionComponent", style: [{when: {}, style: {display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px", gridColumn: "1", gridRow: "1", minWidth: "0"}}]},
            feedback: {parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: () => this.#message}, style: [{when: {}, style: {fontSize: "14px", color: "#59452c", minHeight: "18px"}}]},
            status: {parent: "footer", className: "FabElement", parameters: {tag: "span",
                innerHTML: () => "State · " + this.#state},
                style: [{when: {}, style: {fontWeight: "bold", padding: "8px 12px", backgroundColor: "#dce3d0", borderRadius: "4px", gridColumn: "2", gridRow: "1", justifySelf: "end", fontSize: "14px", textAlign: "right"}}]},
            ...Object.fromEntries(Object.entries({createPizza: "Create pizza", bakePizza: "Bake pizza", feedConsumer: "Feed consumer"}).map(([id, label]) => [id, {
                parent: "actions", className: "FabElement",
                parameters: {tag: "span", innerHTML: () => (this.#actions[this.#state] === id ? "▶ " : "— ") + label},
                events: [{event: "click", function: async () => {
                    if (this.#actions[this.#state] !== id) return
                    const response = await this.#interactionComponent.intent2Owner({type: id, intent: {}})
                    const feedback = formatIntentFeedback(id, response)
                    if (feedback) {
                        this.#message = feedback
                        await this.#interactionComponent.refreshInteractionComponent("feedback")
                    }
                }}],
                style: [{when: {}, style: {padding: "8px 12px", fontSize: "14px", maxWidth: "150px", cursor: () => this.#actions[this.#state] === id ? "pointer" : "default", border: "1px solid #292923", borderRadius: "8px", backgroundColor: () => this.#actions[this.#state] === id ? "#C7F000" : "#dddddd", color: () => this.#actions[this.#state] === id ? "#252923" : "#888888"}}]
            }]))
        }})
    })
}
