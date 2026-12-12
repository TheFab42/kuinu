import {InteractionComponent} from "kuinu/InteractionComponent.js"
import {demoButton, demoShell, demoPanelStyle, escapeDemo, requireExecuted} from "./OrchestratorDemoUI.js"

// Owns coordination, never reaches into a sibling's private state.
export class OrderProcessingIC extends InteractionComponent {
    static declaration = {
        layer: "OrderProcessingIC",
        semantics: {purpose: "Coordinate simulated orders API, orders, pizza production and independent consumer through intents"},
        dataContract: {input: {value: {}, binding: {}, callback: {}}, output: {value: {}, binding: {}, callback: {}}},
        intentContract: {
            inbound: {
                openWorkflow: {}, closeWorkflow: {}, resetWorkflow: {},
                orderSelected: {parameters: {id: {dataType: "number"}}},
                pizzaProduced: {parameters: {id: {dataType: "number"}, pizza: {dataType: "string"}}},
                pizzaEaten: {parameters: {id: {dataType: "number"}, pizza: {dataType: "string"}}}
            },
            outbound: {
                getOrders: {result: {dataType: "array"}}, resetOrdersAPI: {},
                displayOrders: {}, enableSelection: {}, disableSelection: {},
                markOrderCompleted: {parameters: {id: {dataType: "number"}}}, resetOrders: {},
                startProduction: {parameters: {id: {dataType: "number"}, pizza: {dataType: "string"}}}, resetProduction: {},
                receivePizza: {parameters: {id: {dataType: "number"}, pizza: {dataType: "string"}}}, resetConsumer: {},
                exampleObserved: {action: {dataType: "string"}, previous: {dataType: "string"}, next: {dataType: "string"}}
            }
        }
    }
    #open = false
    #loaded = false
    #displayed = false
    #producing = false
    #consumerVisible = false
    #productionVisible = false
    #selected = null
    #activeOrder = null
    #orders = []
    #activity = []
    #interactionComponent = this.defineInteractionComponent({
        layer: OrderProcessingIC.declaration.layer,
        intentMapping: () => ({inbound: {
            openWorkflow: [{action: "openWorkflow"}], closeWorkflow: [{action: "closeWorkflow"}],
            resetWorkflow: [{action: "resetWorkflow"}], orderSelected: [{action: "selectOrder"}],
            pizzaProduced: [{action: "productionCompleted"}], pizzaEaten: [{action: "consumptionObserved"}]
        }}),
        stateMachine: () => ({defaultState: "Closed", rules: {
            Closed: {definition: {id: 0, priority: 0}, actions: {
                openWorkflow: {target: "Open", action: async () => {
                    this.#open = true
                    if (this.#displayed && !this.#producing) await this.#send("orders", "OrdersIC", "enableSelection")
                    await this.#redraw()
                }},
                resetWorkflow: {action: async () => await this.#reset()},
                productionCompleted: {action: async order => await this.#complete(order)},
                consumptionObserved: {action: async order => await this.#consumed(order)}
            }},
            Open: {definition: {id: 1, priority: 0}, actions: {
                closeWorkflow: {target: "Closed", action: async () => {
                    this.#open = false
                    if (this.#displayed) await this.#send("orders", "OrdersIC", "disableSelection")
                    await this.#redraw()
                }},
                checkOrders: {guard: () => !this.#loaded && !this.#producing, action: async () => {
                    const orders = requireExecuted(await this.#send("api", "OrdersAPIIC", "getOrders"), "getOrders")
                    if (!Array.isArray(orders)) throw new Error("OrderProcessingIC | API did not return orders")
                    this.#orders.splice(0, this.#orders.length, ...orders.map(order => ({...order})))
                    this.#loaded = true
                    await this.#redraw()
                    await this.#observe("getOrders request → executed", "Idle", "Orders loaded")
                }},
                displayOrders: {guard: () => this.#loaded && !this.#displayed, action: async () => {
                    requireExecuted(await this.#send("orders", "OrdersIC", "displayOrders"), "Display orders")
                    requireExecuted(await this.#send("orders", "OrdersIC", "enableSelection"), "Enable selection")
                    this.#displayed = true
                    await this.#redraw()
                    await this.#observe("displayOrders request → executed", "Orders loaded", "Orders displayed")
                }},
                selectOrder: {guard: ({id}) => this.#displayed && !this.#producing && this.#orders.some(order => order.id === id && !order.done),
                    action: async ({id}) => {
                        this.#selected = id
                        await this.#redraw()
                        await this.#observe("orderSelected intent → executed", "Orders displayed", "Order " + id + " selected")
                    }
                },
                bakePizza: {guard: () => this.#displayed && !this.#producing && this.#orders.some(order => order.id === this.#selected && !order.done),
                    action: async () => {
                        const order = this.#orders.find(item => item.id === this.#selected)
                        this.#activeOrder = {id: order.id, pizza: order.pizza}
                        this.#producing = true
                        this.#productionVisible = true
                        try {
                            requireExecuted(await this.#send("orders", "OrdersIC", "disableSelection"), "Disable selection")
                            requireExecuted(await this.#send("production", "PizzaProductionIC", "startProduction", this.#activeOrder), "Start production")
                            await this.#redraw()
                            await this.#observe("startProduction intent → executed", "Idle", "Creating")
                        } catch (error) {
                            this.#producing = false
                            this.#activeOrder = null
                            if (this.#open) await this.#send("orders", "OrdersIC", "enableSelection")
                            throw error
                        }
                    }
                },
                resetWorkflow: {target: "Closed", action: async () => await this.#reset()},
                productionCompleted: {action: async order => await this.#complete(order)},
                consumptionObserved: {action: async order => await this.#consumed(order)}
            }}
        }}),
        UIdefinition: () => ({default: {
            heading: {parent: this, className: "FabElement", parameters: {tag: "span", innerHTML: () => demoShell(
                "orchestrator", "Order Processing · simulated orchestrator", "",
                demoButton("checkOrders", "Check orders", this.#open && !this.#loaded) +
                demoButton("displayOrders", "Display orders", this.#open && this.#loaded && !this.#displayed) +
                demoButton("bakePizza", "Bake pizza", this.#open && this.#displayed && !this.#producing && this.#selected !== null),
                this.#producing ? "Producing" : this.#displayed ? "Orders displayed" : this.#loaded ? "Orders loaded" : this.#open ? "Open" : "Closed"
            )}, events: [{event: "click", function: async event => {
                const button = event.target.closest("button[data-demo-action]")
                if (!button || button.disabled) return
                const response = await this.#interactionComponent.stateChange({action: button.dataset.demoAction, response: true})
                if (response.outcome !== "executed") {
                    this.#activity.push(button.dataset.demoAction + " → " + response.outcome + " (" + (response.context?.reason ?? "unknown") + ")")
                    await this.#interactionComponent.refreshInteractionComponent("activity")
                }
            }}], style: demoPanelStyle},
            stages: {parent: this, className: "BasicInteractionComponent", style: [
                {when: {breakpoint: "screen"}, style: {display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", alignItems: "start", gap: "7px", width: "100%", minWidth: "0"}},
                {when: {breakpoint: "laptop"}, style: {display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: "7px", width: "100%", minWidth: "0"}},
                {when: {breakpoint: "mobile"}, style: {display: "grid", gridTemplateColumns: "minmax(0,1fr)", gap: "7px", width: "100%", minWidth: "0"}}
            ]},
            api: {parent: "stages", className: "OrdersAPIIC",
                subscriptions: {outbound: [{intentType: "getOrders", sourceLayer: "OrderProcessingIC", targetLayer: "OrdersAPIIC"}, {intentType: "resetOrdersAPI", sourceLayer: "OrderProcessingIC", targetLayer: "OrdersAPIIC"}]},
                style: [{when: {}, style: {display: () => this.#loaded ? "grid" : "none", minWidth: "0"}}]},
            orders: {parent: "stages", className: "OrdersIC",
                subscriptions: {outbound: ["displayOrders", "enableSelection", "disableSelection", "markOrderCompleted", "resetOrders"].map(intentType => ({intentType, sourceLayer: "OrderProcessingIC", targetLayer: "OrdersIC"}))},
                contractFulfillment: {value: {orders: this.#orders}, binding: {}, callback: {}},
                style: [{when: {}, style: {display: () => this.#displayed ? "grid" : "none", minWidth: "0"}}]},
            production: {parent: "stages", className: "PizzaProductionIC",
                subscriptions: {outbound: ["startProduction", "resetProduction"].map(intentType => ({intentType, sourceLayer: "OrderProcessingIC", targetLayer: "PizzaProductionIC"}))},
                style: [{when: {}, style: {display: () => this.#productionVisible ? "grid" : "none", minWidth: "0"}}]},
            consumer: {parent: "stages", className: "PizzaConsumerIC",
                subscriptions: {outbound: ["receivePizza", "resetConsumer"].map(intentType => ({intentType, sourceLayer: "OrderProcessingIC", targetLayer: "PizzaConsumerIC"}))},
                style: [{when: {}, style: {display: () => this.#consumerVisible ? "grid" : "none", minWidth: "0"}}]},
            activity: {parent: this, className: "FabElement", parameters: {tag: "span", innerHTML: () => '<strong>Actual intent activity / protocol responses</strong><div>' + this.#activity.slice(-10).map(escapeDemo).join("<br>") + '</div>'}, style: [{when: {}, style: {fontSize: "11px", color: "#555", padding: "6px", overflowWrap: "anywhere"}}]}
        }})
    })
    async #send(id, targetLayer, intentType, intent = {}) {
        return await this.#interactionComponent.sendIntent({
            recipient: this.#interactionComponent.getInteractionComponent(id), targetLayer, intentType, intent
        })
    }
    async #redraw() {
        for (const id of ["heading", "api", "orders", "production", "consumer"]) await this.#interactionComponent.refreshInteractionComponent(id)
    }
    async #observe(action, previous, next) {
        const response = await this.#interactionComponent.intent2Owner({type: "exampleObserved", intent: {action, previous, next}})
        this.#activity.push(action + ": " + previous + " → " + next + " [" + response.outcome + "]")
        await this.#interactionComponent.refreshInteractionComponent("activity")
        requireExecuted(response, "Observation")
    }
    async #complete({id, pizza}) {
        if (!this.#activeOrder || this.#activeOrder.id !== id || this.#activeOrder.pizza !== pizza) {
            return {outcome: "ignored", context: {reason: "staleOrUnexpectedPizza", id}}
        }
        requireExecuted(await this.#send("consumer", "PizzaConsumerIC", "receivePizza", {id, pizza}), "Deliver pizza")
        requireExecuted(await this.#send("orders", "OrdersIC", "markOrderCompleted", {id}), "Complete order")
        const order = this.#orders.find(item => item.id === id)
        order.done = true
        this.#consumerVisible = true
        this.#selected = null
        this.#activeOrder = null
        this.#producing = false
        if (this.#open) requireExecuted(await this.#send("orders", "OrdersIC", "enableSelection"), "Enable selection")
        await this.#redraw()
        await this.#observe("pizzaProduced → receivePizza → markOrderCompleted", "Baking", "Delivered " + pizza)
    }
    async #consumed({id, pizza}) {
        await this.#observe("pizzaEaten intent (order " + id + ")", "Eating", "Consumed " + pizza)
    }
    async #reset() {
        // Cancel child timers before clearing owner state. Children reject stale callbacks.
        for (const [id, layer, intent] of [
            ["production", "PizzaProductionIC", "resetProduction"],
            ["consumer", "PizzaConsumerIC", "resetConsumer"],
            ["orders", "OrdersIC", "resetOrders"],
            ["api", "OrdersAPIIC", "resetOrdersAPI"]
        ]) requireExecuted(await this.#send(id, layer, intent), "Reset " + id)
        this.#open = this.#loaded = this.#displayed = this.#producing = this.#consumerVisible = this.#productionVisible = false
        this.#orders.splice(0)
        this.#selected = null
        this.#activeOrder = null
        this.#activity = []
        await this.#redraw()
    }
}
