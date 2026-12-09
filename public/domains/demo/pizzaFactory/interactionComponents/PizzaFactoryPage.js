import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class PizzaFactoryPage extends InteractionComponent {
    static declaration = {
        layer: "PizzaFactoryPage",
        semantics: {purpose: "Start independent pizza factory workflows"},
        intentContract: {inbound: {}, outbound: {startSupplier: {}, startConsumer: {}}}
    }
    #interactionComponent = this.defineInteractionComponent({
        layer: PizzaFactoryPage.declaration.layer,
        intentMapping: () => ({inbound: {}}),
        dataModel: () => ({}),
        stateMachine: () => ({defaultState: "Default", rules: {Default: {definition: {id: 0, priority: 0}, actions: {}}}}),
        UIdefinition: () => ({default: {
            shell: {parent: this, className: "BasicInteractionComponent", style: [{when: {}, style: {display: "grid", gap: "12px", padding: "20px", backgroundColor: "#f4efe4"}}]},
            title: {parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: "▶ Main Orchestrator",}, style: [{when: {}, style: {fontSize: "24px", fontWeight: "bold"}}]},
            intro: {parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: "An unnecessarily sophisticated architecture for a very simple appetite."}},
            ...Object.fromEntries(Object.entries({startSupplier: "▶ Supplier Orchestrator · Start", startConsumer: "▶ Consumer Orchestrator · Start"}).map(([id, label]) => [id, {
                parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: label},
                events: [{event: "click", function: async () => await this.#interactionComponent.intent2Owner({type: id, intent: {}})}],
                style: [{when: {}, style: {padding: "12px", backgroundColor: "#C7F000", cursor: "pointer"}}]
            }]))
        }})
    })
}
