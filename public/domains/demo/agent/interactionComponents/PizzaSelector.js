import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class PizzaSelector extends InteractionComponent {
    static declaration = {
        layer: "PizzaSelector",
        semantics: {purpose: "Select pizza and expose available options"},
        intentContract: {inbound: {
            getPizzaOptions: {result: {dataType: "array", format: "object"}},
            getSelectedPizza: {result: {dataType: "string", enum: ["Margherita", "Diavola", "Prosciutto", "Hawaii"]}},
            selectPizza: {result: {dataType: "string", enum: ["Margherita", "Diavola", "Prosciutto", "Hawaii"]}},
            toggleFaubiTime: {}
        }, outbound: {pizzaRequested: {}, faubiTimeRequested: {}}}
    }
    #options = [
        {value: "Margherita", semantics: "Vegetarian, tomato, mozzarella"},
        {value: "Diavola", semantics: "Spicy, salami"},
        {value: "Prosciutto", semantics: "Ham, mild"},
        {value: "Hawaii", semantics: "Ham, pineapple, sweet"}
    ]
    #selected = "Margherita"
    #interactionComponent = this.defineInteractionComponent({
        layer: PizzaSelector.declaration.layer,
        intentMapping: () => ({inbound: Object.fromEntries(["getPizzaOptions", "getSelectedPizza", "selectPizza", "toggleFaubiTime"].map(action => [action, [{action}]]))}),
        dataModel: () => ({}),
        stateMachine: () => ({
            defaultState: "Available",
            rules: {
                Available: {definition: {id: 0, priority: 0}, actions: {
                    ...this.#queries("Available"),
                    selectPizza: {interState: "Available", target: "Available", action: async ({pizza}) => {
                        if (!this.#options.some(option => option.value === pizza)) throw new Error("Unknown pizza")
                        this.#selected = pizza
                        await this.#interactionComponent.refreshInteractionComponent("selection")
                        return pizza
                    }},
                    toggleFaubiTime: {interState: "FaubiTime", target: "FaubiTime", action: () => "FaubiTime"}
                }},
                FaubiTime: {definition: {id: 1, priority: 0}, actions: {
                    ...this.#queries("FaubiTime"),
                    toggleFaubiTime: {interState: "Available", target: "Available", action: () => "Available"}
                }}
            }
        }),
        UIdefinition: () => ({default: {
            shell: {parent: this, className: "BasicInteractionComponent", style: [{style: {padding: "20px", border: "1px solid #aaa", borderRadius: "12px"}}]},
            selection: {parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: () => "Selected: " + this.#selected}, style: [{style: {display: "block", fontWeight: "bold", marginBottom: "12px"}}]},
            ...Object.fromEntries(this.#options.map(option => [option.value, {
                parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: option.value},
                events: [{event: "click", function: () => this.#interactionComponent.intent2Owner({type: "pizzaRequested", intent: {pizza: option.value}})}],
                style: [{when: {breakpoint: "screen"}, style: {display: "inline-block", padding: "12px", cursor: "pointer", border: "1px solid #888", borderRadius: "8px", margin: "4px"}}]
            }])),
            faubi: {parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: "Toggle FaubiTime"},
                events: [{event: "click", function: () => this.#interactionComponent.intent2Owner({type: "faubiTimeRequested", intent: {}})}],
                style: [{when: {breakpoint: "screen"}, style: {display: "block", cursor: "pointer", padding: "12px"}}]}
        }})
    })
    #queries(state) {
        return {
            getPizzaOptions: {interState: state, target: state, action: () => this.#options.map(option => ({...option}))},
            getSelectedPizza: {interState: state, target: state, action: () => this.#selected}
        }
    }
}
