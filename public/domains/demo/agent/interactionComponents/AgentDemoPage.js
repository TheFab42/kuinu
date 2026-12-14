import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class AgentDemoPage extends InteractionComponent {
    static declaration = {
        identity: {
            id: "AgentDemoPage",
            name: "Agent Demo Page",
            type: "InteractionComponent"
        },

        semantics: {description: "Coordinates manual pizza selection and natural-language interpretation and displays resulting responses.",  purpose: "Compose the prompt, pizza selector and result panels"},
        relations: {represents: ["kuinu.webPage.frameworkDocumentation:aiAgent","kuinu.pizza.pizzaRestaurant:menu","kuinu.webPage.frameworkDocumentation:kuinuProtocol"]},

        layer: {
            dataContract: {
                input: {value: {embedded: {dataType: "boolean", defaultValue: false}}, binding: {}, callback: {}}
            },
            ownership: {children: ["kuinu.demo.agent.PromptComponent","kuinu.demo.agent.PizzaSelector","kuinu.demo.agent.AgentResponseComponent","kuinu.demo.agent.ResultComponent"]},

            intentContract: {
                inbound: {
                    promptSubmitted: {},
                    pizzaRequested: {},
                    faubiTimeRequested: {},
                    setEmbedded: {parameters: {embedded: {dataType: "boolean"}}}
                },
                outbound: {
                    getPizzaOptions: {result: {dataType: "array", format: "object"}},
                    getSelectedPizza: {result: {dataType: "string", enum: ["Margherita", "Diavola", "Prosciutto", "Hawaii"]}},
                    selectPizza: {result: {dataType: "string", enum: ["Margherita", "Diavola", "Prosciutto", "Hawaii"]}},
                    toggleFaubiTime: {}, showResult: {}, showAgentResponse: {}
                }
            },

            intentMapping: ({
                inbound: {
                    promptSubmitted: [{action: "promptSubmitted"}],
                    pizzaRequested: [{action: "pizzaRequested"}],
                    faubiTimeRequested: [{action: "faubiTimeRequested"}],
                    setEmbedded: [{action: "setEmbedded"}]
                }
            }),

            dataModel: ({}),

            stateMachine: ({
                defaultState: "Default",

                rules: {Default: {definition: {id: 0, priority: 0}, actions: {
                    promptSubmitted: {interState: "Default", target: "Default", action: "Default_promptSubmitted"},
                    pizzaRequested: {interState: "Default", target: "Default", action: "Default_pizzaRequested"},
                    faubiTimeRequested: {interState: "Default", target: "Default", action: "Default_faubiTimeRequested"},
                    setEmbedded: {interState: "Default", target: "Default", action: "Default_setEmbedded"}
                }}}
            })
        }
    }
    #embedded = false
    #interactionComponent = this.defineInteractionComponent({
        layer: AgentDemoPage.declaration.identity.id,

        UIdefinition: () => ({
            default: {
                shell: {
                    parent: this, className: "BasicInteractionComponent", 
                    style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                        when: {breakpoint}, style: {display: "grid", gridTemplateColumns: breakpoint === "mobile" ? "minmax(0, 1fr)" : "repeat(2, minmax(0, 1fr))", gap: "12px", padding: () => this.#embedded ? "0" : breakpoint === "mobile" ? "12px" : "40px", width: "100%", minWidth: "0", maxWidth: () => this.#embedded ? "1000px" : "1200px", boxSizing: "border-box", margin: () => this.#embedded ? "0" : "auto", justifySelf: () => this.#embedded ? "start" : "center", alignItems: "start",
                        gridTemplateAreas: () => this.#embedded
                            ? breakpoint === "mobile" ? '"selector" "prompt" "response" "result"' : '"selector prompt" "selector response" "result result"'
                            : breakpoint === "mobile" ? '"eyebrow" "title" "intro" "selector" "prompt" "response" "result"' : '"eyebrow eyebrow" "title title" "intro intro" "selector prompt" "selector response" "result result"'}}))
                },
                eyebrow: {
                    parent: "shell", className: "FabElement", 
                    parameters: {tag: "span", innerHTML: "DEMO 01 - AGENTIC VS UI INTERACTION"},
                     style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: () => this.#embedded ? "none" : "block", gridArea: "eyebrow", color: "#68724c", fontSize: "12px", letterSpacing: "2px", margin: "6px"}}))
                    },
                title: {
                    parent: "shell", className: "FabElement",
                    parameters: {tag: "span", innerHTML: 'One protocol. Multiple ways to interact.<span class="kuinu-title-accent" aria-hidden="true"></span>'}, 
                    style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: () => this.#embedded ? "none" : "block", gridArea: "title", fontFamily: "var(--kuinu-page-font)", fontSize: "var(--kuinu-page-title-size)", fontWeight: "700", margin: "6px", color: "var(--kuinu-page-heading-color)"}}))
                },
                intro: {
                    parent: "shell", className: "FabElement", 
                    parameters: {tag: "span", innerHTML: "Explore how humans and AI agents interact with the same deterministic components."}, 
                    style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: () => this.#embedded ? "none" : "block", gridArea: "intro", fontFamily: "var(--kuinu-page-font)", fontSize: "var(--kuinu-page-flow-size)", color: "var(--kuinu-page-flow-color)", margin: "0 6px 18px"}}))
                },
                prompt: {
                    parent: "shell", className: "PromptComponent", domain: "kuinu.demo.agent", contractFulfillment: {value: {heading: "Ask the pizza agent", compact: true, fillHeight: false, guidance: "Ask about available pizzas or request a selection."}, binding: {}, callback: {}}, 
                    style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {gridArea: "prompt", minWidth: "0"}}))
                },
                selector: {
                    parent: "shell", className: "PizzaSelector", domain: "kuinu.demo.agent",
                    contractFulfillment: {value: {compact: false}}, 
                    style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {gridArea: "selector", height: "100%", minWidth: "0"}})), subscriptions: {outbound: ["getPizzaOptions", "getSelectedPizza", "selectPizza", "toggleFaubiTime"]}
                },
                agentResponse: {
                    parent: "shell", className: "AgentResponseComponent", domain: "kuinu.demo.agent", contractFulfillment: {value: {compact: true, fillHeight: false, heading: "Pizza agent response", initialMessage: "Ask me which pizzas are available, or choose one."}}, 
                    style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {gridArea: "response", minWidth: "0"}})), subscriptions: {outbound: ["showAgentResponse"]}
                },
                result: {
                    parent: "shell", 
                    className: "ResultComponent", domain: "kuinu.demo.agent", 
                    style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {gridArea: "result", minWidth: "0"}})), subscriptions: {outbound: ["showResult"]}
                }
            }
        }),

        actions: {
            Default_promptSubmitted: async ({prompt}) => await this.#interpret(prompt),
            Default_pizzaRequested: async ({pizza}) => await this.#show("manual", await this.#call("selectPizza", {pizza})),
            Default_faubiTimeRequested: async () => await this.#show("manual", await this.#call("toggleFaubiTime")),
            Default_setEmbedded: async ({embedded}) => {
                this.#embedded = embedded
                for (const id of ["shell", "eyebrow", "title", "intro"]) {
                    await this.#interactionComponent.refreshInteractionComponent(id)
                }
            }
        }
    })
    async #call(intentType, intent = {}) {
        return await this.#interactionComponent.sendIntent({recipient: this.#interactionComponent.getInteractionComponent("selector"), intentType, intent})
    }
    async #show(source, response, message) {
        await this.#interactionComponent.sendIntent({recipient: this.#interactionComponent.getInteractionComponent("result"), intentType: "showResult", intent: {source, response}})
        if (source === "simulated agent") {
            const answer = message ?? (response.outcome === "executed" ? "Pizza: " + response.result : "The request could not be completed: " + response.outcome)
            await this.#interactionComponent.sendIntent({recipient: this.#interactionComponent.getInteractionComponent("agentResponse"), intentType: "showAgentResponse", intent: {message: answer}})
        }
        return response
    }
    async #interpret(prompt) {
        const input = [{role: "user", content: prompt}]
        const trace = []
        const showMessage = async message => await this.#interactionComponent.sendIntent({
            recipient: this.#interactionComponent.getInteractionComponent("agentResponse"),
            intentType: "showAgentResponse", intent: {message}
        })
        await showMessage("Thinking...")
        try {
            for (let round = 0; round < 6; round++) {
                const http = await fetch(new URL("../apis/agent.php", import.meta.url), {
                    method: "POST", headers: {"Content-Type": "application/json"},
                    body: JSON.stringify({input})
                })
                const response = await http.json()
                if (!http.ok) throw new Error(response.error ?? "Agent request failed")
                if (response.status !== "completed" || !Array.isArray(response.output)) throw new Error("Incomplete agent response")
                input.push(...response.output)
                const calls = response.output.filter(item => item.type === "function_call")
                if (!calls.length) {
                    const message = response.output.filter(item => item.type === "message").flatMap(item => item.content ?? []).map(item => item.text ?? item.refusal ?? "").join("\n")
                    await this.#show("agent", trace)
                    await showMessage(message || "No text response received.")
                    return
                }
                for (const call of calls) {
                    if (!["getPizzaOptions", "getSelectedPizza", "selectPizza"].includes(call.name)) throw new Error("Unknown agent tool")
                    const args = JSON.parse(call.arguments)
                    if (call.name === "selectPizza" && !["Margherita", "Diavola", "Prosciutto", "Hawaii"].includes(args.pizza)) throw new Error("Invalid pizza")
                    const result = await this.#call(call.name, call.name === "selectPizza" ? {pizza: args.pizza} : {})
                    trace.push({intent: call.name, arguments: args, response: result})
                    await this.#show("agent", trace)
                    input.push({type: "function_call_output", call_id: call.call_id, output: JSON.stringify(result)})
                }
            }
            throw new Error("Agent reached its tool-call limit")
        } catch (error) {
            await showMessage("Agent error: " + error.message)
            await this.#show("agent", trace)
        }
    }
}
