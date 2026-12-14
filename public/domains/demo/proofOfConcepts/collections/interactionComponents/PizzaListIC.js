import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class PizzaListIC extends InteractionComponent {
    static declaration = {
        identity: {id: "PizzaListIC", name: "Pizza List", type: "InteractionComponent"},
        semantics: {purpose: "Own the pizza collection", description: "Uses Collection reconciliation and fulfills item-specific bindings and callbacks."},
        relations: {represents: ["kuinu.webPage.frameworkDocumentation:collection"]},
        layer: {
            dataContract: {
                input: {
                    value: {
                        listLayout: {dataType: "string", defaultValue: "menu"}
                    },
                    binding: {
                        currencyDisplay: {dataType: "string"},
                        pizzas: {dataType: "array"},
                        selectedId: {dataType: "string"}
                    },
                    callback: {pizzaSelected: {dataType: "function"}}
                },
                output: {value: {}, binding: {}, callback: {}}
            },
            intentContract: {inbound: {refreshItems: {}}, outbound: {refreshItem: {}, reconcileItems: {}}},
            subscriptions: {refreshChildren: {target: {entity: "PizzaItemIC"}, scope: "descendants", outbound: ["refreshItem"]}, reconcileCollection: {target: {entity: "Collection"}, scope: "owned", outbound: ["reconcileItems"]}},
            intentMapping: {inbound: {refreshItems: [{action: "refreshItems"}]}},
            dataModel: {
                pizzaSelected: {dataType: "function", resolve: [{method: "callback", source: "pizzaSelected"}]},
                currencyDisplay: {dataType: "string", resolve: [{method: "binding", source: "currencyDisplay"}]},
                listLayout: {dataType: "string", resolve: [{method: "value", source: "listLayout"}]},
                pizzas: {dataType: "array", resolve: [{method: "binding", source: "pizzas"}]},
                selectedId: {dataType: "string", resolve: [{method: "binding", source: "selectedId"}]}
            },
            stateMachine: {defaultState: "Available", rules: {Available: {definition: {id: 0, priority: 0}, actions: {refreshItems: {action: "refreshItems"}}}}}
        }
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: PizzaListIC.declaration.identity.id,
        outerShellStyle: () => ["screen", "laptop", "mobile"].map(breakpoint => ({
            when: {breakpoint},
            style: {display: "block", width: "100%", minWidth: "0"}
        })),
        UIdefinition: () => ({default: {
            pizzaItems: {
                parent: this,
                className: "Collection",
                contractFulfillment: {
                    value: {className: "PizzaItemIC", idField: "id"},
                    binding: {
                        items: async () => await this.#interactionComponent.data("pizzas"),
                        contractFulfillment: () => ({
                            value: {},
                            binding: {
                                pizza: id => this.#getPizza(id),
                                selectedId: () => this.#getSelectedId()
                            },
                            callback: {
                                selectPizza: async id => {
                                    const resolveCallback = await this.#interactionComponent.data("pizzaSelected")
                                    const callback = await resolveCallback()
                                    if (typeof callback === "function") await callback(id)
                                }
                            }
                        })
                    },
                    callback: {}
                },
                style: [{when: {}, style: {display: "grid", gap: "6px", width: "100%", minWidth: "0"}}]
            }
        }}),
        actions: {
            refreshItems: async () => await this.#refreshItems()
        }
    })

    async #getPizza(id) {
        const pizzas = await this.#interactionComponent.data("pizzas")
        return pizzas.find(pizza => pizza.id === id) ?? null
    }

    async #getSelectedId() {
        return await this.#interactionComponent.data("selectedId")
    }

    async #refreshItems() {
        const collection = this.#interactionComponent.getInteractionComponent("pizzaItems")
        await this.#interactionComponent.sendIntent({recipient: collection, intentType: "reconcileItems", intent: {}, async: true})
        const items = await this.#interactionComponent.callContract({
            fulfiller: collection, type: "binding", name: "collectionItems"
        })
        for (const item of items) {
            await this.#interactionComponent.sendIntent({
                recipient: item, intentType: "refreshItem", intent: {}, async: true
            })
        }
    }
}
