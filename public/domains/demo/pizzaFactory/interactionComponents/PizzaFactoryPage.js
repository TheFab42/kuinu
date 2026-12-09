import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class PizzaFactoryPage extends InteractionComponent {
    static declaration = {
        layer: "PizzaFactoryPage",
        semantics: {purpose: "Start independent pizza factory workflows"},
        intentContract: {inbound: {}, outbound: {startSupplier: {}, startConsumer: {}}}
    }
    #started = new Set()
    #starting = new Set()
    #interactionComponent = this.defineInteractionComponent({
        layer: PizzaFactoryPage.declaration.layer,
        intentMapping: () => ({inbound: {}}),
        dataModel: () => ({}),
        stateMachine: () => ({defaultState: "Default", rules: {Default: {definition: {id: 0, priority: 0}, actions: {}}}}),
        UIdefinition: () => ({default: {
            shell: {parent: this, className: "BasicInteractionComponent", style: [{when: {}, style: {display: "grid", gap: "12px", padding: "20px", backgroundColor: "#f4efe4"}}]},
            title: {parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: "▶ Main Orchestrator",}, style: [{when: {}, style: {fontSize: "24px", fontWeight: "bold"}}]},
            intro: {parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: "An unnecessarily sophisticated architecture for a very simple appetite."}},
            ...Object.fromEntries(Object.entries({startSupplier: "Supplier Orchestrator", startConsumer: "Consumer Orchestrator"}).flatMap(([id, label]) => [[id + "Container", {
                parent: "shell", className: "BasicInteractionComponent", style: [{when: {}, style: {display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", padding: "12px", border: "1px solid #d4cbb9", borderRadius: "12px", backgroundColor: "#F4EFE4"}}]
            }], [id + "Title", {
                parent: id + "Container", className: "FabElement", parameters: {tag: "span", innerHTML: "▶ " + label}
            }], [id, {
                parent: id + "Container", className: "FabElement", parameters: {tag: "button", innerHTML: () => this.#started.has(id) ? "Started" : this.#starting.has(id) ? "Starting…" : "Start"},
                events: [{event: "click", function: async () => {
                    if (this.#started.has(id) || this.#starting.has(id)) return
                    this.#starting.add(id)
                    try {
                        await this.#interactionComponent.refreshInteractionComponent(id)
                        const response = await this.#interactionComponent.intent2Owner({type: id, intent: {}})
                        if (response?.outcome === "executed") this.#started.add(id)
                    } finally {
                        this.#starting.delete(id)
                        await this.#interactionComponent.refreshInteractionComponent(id)
                    }
                }}],
                style: [{when: {}, style: {padding: "12px", backgroundColor: () => this.#started.has(id) || this.#starting.has(id) ? "#dddddd" : "#C7F000", cursor: () => this.#started.has(id) || this.#starting.has(id) ? "default" : "pointer", border: "0", borderRadius: "8px"}}]
            }]]))
        }})
    })
}
