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
        const options = await this.#call("getPizzaOptions")
        if (options.outcome !== "executed") return await this.#show("simulated agent", options)
        const choices = options.result.map(option => option.value).join(", ")
        const input = prompt.toLowerCase().trim()
        if (/what.*(selected|choose|chosen)|current selection/.test(input)) return await this.#show("simulated agent", await this.#call("getSelectedPizza"))
        if (/what.*pizza|which.*pizza|menu|options/.test(input)) return await this.#show("simulated agent", options, "Available: " + choices)
        if (/vegan/.test(input)) return await this.#show("simulated agent", options, "No vegan pizza is declared. Margherita contains mozzarella. Available: " + choices)
        const named = options.result.filter(option => input.includes(option.value.toLowerCase()))
        const semantic = options.result.filter(option => option.semantics.toLowerCase().split(/,\s*/).some(word => input.includes(word)))
        const matches = named.length ? named : semantic
        if (matches.length !== 1) return await this.#show("simulated agent", options, "Please be more specific. Available: " + choices)
        const response = await this.#call("selectPizza", {pizza: matches[0].value})
        return await this.#show("simulated agent", response, response.outcome === "ignored" ? "Selection is currently unavailable." : undefined)
    }
}
