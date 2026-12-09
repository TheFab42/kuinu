import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class AgentDemoPage extends InteractionComponent {
    static declaration = {
        layer: "AgentDemoPage",
        semantics: {purpose: "Compose the prompt, pizza selector and result panels"},
        intentContract: {
            inbound: {promptSubmitted: {}, pizzaRequested: {}, faubiTimeRequested: {}},
            outbound: {
                getPizzaOptions: {result: {dataType: "array", format: "object"}},
                getSelectedPizza: {result: {dataType: "string", enum: ["Margherita", "Diavola", "Prosciutto", "Hawaii"]}},
                selectPizza: {result: {dataType: "string", enum: ["Margherita", "Diavola", "Prosciutto", "Hawaii"]}},
                toggleFaubiTime: {}, showResult: {}, showAgentResponse: {}
            }
        }
    }
    #interactionComponent = this.defineInteractionComponent({
        layer: AgentDemoPage.declaration.layer,
        intentMapping: () => ({inbound: Object.fromEntries(["promptSubmitted", "pizzaRequested", "faubiTimeRequested"].map(action => [action, [{action}]]))}),
        dataModel: () => ({}),
        stateMachine: () => ({defaultState: "Default", rules: {Default: {definition: {id: 0, priority: 0}, actions: {
            promptSubmitted: {interState: "Default", target: "Default", action: async ({prompt}) => await this.#interpret(prompt)},
            pizzaRequested: {interState: "Default", target: "Default", action: async ({pizza}) => await this.#show("manual", await this.#call("selectPizza", {pizza}))},
            faubiTimeRequested: {interState: "Default", target: "Default", action: async () => await this.#show("manual", await this.#call("toggleFaubiTime"))}
        }}}}),
        UIdefinition: () => ({
            default: {
                shell: {parent: this, className: "BasicInteractionComponent", style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: "grid", gridTemplateColumns: breakpoint === "mobile" ? "minmax(0, 1fr)" : "repeat(2, minmax(0, 1fr))", gap: "20px", padding: "24px", maxWidth: "1100px", margin: "auto"}}))},
                title: {parent: "shell", className: "TextElement", contractFulfillment: {binding: {value: () => "Agent & Intent PoC"}}, style: [{style: {fontSize: "28px", fontWeight: "bold", gridColumn: "1 / -1"}}]},
                prompt: {parent: "shell", className: "PromptComponent", domain: "kuinu.demo"},
                selector: {parent: "shell", className: "PizzaSelector", domain: "kuinu.demo", subscriptions: {outbound: ["getPizzaOptions", "getSelectedPizza", "selectPizza", "toggleFaubiTime"]}},
                agentResponse: {parent: "shell", className: "AgentResponseComponent", domain: "kuinu.demo", subscriptions: {outbound: ["showAgentResponse"]}, style: [{style: {padding: "20px", border: "1px solid #aaa", borderRadius: "12px"}}]},
                result: {parent: "shell", className: "ResultComponent", domain: "kuinu.demo", subscriptions: {outbound: ["showResult"]}, style: [{style: {padding: "20px", border: "1px solid #aaa", borderRadius: "12px", minWidth: "0"}}]}
            }
        })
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
                const http = await fetch(new URL("../../apis/agent.php", import.meta.url), {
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
