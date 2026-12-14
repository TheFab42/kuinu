import {InteractionComponent} from "kuinu/InteractionComponent.js"
import {demoShell, demoPanelStyle, escapeDemo} from "./OrchestratorDemoUI.js"

// Actual IC instance that simulates the API boundary. No HTTP calls.
export class OrdersAPIIC extends InteractionComponent {
    static declaration = {
        identity: {
            id: "OrdersAPIIC",
            name: "Orders APIIC",
            type: "InteractionComponent"
        },

        semantics: {description: "Generates local random order batches and displays the latest response; makes no HTTP calls.",  purpose: "Generate random pizza order batches with unique IDs through simulated protocol responses"},
        relations: {represents: ["kuinu.webPage.frameworkDocumentation:apiBoundary","kuinu.webPage.frameworkDocumentation:orderProcessing"]},

        layer: {
            dataContract: {input: {value: {}, binding: {}, callback: {}}, output: {value: {}, binding: {}, callback: {}}},
            intentContract: {inbound: {getOrders: {result: {dataType: "array"}}, resetOrdersAPI: {}}, outbound: {}},

            intentMapping: ({
                inbound: {getOrders: [{action: "getOrders"}], resetOrdersAPI: [{action: "resetOrdersAPI"}]}
            }),

            stateMachine: ({
                defaultState: "Ready",

                rules: {
                    Ready: {definition: {id: 0, priority: 0}, actions: {
                        getOrders: {action: "Ready_getOrders"},
                        resetOrdersAPI: {action: "Ready_resetOrdersAPI"}
                    }}
                }
            })
        }
    }
    #count = 0
    #nextOrderId = 0
    #latestOrders = []
    #interactionComponent = this.defineInteractionComponent({
        layer: OrdersAPIIC.declaration.identity.id,

        UIdefinition: () => ({default: {
            status: {parent: this, className: "FabElement", parameters: {tag: "span", innerHTML: () =>
                demoShell("api", "Orders API · simulated service",
                    "<div style='font-size:11px'>Latest getOrders() response (" + this.#count + " orders; no external service):</div>" +
                    "<pre style='white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px;max-height:260px;overflow:auto;margin:0'>" +
                    escapeDemo(this.#latestOrders.length ? JSON.stringify(this.#latestOrders, null, 2) : "No response yet") + "</pre>", "", "Ready")
            }, style: demoPanelStyle}
        }}),

        actions: {
            Ready_getOrders: async () => {
                const pizzaTypes = ["Margherita", "Diavola", "Hawaii", "Prosciutto"]
                const numberOfOrders = 1 + Math.floor(Math.random() * 4)
                const orders = Array.from({length: numberOfOrders}, () => ({
                    id: this.#nextOrderId++,
                    pizza: pizzaTypes[Math.floor(Math.random() * pizzaTypes.length)],
                    done: false
                }))
                this.#latestOrders = orders.map(order => ({...order}))
                this.#count = orders.length
                await this.#interactionComponent.refreshInteractionComponent("status")
                return orders
            },

            Ready_resetOrdersAPI: async () => {
                this.#count = 0
                this.#nextOrderId = 0
                this.#latestOrders = []
                await this.#interactionComponent.refreshInteractionComponent("status")
            }
        }
    })
}
