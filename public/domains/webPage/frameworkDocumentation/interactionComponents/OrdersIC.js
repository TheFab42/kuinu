import {InteractionComponent} from "kuinu/InteractionComponent.js"
import {demoButton, demoPanelStyle, demoShell, requireExecuted} from "./OrchestratorDemoUI.js"

export class OrdersIC extends InteractionComponent {
    static declaration = {
        identity: {
            id: "OrdersIC",
            name: "Orders IC",
            type: "InteractionComponent"
        },

        semantics: {description: "Displays contract-supplied orders, controls selection and marks completed orders.",  purpose: "Display input-contract orders, own selection and emit orderSelected to the coordinator"},
        relations: {represents: ["kuinu.webPage.frameworkDocumentation:orderProcessing"]},

        layer: {
            dataContract: {
                input: {value: {orders: {dataType: "array"}}, binding: {}, callback: {}},
                output: {value: {}, binding: {}, callback: {}}
            },

            intentContract: {
                inbound: {displayOrders: {}, enableSelection: {}, disableSelection: {}, markOrderCompleted: {parameters: {id: {dataType: "number"}}}, resetOrders: {}},
                outbound: {orderSelected: {parameters: {id: {dataType: "number"}}}}
            },

            intentMapping: ({
                inbound: {
                    displayOrders: [{action: "displayOrders"}], enableSelection: [{action: "enableSelection"}],
                    disableSelection: [{action: "disableSelection"}], markOrderCompleted: [{action: "markOrderCompleted"}],
                    resetOrders: [{action: "resetOrders"}]
                }
            }),

            dataModel: ({
                orders: {dataType: "array", resolve: [{method: "value", source: "orders"}]}
            }),

            stateMachine: ({
                defaultState: "Disabled",

                rules: {
                    Disabled: {definition: {id: 0, priority: 0}, actions: {
                        displayOrders: {action: "Disabled_displayOrders"},
                        enableSelection: {target: "Enabled", action: "Disabled_enableSelection"},
                        disableSelection: {action: "Disabled_disableSelection"},
                        markOrderCompleted: {action: "Disabled_markOrderCompleted"},
                        resetOrders: {action: "Disabled_resetOrders"}
                    }},
                    Enabled: {definition: {id: 1, priority: 0}, actions: {
                        selectOrder: {guard: "Enabled_selectOrder_guard",
                            action: "Enabled_selectOrder"
                        },
                        disableSelection: {target: "Disabled", action: "Enabled_disableSelection"},
                        enableSelection: {action: "Enabled_enableSelection"},
                        displayOrders: {action: "Enabled_displayOrders"},
                        markOrderCompleted: {action: "Enabled_markOrderCompleted"},
                        resetOrders: {target: "Disabled", action: "Enabled_resetOrders"}
                    }}
                }
            })
        }
    }
    #orders = []
    #displayed = false
    #enabled = false
    #selected = null
    #interactionComponent = this.defineInteractionComponent({
        layer: OrdersIC.declaration.identity.id,

        UIdefinition: () => ({default: {
            orders: {parent: this, className: "FabElement", parameters: {tag: "span", innerHTML: () => {
                const controls = this.#displayed ? this.#orders.map(order =>
                    demoButton("selectOrder", (order.done ? "✓ " : this.#selected === order.id ? "▸ " : "") + order.pizza,
                        this.#enabled && !order.done, 'data-order="' + order.id + '" data-status="' +
                        (order.done ? "completed" : this.#selected === order.id ? "selected" : "available") + '" aria-pressed="' +
                        (this.#selected === order.id) + '"', true)
                ).join(" ") : "<span style='font-size:12px'>Waiting for contract fulfillment</span>"
                return demoShell("interactionComponent", "Orders IC", controls, "",
                    this.#displayed ? this.#orders.filter(order => order.done).length + "/" + this.#orders.length + " completed" : "Idle")
            }}, events: [{event: "click", function: async event => {
                const button = event.target.closest("button[data-demo-action=selectOrder]")
                if (!button || button.disabled) return
                const response = await this.#interactionComponent.stateChange({
                    action: "selectOrder", args: {id: Number(button.dataset.order)}, response: true
                })
                if (response.outcome !== "executed") console.warn("OrdersIC | selection rejected", response)
            }}], style: demoPanelStyle}
        }}),

        actions: {
            Disabled_displayOrders: async () => {
                await this.#syncOrders()
            },

            Disabled_enableSelection: async () => {this.#enabled = true; await this.#redraw()},
            Disabled_disableSelection: async () => {},
            Disabled_markOrderCompleted: async ({id}) => await this.#mark(id),
            Disabled_resetOrders: async () => await this.#reset(),

            Enabled_selectOrder: async ({id}) => {
                requireExecuted(await this.#interactionComponent.intent2Owner({type: "orderSelected", intent: {id}}), "Select order")
                this.#selected = id
                await this.#redraw()
            },

            Enabled_disableSelection: async () => {this.#enabled = false; await this.#redraw()},
            Enabled_enableSelection: async () => {},
            Enabled_displayOrders: async () => await this.#syncOrders(),
            Enabled_markOrderCompleted: async ({id}) => await this.#mark(id),
            Enabled_resetOrders: async () => await this.#reset()
        },

        guards: {
            Enabled_selectOrder_guard: ({id}) => this.#displayed && this.#orders.some(order => order.id === id && !order.done)
        }
    })
    async #syncOrders() {
        const incoming = await this.#interactionComponent.data("orders")
        if (!Array.isArray(incoming)) throw new Error("OrdersIC | expected order array")
        const existingIds = new Set(this.#orders.map(order => order.id))
        for (const order of incoming) {
            if (!existingIds.has(order.id)) {
                this.#orders.push({...order})
                existingIds.add(order.id)
            }
        }
        this.#displayed = true
        await this.#redraw()
    }
    async #mark(id) {
        const order = this.#orders.find(item => item.id === id)
        if (!order || order.done) throw new Error("OrdersIC | cannot complete unknown or already completed order " + id)
        order.done = true
        if (this.#selected === id) this.#selected = null
        await this.#redraw()
    }
    async #reset() {
        this.#orders = []
        this.#selected = null
        this.#displayed = false
        this.#enabled = false
        await this.#redraw()
    }
    async #redraw() {await this.#interactionComponent.refreshInteractionComponent("orders")}
}
