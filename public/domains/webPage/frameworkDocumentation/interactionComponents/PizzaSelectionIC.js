import { InteractionComponent } from "kuinu/InteractionComponent.js"

const pizzaImage = new URL("../../landingPage/resources/kuinuLandingpagePizza.png", import.meta.url).href

export class PizzaSelectionIC extends InteractionComponent {
    #addedPizzaId = ""

    static declaration = {
        identity: {id: "PizzaSelectionIC", name: "Pizza Selection", type: "InteractionComponent"},
        semantics: {
            purpose: "Present pizzas, ingredients and add-to-cart action",
            description: "Composes scoped pizza and ingredient collections and reports explicit selection and add intents."
        },
        layer: {
            dataContract: {
                input: {
                    value: {currencyDisplay: {dataType: "string"}},
                    binding: {
                        stage: {dataType: "string"},
                        pizzas: {dataType: "array"},
                        selectedPizzaId: {dataType: "string"},
                        selectedPizza: {dataType: "object", optional: true, nullable: true, defaultValue: null},
                        selectedStore: {dataType: "object", optional: true, nullable: true, defaultValue: null}
                    },
                    callback: {}
                },
                output: {value: {}, binding: {}, callback: {}}
            },
            subscriptions: {
                refreshLists: {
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
                    pizzaSelected: {parameters: {pizzaId: {dataType: "string"}}},
                    pizzaAdded: {parameters: {pizzaId: {dataType: "string"}}}
                }
            },
            intentMapping: {inbound: {refreshStage: [{action: "refreshStage"}]}},
            dataModel: {
                currencyDisplay: {dataType: "string", resolve: [{method: "value", source: "currencyDisplay"}]},
                stage: {dataType: "string", resolve: [{method: "binding", source: "stage"}]},
                pizzas: {dataType: "array", resolve: [{method: "binding", source: "pizzas"}]},
                selectedPizzaId: {dataType: "string", resolve: [{method: "binding", source: "selectedPizzaId"}]},
                selectedPizza: {dataType: "object", optional: true, nullable: true, resolve: [{method: "binding", source: "selectedPizza"}]},
                selectedStore: {dataType: "object", optional: true, nullable: true, resolve: [{method: "binding", source: "selectedStore"}]}
            },
            stateMachine: {
                defaultState: "Available",
                rules: {Available: {definition: {id: 0, priority: 0}, actions: {refreshStage: {action: "refreshStage"}}}}
            }
        }
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: PizzaSelectionIC.declaration.identity.id,
        UIdefinition: () => ({default: {
            content: {
                parent: this,
                className: "FabElement",
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {
                    display: "grid",
                    gridTemplateColumns: breakpoint === "mobile" ? "minmax(0,1fr)" : "minmax(0,.92fr) minmax(0,1.08fr)",
                    alignItems: "start",
                    gap: breakpoint === "mobile" ? "16px" : "24px",
                    width: "100%",
                    minWidth: "0"
                }}))
            },
            pizzaRows: {
                parent: "content",
                className: "PizzaOrderingListIC",
                contractFulfillment: {
                    value: {mode: "pizza", currencyDisplay: "$"},
                    binding: {
                        items: async () => await this.#interactionComponent.data("pizzas"),
                        active: async () => await this.#interactionComponent.data("stage") === "PizzaSelection",
                        selectedId: async () => await this.#interactionComponent.data("selectedPizzaId")
                    },
                    callback: {rowAction: id => this.#pizzaSelected(id)}
                },
                style: [{when: {}, style: {width: "100%", minWidth: "0"}}]
            },
            detailColumn: {
                parent: "content",
                className: "FabElement",
                style: [{when: {}, style: {display: "grid", alignContent: "start", gap: "12px", width: "100%", minWidth: "0"}}]
            },
            panel: {
                parent: "detailColumn",
                className: "FabElement",
                parameters: {tag: "section", innerHTML: async () => this.#detailMarkup()},
                style: [{when: {}, style: {display: "grid", gap: "10px", width: "100%", minWidth: "0", padding: "0", borderLeft: "0", background: "transparent"}}]
            },
            ingredientRows: {
                parent: "detailColumn",
                className: "PizzaOrderingListIC",
                contractFulfillment: {
                    value: {mode: "ingredient", currencyDisplay: "$"},
                    binding: {
                        items: async () => {
                            if (await this.#interactionComponent.data("stage") !== "PizzaSelection") return []
                            return (await this.#interactionComponent.data("selectedPizza"))?.ingredients ?? []
                        },
                        active: async () => await this.#interactionComponent.data("stage") === "PizzaSelection",
                        selectedId: async () => ""
                    },
                    callback: {rowAction: async () => ({outcome: "ignored", context: {reason: "readOnlyItem"}})}
                },
                style: [{when: {}, style: {width: "100%", minWidth: "0"}}]
            },
            actions: {
                parent: "detailColumn",
                className: "FabElement",
                parameters: {tag: "div", innerHTML: async () => this.#actionsMarkup()},
                events: [
                    {event: "click", function: async event => {
                        if (event.target.closest("[data-add-pizza]")) await this.#addSelectedPizza()
                    }}
                ],
                style: [{when: {}, style: {display: "grid", width: "100%", minWidth: "0"}}]
            }
        }}),
        actions: {
            refreshStage: async () => {
                await this.#interactionComponent.refreshInteractionComponent("content")
                await this.#interactionComponent.refreshInteractionComponent("panel")
                await this.#interactionComponent.refreshInteractionComponent("actions")
                await this.#refreshList("pizzaRows")
                await this.#refreshList("ingredientRows")
            }
        }
    })

    #currency() {
        return "$"
    }

