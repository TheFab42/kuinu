import {InteractionComponent} from "kuinu/InteractionComponent.js"
import {demoShell, demoPanelStyle} from "./OrchestratorDemoUI.js"

// Actual IC instance that simulates the API boundary. No HTTP calls.
export class OrdersAPIIC extends InteractionComponent {
    static declaration = {
        layer: "OrdersAPIIC",
        semantics: {purpose: "Provide deterministic mock getOrders request and response through protocol intents"},
        dataContract: {input: {value: {}, binding: {}, callback: {}}, output: {value: {}, binding: {}, callback: {}}},
        intentContract: {inbound: {getOrders: {result: {dataType: "array"}}, resetOrdersAPI: {}}, outbound: {}}
    }
    #count = 0
    #interactionComponent = this.defineInteractionComponent({
        layer: OrdersAPIIC.declaration.layer,
        intentMapping: () => ({inbound: {getOrders: [{action: "getOrders"}], resetOrdersAPI: [{action: "resetOrdersAPI"}]}}),
        stateMachine: () => ({defaultState: "Ready", rules: {
            Ready: {definition: {id: 0, priority: 0}, actions: {
                getOrders: {action: async () => {
                    const orders = ["Margherita", "Diavola", "Hawaii", "Prosciutto"].map((pizza, id) => ({id, pizza, done: false}))
                    this.#count = orders.length
                    await this.#interactionComponent.refreshInteractionComponent("status")
                    return orders
                }},
                resetOrdersAPI: {action: async () => {
                    this.#count = 0
                    await this.#interactionComponent.refreshInteractionComponent("status")
                }}
            }}
        }}),
        UIdefinition: () => ({default: {
            status: {parent: this, className: "FabElement", parameters: {tag: "span", innerHTML: () =>
                demoShell("api", "Orders API · simulated service", "<div style='font-size:12px'>getOrders(): " + this.#count + " orders returned. No external service.</div>", "", "Ready")
            }, style: demoPanelStyle}
        }})
    })
}
