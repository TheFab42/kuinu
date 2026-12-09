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
                toggleFaubiTime: {}, showResult: {}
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
                shell: {parent: this, className: "BasicInteractionComponent", style: [{style: {display: "grid", gap: "20px", padding: "24px"}}]},
                title: {parent: "shell", className: "TextElement", contractFulfillment: {binding: {value: () => "Agent & Intent PoC"}}, style: [{style: {fontSize: "28px"}}]},
                prompt: {parent: "shell", className: "PromptComponent", domain: "kuinu.demo"},
                selector: {parent: "shell", className: "PizzaSelector", domain: "kuinu.demo", subscriptions: {outbound: ["getPizzaOptions", "getSelectedPizza", "selectPizza", "toggleFaubiTime"]}},
                result: {parent: "shell", className: "ResultComponent", domain: "kuinu.demo", subscriptions: {outbound: ["showResult"]}}
            }
        })
    })
    async #call(intentType, intent = {}) {
        return await this.#interactionComponent.sendIntent({recipient: this.#interactionComponent.getInteractionComponent("selector"), intentType, intent})
    }
    async #show(source, response, message) {
        await this.#interactionComponent.sendIntent({recipient: this.#interactionComponent.getInteractionComponent("result"), intentType: "showResult", intent: {source, message, response}})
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
