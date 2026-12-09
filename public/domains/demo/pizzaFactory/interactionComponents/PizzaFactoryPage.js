import { InteractionComponent } from "kuinu/InteractionComponent.js"
import { inspectProtocol } from "../inspectProtocol.js"

export class PizzaFactoryPage extends InteractionComponent {
    static declaration = {
        layer: "PizzaFactoryPage",
        semantics: {purpose: "Start independent pizza factory workflows"},
        dataContract: {
            input: {value: {}, binding: {}, callback: {}},
            output: {value: {}, binding: {}, callback: {}}
        },
        settingsContract: {},
        intentContract: {inbound: {promptSubmitted: {}, showFactoryStatus: {}}, outbound: {showAgentResponse: {}, getFactoryState: {result: {dataType: "object"}}, createPizza: {result: {dataType: "object"}}, bakePizza: {result: {dataType: "object"}}, feedConsumer: {result: {dataType: "object"}},startSupplier: {}, startConsumer: {}, pause: {}, resume: {}}}
    }
    #paused = false
    #message = ""
    #started = new Set()
    #starting = new Set()
    #interactionComponent = this.defineInteractionComponent({
        layer: PizzaFactoryPage.declaration.layer,
        intentMapping: () => ({inbound: {promptSubmitted: [{action: "promptSubmitted"}], showFactoryStatus: [{action: "showFactoryStatus"}]}}),
        dataModel: () => ({}),
        stateMachine: () => ({defaultState: "Default", rules: {Default: {definition: {id: 0, priority: 0}, actions: {
            promptSubmitted: {action: async ({prompt}) => await this.#interpret(prompt)},
            showFactoryStatus: {action: async ({state, message, supplierStarted, consumerStarted}) => {
                this.#paused = state === "Paused"
                this.#message = message
                this.#started = new Set([...(supplierStarted ? ["startSupplier"] : []), ...(consumerStarted ? ["startConsumer"] : [])])
                for (const id of ["lifecycle", "pause", "resume", "message", "startSupplierContainer", "startConsumerContainer", "startSupplier", "startConsumer"]) await this.#interactionComponent.refreshInteractionComponent(id)
            }}
        }}}}),
        UIdefinition: () => ({default: {
            shell: {parent: this, className: "BasicInteractionComponent", style: [{when: {}, style: {display: "grid", gap: "12px", padding: "20px", backgroundColor: "#f4efe4"}}]},
            prompt: {parent: "shell", className: "PromptComponent", domain: "kuinu.demo"},
            agentResponse: {parent: "shell", className: "AgentResponseComponent", domain: "kuinu.demo", subscriptions: {outbound: ["showAgentResponse"]}},
            orchestratorHeader: {parent: "shell", className: "BasicInteractionComponent", style: [{when: {}, style: {display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "8px", minWidth: "0"}}]},
            orchestratorProtocolCode: {parent: "orchestratorHeader", className: "FabElement", parameters: {tag: "span", innerHTML: "&lt;/&gt; Orchestrator"}, events: [{event: "click", function: async () => {await inspectProtocol(new URL("../orchestrators/PizzaFactoryOrchestrator.js", import.meta.url))
            }}], style: [{when: {}, style: {display: "inline-flex", alignItems: "center", order: "1", flexShrink: "0", cursor: "pointer", backgroundColor: "#E7F0F8", border: "1px solid #c4d4e2", borderRadius: "6px", padding: "6px 10px"}}]},
            protocolCode: {parent: "orchestratorHeader", className: "FabElement", parameters: {tag: "span", innerHTML: "&lt;/&gt; IC Protocol"}, events: [{event: "click", function: async () => {await inspectProtocol(new URL(import.meta.url))
            }}], style: [{when: {}, style: {display: "inline-flex", alignItems: "center", order: "1", flexShrink: "0", cursor: "pointer", backgroundColor: "#E7F0F8", border: "1px solid #c4d4e2", borderRadius: "6px", padding: "6px 10px"}}]},
            title: {parent: "orchestratorHeader", className: "FabElement", parameters: {tag: "span", innerHTML: '<span style="display:inline-block;background:#91ad00;color:white;border-radius:6px;padding:4px 8px">▶</span> Main Orchestrator',}, style: [{when: {}, style: {fontSize: "24px", fontWeight: "bold"}}]},
            lifecycle: {parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: () => this.#paused ? "STATE · Paused" : "STATE · Started"}},
            ...Object.fromEntries(["pause", "resume"].map(id => [id, {
                parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: id === "pause" ? "Pause" : "Resume"},
                events: [{event: "click", function: async () => {
                    if (this.#paused !== (id === "resume")) return
                    await this.#interactionComponent.intent2Owner({type: id, intent: {}})
                }}],
                style: [{when: {}, style: {padding: "8px", textAlign: "center", cursor: "pointer", borderRadius: "8px", backgroundColor: () => this.#paused === (id === "resume") ? "#C7F000" : "#dddddd"}}]
            }])),
            message: {parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: () => this.#message}, style: [{when: {}, style: {color: "#59452c", fontWeight: "bold"}}]},
            intro: {parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: "An unnecessarily sophisticated architecture for a very simple appetite."}},
            ...Object.fromEntries(Object.entries({startSupplier: "Supplier Orchestrator", startConsumer: "Consumer Orchestrator"}).flatMap(([id, label]) => [[id + "Container", {
                parent: "shell", className: "FabElement", parameters: {tag: "div", visible: () => !this.#started.has(id)}, style: [{when: {}, style: {display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", padding: "12px", border: "1px solid #d4cbb9", borderRadius: "12px", backgroundColor: "#F4EFE4"}}]
            }], [id + "Title", {
                parent: id + "Container", className: "FabElement", parameters: {tag: "span", visible: () => !this.#started.has(id), innerHTML: '<span style="display:inline-block;background:#91ad00;color:white;border-radius:6px;padding:4px 8px">▶</span> ' + label}
            }], [id, {
                parent: id + "Container", className: "FabElement", parameters: {tag: "span", innerHTML: () => this.#started.has(id) ? "Started" : this.#starting.has(id) ? "Starting…" : "Start"},
                events: [{event: "click", function: async () => {
                    if (this.#paused || this.#started.has(id) || this.#starting.has(id)) return
                    this.#starting.add(id)
                    try {
                        await this.#interactionComponent.refreshInteractionComponent(id)
                        await this.#interactionComponent.intent2Owner({type: id, intent: {}})
                    } finally {
                        this.#starting.delete(id)
                        await this.#interactionComponent.refreshInteractionComponent(id)
                    }
                }}],
                style: [{when: {}, style: {padding: "12px", backgroundColor: () => this.#paused || this.#started.has(id) || this.#starting.has(id) ? "#dddddd" : "#C7F000", cursor: () => this.#paused || this.#started.has(id) || this.#starting.has(id) ? "default" : "pointer", border: "0", borderRadius: "8px"}}]
            }]]))
        }})
    })
    #agentBusy = false
    async #interpret(prompt) {
        if (this.#agentBusy || typeof prompt !== "string" || !prompt.trim()) return
        this.#agentBusy = true
        const input = [{role: "user", content: prompt}]
        const showMessage = async message => await this.#interactionComponent.sendIntent({
            recipient: this.#interactionComponent.getInteractionComponent("agentResponse"),
            intentType: "showAgentResponse", intent: {message}
        })
        try {
            await showMessage("Thinking...")
            for (let round = 0; round < 10; round++) {
                const http = await fetch(new URL("../../apis/agent.php", import.meta.url), {
                    method: "POST", headers: {"Content-Type": "application/json"},
                    body: JSON.stringify({demo: "pizzaFactory", input})
                })
                const response = await http.json()
                if (!http.ok) throw new Error(response.error ?? "Agent request failed")
                if (response.status !== "completed" || !Array.isArray(response.output)) throw new Error("Incomplete agent response")
                input.push(...response.output)
                const calls = response.output.filter(item => item.type === "function_call")
                if (!calls.length) {
                    const message = response.output.filter(item => item.type === "message").flatMap(item => item.content ?? []).map(item => item.text ?? item.refusal ?? "").join("\n")
                    await showMessage(message || "No text response received.")
                    return
                }
                for (const call of calls) {
                    if (!["getFactoryState", "startSupplier", "startConsumer", "pause", "resume", "createPizza", "bakePizza", "feedConsumer"].includes(call.name)) throw new Error("Unknown agent tool")
                    const args = JSON.parse(call.arguments)
                    if (Object.keys(args).length) throw new Error("Unexpected tool arguments")
                    const result = await this.#interactionComponent.intent2Owner({type: call.name, intent: {}})
                    input.push({type: "function_call_output", call_id: call.call_id, output: JSON.stringify(result ?? {outcome: "unknown", message: "No intent response received"})})
                }
            }
            throw new Error("Agent reached its tool-call limit")
        } catch (error) {
            await showMessage("Agent error: " + error.message)
        } finally {
            this.#agentBusy = false
        }
    }
}
