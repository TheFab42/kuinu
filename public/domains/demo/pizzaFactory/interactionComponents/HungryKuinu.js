import { InteractionComponent } from "kuinu/InteractionComponent.js"
import { inspectProtocol } from "../inspectProtocol.js"

export class HungryKuinu extends InteractionComponent {
    static declaration = {
        layer: "HungryKuinu",
        semantics: {purpose: "Present the consumer and report completion of its eating animation"},
        dataContract: {
            input: {value: {}, binding: {}, callback: {}},
            output: {value: {}, binding: {mouthPosition: {dataType: "object"}}, callback: {}}
        },
        settingsContract: {},
        intentContract: {inbound: {startEating: {}, showIdle: {}, showFeedback: {}}, outbound: {eatingCompleted: {}, receivePizza: {result: {dataType: "boolean"}}}}
    }

    #eating = false
    #message = ""
    #timer
    #interactionComponent = this.defineInteractionComponent({
        layer: HungryKuinu.declaration.layer,
        intentMapping: () => ({inbound: {
            startEating: [{action: "startEating"}],
            showIdle: [{action: "showIdle"}], showFeedback: [{action: "showFeedback"}]
        }}),
        dataModel: () => ({}),
        outputFulfillment: () => ({binding: {mouthPosition: () => {
            const anchor = document.querySelector("[data-pizza-flight-target]")
            if (!anchor) return {available: false}
            const rect = anchor.getBoundingClientRect()
            return {available: true, x: rect.left + rect.width * 0.25, y: rect.top + rect.height * 0.5}
        }}}),
        stateMachine: () => ({defaultState: "Idle", rules: {
            Idle: {definition: {id: 0, priority: 0}, actions: {
                showFeedback: {action: async ({message}) => {this.#message = message; await this.#interactionComponent.refreshInteractionComponent("feedback")}},
                startEating: {interState: "Eating", target: "Eating", action: async ({duration}) => {
                    this.#eating = true
                    this.#message = "Pizza received!"
                    await this.#refreshActions()
                    await this.#interactionComponent.refreshInteractionComponent("illustration")
                    await this.#interactionComponent.refreshInteractionComponent("status")
                    this.#timer = setTimeout(async () => {
                        try {
                            await this.#interactionComponent.intent2Owner({type: "eatingCompleted", intent: {}})
                        } catch (error) {
                            console.error("HungryKuinu | eating completion failed", error)
                        }
                    }, duration)
                }}
            }},
            Eating: {definition: {id: 1, priority: 0}, actions: {
                showFeedback: {action: async ({message}) => {this.#message = message; await this.#interactionComponent.refreshInteractionComponent("feedback")}},
                showIdle: {interState: "Idle", target: "Idle", action: async () => {
                    clearTimeout(this.#timer)
                    this.#eating = false
                    this.#message = "Eating completed. Ready for more!"
                    await this.#refreshActions()
                    await this.#interactionComponent.refreshInteractionComponent("illustration")
                    await this.#interactionComponent.refreshInteractionComponent("status")
                }}
            }}
        }}),
        UIdefinition: () => ({default: {
            orchestratorShell: {parent: this, className: "BasicInteractionComponent", style: [{when: {}, style: {display: "grid", gap: "12px", padding: "14px", border: "1px solid #d4cbb9", borderRadius: "12px", backgroundColor: "#F4EFE4"}}]},
            orchestratorHeader: {parent: "orchestratorShell", className: "BasicInteractionComponent", style: [{when: {}, style: {display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", alignItems: "center", gap: "10px", minWidth: "0"}}]},
            orchestratorProtocolCode: {parent: "orchestratorHeader", className: "FabElement", parameters: {tag: "span", innerHTML: "&lt;/&gt;"}, events: [{event: "click", function: async () => {await inspectProtocol(new URL("../orchestrators/ConsumerOrchestrator.js", import.meta.url))
            }}], style: [{when: {}, style: {display: "inline-flex", alignItems: "center", justifyContent: "center", gridColumn: "2", gridRow: "1", width: "36px", height: "30px", boxSizing: "border-box", fontSize: "14px", cursor: "pointer", backgroundColor: "#383b38", color: "#ffffff", fontWeight: "bold", borderRadius: "6px", padding: "6px 10px"}}]},
            orchestratorTitle: {parent: "orchestratorHeader", className: "FabElement", parameters: {tag: "span", innerHTML: '<span style="display:inline-block;background:#91ad00;color:white;border-radius:6px;width:30px;height:30px;line-height:30px;text-align:center;margin-right:10px;vertical-align:middle;font-size:16px">▶</span> Consumer Orchestrator'}, style: [{when: {}, style: {fontWeight: "bold", fontSize: "18px", gridColumn: "1", gridRow: "1", minWidth: "0", overflowWrap: "anywhere"}}]},
            shell: {parent: "orchestratorShell", className: "BasicInteractionComponent", style: [{when: {}, style: {
                display: "grid", gap: "12px", padding: "20px", border: "1px solid #c4d4e2",
                borderRadius: "18px", backgroundColor: "#e7f0f8", color: "#252923"
            }}]},
            icHeader: {parent: "shell", className: "BasicInteractionComponent", style: [{when: {}, style: {display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", alignItems: "center", gap: "10px"}}]},
            title: {parent: "icHeader", className: "FabElement", parameters: {tag: "span", innerHTML: '<span style="display:inline-block;background:#668fb3;color:white;border-radius:6px;width:30px;height:30px;line-height:30px;text-align:center;margin-right:10px;vertical-align:middle;font-size:14px">IC</span> InteractionComponent: HungryKuinu.js'}, style: [{when: {}, style: {fontSize: "18px", fontWeight: "bold", gridColumn: "1", gridRow: "1", minWidth: "0", overflowWrap: "anywhere"}}]},
            protocolCode: {parent: "icHeader", className: "FabElement", parameters: {tag: "span", innerHTML: "&lt;/&gt;"}, events: [{event: "click", function: async () => {await inspectProtocol(new URL(import.meta.url))
            }}], style: [{when: {}, style: {display: "inline-flex", alignItems: "center", justifyContent: "center", gridColumn: "2", gridRow: "1", width: "36px", height: "30px", boxSizing: "border-box", fontSize: "14px", cursor: "pointer", backgroundColor: "#383b38", color: "#ffffff", fontWeight: "bold", borderRadius: "6px", padding: "6px 10px"}}]},
            illustration: {parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: () => {
                const filename = this.#eating ? "kuinuBlackMunching.gif" : "kuinuBlack.gif"
                const url = new URL("../../../../kuinuCore/resources/" + filename, import.meta.url).href
                return '<img data-pizza-flight-target src="' + url + '" alt="' + (this.#eating ? "Kuinu eating pizza" : "Hungry kuinu") + '" style="display:block;width:100%;height:220px;object-fit:contain">'
            }}},
            footer: {parent: "shell", className: "BasicInteractionComponent", style: [{when: {}, style: {display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", alignItems: "start", gap: "10px", borderTop: "1px solid #c4d4e2", paddingTop: "12px"}}]},
            actions: {parent: "footer", className: "BasicInteractionComponent", style: [{when: {}, style: {display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px", gridColumn: "1", gridRow: "1", minWidth: "0"}}]},
            ...Object.fromEntries(Object.entries({receivePizza: "Receive pizza", eatingCompleted: "Eating completed"}).map(([id, label]) => [id, {
                parent: "actions", className: "FabElement", parameters: {tag: "span", innerHTML: label},
                events: [{event: "click", function: async () => {
                    if (id === "eatingCompleted" && !this.#eating) return
                    const response = await this.#interactionComponent.intent2Owner({type: id, intent: {}})
                    if (response?.outcome === "failed" || (response?.outcome === "ignored" && response.context?.reason !== "guardRejected")) {
                        this.#message = "Action " + id + ": " + (response.context?.reason ?? response.outcome)
                        await this.#interactionComponent.refreshInteractionComponent("feedback")
                    }
                }}],
                style: [{when: {}, style: {padding: "8px 12px", fontSize: "14px", borderRadius: "8px", cursor: () => id === "eatingCompleted" && !this.#eating ? "default" : "pointer", backgroundColor: () => id === "eatingCompleted" && !this.#eating ? "#dddddd" : "#C7F000"}}]
            }])),
            feedback: {parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: () => this.#message}, style: [{when: {}, style: {fontSize: "14px", color: "#59452c", minHeight: "18px"}}]},
            status: {parent: "footer", className: "FabElement", parameters: {tag: "span",
                innerHTML: () => this.#eating ? "State · Eating" : "State · Idle"},
                style: [{when: {}, style: {fontWeight: "bold", padding: "8px 12px", backgroundColor: "#dce3d0", borderRadius: "4px", gridColumn: "2", gridRow: "1", justifySelf: "end", fontSize: "14px", textAlign: "right"}}]}
        }})
    })
    async #refreshActions() {
        for (const id of ["receivePizza", "eatingCompleted", "feedback"]) await this.#interactionComponent.refreshInteractionComponent(id)
    }
}
