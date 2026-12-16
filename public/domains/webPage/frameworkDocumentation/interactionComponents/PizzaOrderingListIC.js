import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class PizzaOrderingListIC extends InteractionComponent {
    static declaration = {
        identity: {id: "PizzaOrderingListIC", name: "Pizza Ordering List", type: "InteractionComponent"},
        semantics: {
            purpose: "Render repeated pizza-ordering items",
            description: "Uses Collection to reconcile item identities and scope item fulfillment and actions."
        },
        layer: {
            dataContract: {
                input: {
                    value: {
                        mode: {dataType: "string"},
                        currencyDisplay: {dataType: "string", defaultValue: "$"}
                    },
                    binding: {
                        items: {dataType: "array"},
                        active: {dataType: "boolean"},
                        selectedId: {dataType: "string"}
                    },
                    callback: {rowAction: {dataType: "function"}}
                },
                output: {value: {}, binding: {}, callback: {}}
            },
            intentContract: {inbound: {refreshList: {}}, outbound: {reconcileItems: {}, refreshItem: {}}},
            subscriptions: {
                reconcileCollection: {
                    target: {entity: "Collection"},
                    scope: "owned",
                    direction: "outbound",
                    intents: ["reconcileItems"]
                },
                refreshRows: {
                    target: {entity: "PizzaOrderingItemIC"},
                    scope: "descendants",
                    direction: "outbound",
                    intents: ["refreshItem"]
                }
            },
            intentMapping: {inbound: {refreshList: [{action: "refreshList"}]}},
            dataModel: {
                mode: {dataType: "string", resolve: [{method: "value", source: "mode"}]},
                currencyDisplay: {dataType: "string", resolve: [{method: "value", source: "currencyDisplay"}]},
                items: {dataType: "array", resolve: [{method: "binding", source: "items"}]},
                active: {dataType: "boolean", resolve: [{method: "binding", source: "active"}]},
                selectedId: {dataType: "string", resolve: [{method: "binding", source: "selectedId"}]},
                rowAction: {dataType: "function", resolve: [{method: "callback", source: "rowAction"}]}
            },
            stateMachine: {
                defaultState: "Available",
                rules: {Available: {definition: {id: 0, priority: 0}, actions: {refreshList: {action: "refreshList"}}}}
            }
        }
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: PizzaOrderingListIC.declaration.identity.id,
        outerShellStyle: () => ["screen", "laptop", "mobile"].map(breakpoint => ({
            when: {breakpoint},
            style: {display: "block", width: "100%", minWidth: "0"}
        })),
        UIdefinition: () => ({default: {
            collection: {
                parent: this,
                className: "Collection",
                contractFulfillment: {
                    value: {className: "PizzaOrderingItemIC", idField: "id"},
                    binding: {
                        items: async () => await this.#items(),
                        contractFulfillment: async () => ({
                            value: {
                                mode: await this.#interactionComponent.data("mode"),
                                currencyDisplay: await this.#interactionComponent.data("currencyDisplay")
                            },
                            binding: {
                                item: id => this.#getItem(id),
                                selectedId: () => this.#interactionComponent.data("selectedId")
                            },
                            callback: {
                                rowAction: (id, action) => this.#handleRowAction(id, action)
                            }
                        })
                    },
                    callback: {}
                },
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {
                        display: "grid",
                        gridTemplateColumns: async () => {
                            const mode = await this.#interactionComponent.data("mode")
                            return mode === "store" && breakpoint !== "mobile"
                                ? "repeat(3,minmax(0,1fr))"
                                : "minmax(0,1fr)"
                        },
                        gap: async () => await this.#interactionComponent.data("mode") === "store" ? "12px" : "8px",
                        width: "100%",
                        minWidth: "0"
                    }
                }))
            }
        }}),
        actions: {
            refreshList: async () => await this.#refreshItems()
        }
    })

    async #items() {
        if (!(await this.#interactionComponent.data("active"))) return []
        const items = await this.#interactionComponent.data("items")
        if (!Array.isArray(items)) throw new TypeError("PizzaOrderingListIC | items must be an array")
        return items
    }

    async #getItem(id) {
        const items = await this.#items()
        return items.find(item => String(item.id) === String(id)) ?? null
    }

    async #handleRowAction(id, action) {
        const mode = await this.#interactionComponent.data("mode")
        if (mode === "ingredient") return {outcome: "ignored", context: {reason: "readOnlyItem"}}
        let value = id
        if (mode === "cart") {
            const item = await this.#getItem(id)
            if (!item) throw new Error(`PizzaOrderingListIC | unknown cart item: ${id}`)
            if (action !== "increase" && action !== "decrease") throw new Error("PizzaOrderingListIC | invalid cart action")
            value = Math.max(0, item.quantity + (action === "increase" ? 1 : -1))
        } else if (action !== "select") {
            throw new Error("PizzaOrderingListIC | invalid selection action")
        }
        const resolveCallback = await this.#interactionComponent.data("rowAction")
        const callback = await resolveCallback()
        if (typeof callback !== "function") throw new TypeError("PizzaOrderingListIC | rowAction callback is required")
        return await callback(id, value)
    }

    async #refreshItems() {
        const collection = this.#interactionComponent.getInteractionComponent("collection")
        const reconciliation = await this.#interactionComponent.sendIntent({
            recipient: collection,
            intentType: "reconcileItems",
            intent: {},
            async: true
        })
        if (reconciliation?.outcome !== "executed") throw new Error("PizzaOrderingListIC | collection reconciliation was not executed")
        const items = await this.#interactionComponent.callContract({
            fulfiller: collection,
            type: "binding",
            name: "collectionItems"
        })
        if (!Array.isArray(items)) throw new TypeError("PizzaOrderingListIC | Collection returned invalid items")
        for (const item of items) {
            const response = await this.#interactionComponent.sendIntent({
                recipient: item,
                intentType: "refreshItem",
                intent: {},
                async: true
            })
            if (response?.outcome !== "executed") throw new Error("PizzaOrderingListIC | item refresh was not executed")
        }
    }
}
