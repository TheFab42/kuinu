import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class CheckoutIC extends InteractionComponent {
    static declaration = {
        identity: {id: "CheckoutIC", name: "Checkout", type: "InteractionComponent"},
        semantics: {
            purpose: "Review cart quantities and complete an order",
            description: "Presents the cart and derived total, reporting quantity and completion intents."
        },
        layer: {
            dataContract: {
                input: {
                    value: {currencyDisplay: {dataType: "string"}},
                    binding: {
                        stage: {dataType: "string"},
                        cart: {dataType: "array"},
                        total: {dataType: "number"},
                        selectedStore: {dataType: "object", optional: true, nullable: true, defaultValue: null}
                    },
                    callback: {}
                },
                output: {value: {}, binding: {}, callback: {}}
            },
            subscriptions: {
                refreshCart: {
                    target: {entity: "PizzaOrderingListIC"},
                    scope: "owned",
                    direction: "outbound",
                    intents: ["refreshList"]
                }
            },
            intentContract: {
                inbound: {refreshStage: {}},
                outbound: {
                    refreshList: {},
                    quantityChanged: {
                        parameters: {
                            pizzaId: {dataType: "string"},
                            quantity: {dataType: "number"}
                        }
                    },
                    orderCompleted: {}
                }
            },
            intentMapping: {inbound: {refreshStage: [{action: "refreshStage"}]}},
            dataModel: {
                currencyDisplay: {dataType: "string", resolve: [{method: "value", source: "currencyDisplay"}]},
                stage: {dataType: "string", resolve: [{method: "binding", source: "stage"}]},
                cart: {dataType: "array", resolve: [{method: "binding", source: "cart"}]},
                total: {dataType: "number", resolve: [{method: "binding", source: "total"}]},
                selectedStore: {dataType: "object", optional: true, nullable: true, resolve: [{method: "binding", source: "selectedStore"}]}
            },
            stateMachine: {
                defaultState: "Available",
                rules: {Available: {definition: {id: 0, priority: 0}, actions: {refreshStage: {action: "refreshStage"}}}}
            }
        }
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: CheckoutIC.declaration.identity.id,
        UIdefinition: () => ({default: {
            panel: {
                parent: this,
                className: "FabElement",
                parameters: {tag: "section", innerHTML: async () => this.#headerMarkup()},
                style: [{when: {}, style: {display: "grid", gap: "14px", width: "100%", minWidth: "0", padding: "18px", border: "1px solid #dfe3da", borderRadius: "10px", background: "#ffffff"}}]
            },
            cartRows: {
                parent: this,
                className: "PizzaOrderingListIC",
                contractFulfillment: {
                    value: {mode: "cart", currencyDisplay: "$"},
                    binding: {
                        items: async () => await this.#interactionComponent.data("cart"),
                        active: async () => await this.#interactionComponent.data("stage") === "Checkout",
                        selectedId: async () => ""
                    },
                    callback: {rowAction: (pizzaId, quantity) => this.#quantityChanged(pizzaId, quantity)}
                },
                style: [{when: {}, style: {width: "100%", minWidth: "0"}}]
            },
            summary: {
                parent: this,
                className: "FabElement",
                parameters: {tag: "section", innerHTML: async () => this.#summaryMarkup()},
                events: [
                    {event: "click", function: async event => {
                        if (event.target.closest("[data-complete-order]")) await this.#completeOrder()
                    }}
                ],
                style: [{when: {}, style: {display: "grid", gap: "12px", width: "100%", minWidth: "0", padding: "18px", border: "1px solid #dfe3da", borderRadius: "10px", background: "#ffffff"}}]
            }
        }}),
        actions: {
            refreshStage: async () => {
                await this.#interactionComponent.refreshInteractionComponent("panel")
                await this.#interactionComponent.refreshInteractionComponent("summary")
                const response = await this.#interactionComponent.sendIntent({
                    recipient: this.#interactionComponent.getInteractionComponent("cartRows"),
                    intentType: "refreshList",
                    intent: {},
                    async: true
                })
                if (response?.outcome !== "executed") throw new Error("CheckoutIC | cart list refresh was not executed")
            }
        }
    })

    #currency() {
        return "$"
    }

    async #headerMarkup() {
        if (await this.#interactionComponent.data("stage") !== "Checkout") return ""
        const cart = await this.#interactionComponent.data("cart")
        const store = await this.#interactionComponent.data("selectedStore")
        const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0)
        return `<h2 class="kuinu-page-subtitle" style="margin:0">Review your order</h2>
            <p class="kuinu-page-flow" style="margin:0">Store: <strong>${this.#escape(store?.name ?? "Not selected")}</strong> · ${itemCount} ${itemCount === 1 ? "pizza" : "pizzas"}</p>`
    }

    async #summaryMarkup() {
        if (await this.#interactionComponent.data("stage") !== "Checkout") return ""
        const total = await this.#interactionComponent.data("total")
        const disabled = !(await this.#interactionComponent.data("cart")).length
        return `
            <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;border-top:1px solid #dfe3da;padding-top:12px"><strong style="font-size:20px">Total: ${this.#currency()} ${total.toFixed(2)}</strong><button type="button" data-complete-order ${disabled ? "disabled" : ""} style="border:0;border-radius:6px;padding:11px 16px;background:${disabled ? "#e5e5e5" : "#718900"};color:${disabled ? "#555" : "#fff"};font-weight:700;cursor:${disabled ? "not-allowed" : "pointer"}">Complete order</button></div>
            ${disabled ? '<p class="kuinu-page-flow" style="margin:0;color:#62675f">Add at least one pizza before completing the order.</p>' : ""}`
    }

    async #quantityChanged(pizzaId, quantity) {
        const response = await this.#interactionComponent.intent2Owner({
            type: "quantityChanged",
            intent: {pizzaId, quantity},
            async: true
        })
        if (response?.outcome !== "executed") throw new Error("CheckoutIC | cart quantity change was not executed")
    }

    async #completeOrder() {
        if (!(await this.#interactionComponent.data("cart")).length) throw new Error("CheckoutIC | empty orders cannot be completed")
        const response = await this.#interactionComponent.intent2Owner({type: "orderCompleted", intent: {}, async: true})
        if (response?.outcome !== "executed") throw new Error("CheckoutIC | order completion was not executed")
    }

    #escape(value) {
        return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")
    }
}