    async #detailMarkup() {
        if (await this.#interactionComponent.data("stage") !== "PizzaSelection") return ""
        const selected = await this.#interactionComponent.data("selectedPizza")
        const store = await this.#interactionComponent.data("selectedStore")
        const storeName = store?.name ? this.#escape(store.name) : "your selected store"
        if (!selected) return `<div class="kuinu-pizza-detail"><div class="kuinu-pizza-detail-copy"><h2 class="kuinu-page-subtitle">Choose a pizza</h2><p class="kuinu-page-flow">Select a pie to see its ingredients from ${storeName}.</p></div><img class="kuinu-pizza-art" src="${pizzaImage}" alt="Illustration of a pizza slice"></div>`
        const price = `${this.#currency()} ${selected.price.toFixed(2)}`
        return `<div class="kuinu-pizza-detail">
                <div class="kuinu-pizza-detail-copy">
                    <h2 class="kuinu-page-subtitle">${this.#escape(selected.name)}</h2>
                    <p class="kuinu-page-flow">${this.#escape(selected.description)}</p>
                    <strong class="kuinu-pizza-detail-price">${price}</strong>
                </div>
                <img class="kuinu-pizza-art" src="${pizzaImage}" alt="Illustration of a pizza slice">
                <h3 style="grid-column:1/-1;margin:4px 0 0;font-size:14px">Ingredients</h3>
            </div>`
    }

    async #actionsMarkup() {
        if (await this.#interactionComponent.data("stage") !== "PizzaSelection") return ""
        const selected = await this.#interactionComponent.data("selectedPizza")
        if (!selected) return '<button class="kuinu-ordering-button kuinu-ordering-button--primary" type="button" data-add-pizza disabled>Add to cart</button>'
        const confirmation = this.#addedPizzaId === selected.id
            ? `<p class="kuinu-pizza-added" role="status">${this.#escape(selected.name)} added to your cart.</p>`
            : ""
        return `<button class="kuinu-ordering-button kuinu-ordering-button--primary" type="button" data-add-pizza>Add to cart</button>${confirmation}`
    }

    async #refreshList(id) {
        const response = await this.#interactionComponent.sendIntent({
            recipient: this.#interactionComponent.getInteractionComponent(id),
            intentType: "refreshList",
            intent: {},
            async: true
        })
        if (response?.outcome !== "executed") throw new Error(`PizzaSelectionIC | ${id} refresh was not executed`)
    }

    async #pizzaSelected(pizzaId) {
        this.#addedPizzaId = ""
        const response = await this.#interactionComponent.intent2Owner({
            type: "pizzaSelected",
            intent: {pizzaId},
            async: true
        })
        if (response?.outcome !== "executed") throw new Error("PizzaSelectionIC | pizza selection was not executed")
    }

    async #addSelectedPizza() {
        const pizzaId = await this.#interactionComponent.data("selectedPizzaId")
        if (!pizzaId) throw new Error("PizzaSelectionIC | cannot add without a selected pizza")
        const response = await this.#interactionComponent.intent2Owner({
            type: "pizzaAdded",
            intent: {pizzaId},
            async: true
        })
        if (response?.outcome !== "executed") throw new Error("PizzaSelectionIC | add-to-cart was not executed")
        this.#addedPizzaId = pizzaId
        await this.#interactionComponent.refreshInteractionComponent("actions")
    }

    #escape(value) {
        return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")
    }
}
