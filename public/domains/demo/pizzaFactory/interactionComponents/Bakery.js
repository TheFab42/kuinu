import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class Bakery extends InteractionComponent {
    static declaration = {
        layer: "Bakery",
        semantics: {purpose: "Display bakery state and request available supplier actions"},
        intentContract: {
            inbound: {showBakeryState: {}},
            outbound: {createPizza: {}, bakePizza: {}, feedConsumer: {}}
        }
    }
    #state = "Idle"
    #actions = {Idle: "createPizza", PizzaCreated: "bakePizza", PizzaBaked: "feedConsumer"}
    #interactionComponent = this.defineInteractionComponent({
        layer: Bakery.declaration.layer,
        intentMapping: () => ({inbound: {showBakeryState: [{action: "showBakeryState"}]}}),
        dataModel: () => ({}),
        stateMachine: () => ({defaultState: "Default", rules: {
            Default: {definition: {id: 0, priority: 0}, actions: {
                showBakeryState: {action: async ({state}) => {
                    this.#state = state
                    for (const id of ["status", "createPizza", "bakePizza", "feedConsumer"]) {
                        await this.#interactionComponent.refreshInteractionComponent(id)
                    }
                }}
            }}
        }}),
        UIdefinition: () => ({default: {
            shell: {parent: this, className: "BasicInteractionComponent", style: [{style: {
                display: "grid", gap: "12px", padding: "20px", border: "2px solid #68724c",
                borderRadius: "18px", backgroundColor: "#fafaf5", color: "#252923"
            }}]},
            title: {parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: "The bakery"}},
            status: {parent: "shell", className: "FabElement", parameters: {tag: "span",
                innerHTML: () => ({Idle: "No pizza", PizzaCreated: "Pizza ready to bake", PizzaBaked: "Pizza ready to deliver"})[this.#state]},
                style: [{style: {fontWeight: "bold", padding: "12px"}}]},
            ...Object.fromEntries(Object.entries({createPizza: "Create pizza", bakePizza: "Bake pizza", feedConsumer: "Feed consumer"}).map(([id, label]) => [id, {
                parent: "shell", className: "FabElement",
                parameters: {tag: "button", innerHTML: () => (this.#actions[this.#state] === id ? "▶ " : "— ") + label},
                events: [{event: "click", function: async () => {
                    if (this.#actions[this.#state] !== id) return
                    await this.#interactionComponent.intent2Owner({type: id, intent: {}})
                }}],
                style: [{style: {padding: "10px", cursor: "pointer"}}]
            }]))
        }})
    })
}
