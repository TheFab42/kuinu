import {InteractionComponent} from "kuinu/InteractionComponent.js"
import {demoButton, demoPanelStyle, demoShell, requireExecuted} from "./OrchestratorDemoUI.js"

export class OrdersIC extends InteractionComponent {
    static declaration = {
        layer: "OrdersIC",
        semantics: {description: "Displays contract-supplied orders, controls selection and marks completed orders.", concepts: ["kuinu.webPage.frameworkDocumentation:orderProcessing"], purpose: "Display input-contract orders, own selection and emit orderSelected to the coordinator"},
        dataContract: {
            input: {value: {orders: {dataType: "array"}}, binding: {}, callback: {}},
            output: {value: {}, binding: {}, callback: {}}
        },
        intentContract: {
            inbound: {displayOrders: {}, enableSelection: {}, disableSelection: {}, markOrderCompleted: {parameters: {id: {dataType: "number"}}}, resetOrders: {}},
            outbound: {orderSelected: {parameters: {id: {dataType: "number"}}}}
        }
    }
    #orders = []
    #displayed = false
    #enabled = false
    #selected = null
    #interactionComponent = this.defineInteractionComponent({
        layer: OrdersIC.declaration.layer,
        dataModel: () => ({orders: {dataType: "array", resolve: [{method: "value", source: "orders"}]}}),
        intentMapping: () => ({inbound: {
            displayOrders: [{action: "displayOrders"}], enableSelection: [{action: "enableSelection"}],
            disableSelection: [{action: "disableSelection"}], markOrderCompleted: [{action: "markOrderCompleted"}],
            resetOrders: [{action: "resetOrders"}]
        }}),
        stateMachine: () => ({defaultState: "Disabled", rules: {
            Disabled: {definition: {id: 0, priority: 0}, actions: {
                displayOrders: {action: async () => {
                    await this.#syncOrders()
                }},
                enableSelection: {target: "Enabled", action: async () => {this.#enabled = true; await this.#redraw()}},
                disableSelection: {action: async () => {}},
                markOrderCompleted: {action: async ({id}) => await this.#mark(id)},
                resetOrders: {action: async () => await this.#reset()}
            }},
            Enabled: {definition: {id: 1, priority: 0}, actions: {
                selectOrder: {guard: ({id}) => this.#displayed && this.#orders.some(order => order.id === id && !order.done),
                    action: async ({id}) => {
                        requireExecuted(await this.#interactionComponent.intent2Owner({type: "orderSelected", intent: {id}}), "Select order")
                        this.#selected = id
                        await this.#redraw()
                    }
                },
                disableSelection: {target: "Disabled", action: async () => {this.#enabled = false; await this.#redraw()}},
                enableSelection: {action: async () => {}},
                displayOrders: {action: async () => await this.#syncOrders()},
                markOrderCompleted: {action: async ({id}) => await this.#mark(id)},
                resetOrders: {target: "Disabled", action: async () => await this.#reset()}
            }}
        }}),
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
        }})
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
