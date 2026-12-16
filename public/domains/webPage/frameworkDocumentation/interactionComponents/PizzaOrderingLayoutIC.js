import { InteractionComponent } from "kuinu/InteractionComponent.js"

const participantClasses = {
    navigation: "WorkflowNavigationIC",
    storeSelection: "StoreSelectionIC",
    pizzaSelection: "PizzaSelectionIC",
    checkout: "CheckoutIC",
    deliveryTracking: "DeliveryTrackingIC"
}

export class PizzaOrderingLayoutIC extends InteractionComponent {
    static declaration = {
        identity: {id: "PizzaOrderingLayoutIC", name: "Pizza Ordering Layout", type: "InteractionComponent"},
        semantics: {
            purpose: "Structurally compose pizza-ordering interaction components",
            description: "Provides transparent layout and explicit participant exposure while PizzaOrderingOrchestrator retains business state and lifecycle responsibility."
        },
        layer: {
            ownership: {children: [
                "kuinu.webPage.frameworkDocumentation.WorkflowNavigationIC",
                "kuinu.webPage.frameworkDocumentation.StoreSelectionIC",
                "kuinu.webPage.frameworkDocumentation.PizzaSelectionIC",
                "kuinu.webPage.frameworkDocumentation.CheckoutIC",
                "kuinu.webPage.frameworkDocumentation.DeliveryTrackingIC"
            ]},
            dataContract: {
                input: {
                    value: {currencyDisplay: {dataType: "string"}},
                    binding: {
                        stage: {dataType: "string"},
                        stores: {dataType: "array"},
                        selectedStoreId: {dataType: "string"},
                        selectedStore: {dataType: "object", optional: true, nullable: true, defaultValue: null},
                        pizzas: {dataType: "array"},
                        selectedPizzaId: {dataType: "string"},
                        selectedPizza: {dataType: "object", optional: true, nullable: true, defaultValue: null},
                        cart: {dataType: "array"},
                        total: {dataType: "number"},
                        deliveryStatus: {dataType: "string"},
                        deliveryEpoch: {dataType: "number"},
                        orderSnapshot: {dataType: "object", optional: true, nullable: true, defaultValue: null}
                    },
                    callback: {}
                },
                output: {
                    value: {},
                    binding: {participants: {dataType: "object"}},
                    callback: {}
                }
            },
            intentContract: {
                inbound: {
                    navigateToStore: {},
                    navigateToPizza: {},
                    navigateToCheckout: {},
                    storeChosen: {parameters: {storeId: {dataType: "string"}}},
                    pizzaSelected: {parameters: {pizzaId: {dataType: "string"}}},
                    pizzaAdded: {parameters: {pizzaId: {dataType: "string"}}},
                    quantityChanged: {parameters: {pizzaId: {dataType: "string"}, quantity: {dataType: "number"}}},
                    orderCompleted: {},
                    orderAgain: {}
                },
                outbound: {
                    navigateToStore: {},
                    navigateToPizza: {},
                    navigateToCheckout: {},
                    storeChosen: {parameters: {storeId: {dataType: "string"}}},
                    pizzaSelected: {parameters: {pizzaId: {dataType: "string"}}},
                    pizzaAdded: {parameters: {pizzaId: {dataType: "string"}}},
                    quantityChanged: {parameters: {pizzaId: {dataType: "string"}, quantity: {dataType: "number"}}},
                    orderCompleted: {},
                    orderAgain: {}
                }
            },
            subscriptions: {
                navigationEvents: {
                    target: {entity: "WorkflowNavigationIC"},
                    scope: "owned",
                    direction: "inbound",
                    intents: ["navigateToStore", "navigateToPizza", "navigateToCheckout"]
                },
                storeEvents: {
                    target: {entity: "StoreSelectionIC"},
                    scope: "owned",
                    direction: "inbound",
                    intents: ["storeChosen"]
                },
                pizzaEvents: {
                    target: {entity: "PizzaSelectionIC"},
                    scope: "owned",
                    direction: "inbound",
                    intents: ["pizzaSelected", "pizzaAdded"]
                },
                checkoutEvents: {
                    target: {entity: "CheckoutIC"},
                    scope: "owned",
                    direction: "inbound",
                    intents: ["quantityChanged", "orderCompleted"]
                },
                deliveryEvents: {
                    target: {entity: "DeliveryTrackingIC"},
                    scope: "owned",
                    direction: "inbound",
                    intents: ["orderAgain"]
                }
            },
            intentMapping: {
                inbound: {
                    navigateToStore: [{action: "forwardNavigateToStore"}],
                    navigateToPizza: [{action: "forwardNavigateToPizza"}],
                    navigateToCheckout: [{action: "forwardNavigateToCheckout"}],
                    storeChosen: [{action: "forwardStoreChosen"}],
                    pizzaSelected: [{action: "forwardPizzaSelected"}],
                    pizzaAdded: [{action: "forwardPizzaAdded"}],
                    quantityChanged: [{action: "forwardQuantityChanged"}],
                    orderCompleted: [{action: "forwardOrderCompleted"}],
                    orderAgain: [{action: "forwardOrderAgain"}]
                }
            },
            dataModel: {
                currencyDisplay: {dataType: "string", resolve: [{method: "value", source: "currencyDisplay"}]},
                stage: {dataType: "string", resolve: [{method: "binding", source: "stage"}]},
                stores: {dataType: "array", resolve: [{method: "binding", source: "stores"}]},
                selectedStoreId: {dataType: "string", resolve: [{method: "binding", source: "selectedStoreId"}]},
                selectedStore: {dataType: "object", optional: true, nullable: true, resolve: [{method: "binding", source: "selectedStore"}]},
                pizzas: {dataType: "array", resolve: [{method: "binding", source: "pizzas"}]},
                selectedPizzaId: {dataType: "string", resolve: [{method: "binding", source: "selectedPizzaId"}]},
                selectedPizza: {dataType: "object", optional: true, nullable: true, resolve: [{method: "binding", source: "selectedPizza"}]},
                cart: {dataType: "array", resolve: [{method: "binding", source: "cart"}]},
                total: {dataType: "number", resolve: [{method: "binding", source: "total"}]},
                deliveryStatus: {dataType: "string", resolve: [{method: "binding", source: "deliveryStatus"}]},
                deliveryEpoch: {dataType: "number", resolve: [{method: "binding", source: "deliveryEpoch"}]},
                orderSnapshot: {dataType: "object", optional: true, nullable: true, resolve: [{method: "binding", source: "orderSnapshot"}]}
            },
            stateMachine: {
                defaultState: "Available",
                rules: {
                    Available: {
                        definition: {id: 0, priority: 0},
                        actions: {
                            forwardNavigateToStore: {action: "forwardNavigateToStore"},
                            forwardNavigateToPizza: {action: "forwardNavigateToPizza"},
                            forwardNavigateToCheckout: {action: "forwardNavigateToCheckout"},
                            forwardStoreChosen: {action: "forwardStoreChosen"},
                            forwardPizzaSelected: {action: "forwardPizzaSelected"},
                            forwardPizzaAdded: {action: "forwardPizzaAdded"},
                            forwardQuantityChanged: {action: "forwardQuantityChanged"},
                            forwardOrderCompleted: {action: "forwardOrderCompleted"},
                            forwardOrderAgain: {action: "forwardOrderAgain"}
                        }
                    }
                }
            }
        }
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: PizzaOrderingLayoutIC.declaration.identity.id,
        outputFulfillment: () => this.#outputFulfillment,
        UIdefinition: () => ({default: {
            shell: {
                parent: this,
                className: "FabElement",
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {display: "grid", gridTemplateColumns: "minmax(0,1fr)", gap: breakpoint === "mobile" ? "10px" : "14px", width: "100%", minWidth: "0", boxSizing: "border-box"}
                }))
            },
            navigation: {
                parent: "shell",
                className: "WorkflowNavigationIC",
                contractFulfillment: {binding: {
                    stage: async () => await this.#interactionComponent.data("stage"),
                    hasStore: async () => Boolean(await this.#interactionComponent.data("selectedStoreId")),
                    hasCart: async () => (await this.#interactionComponent.data("cart")).length > 0
                }},
                style: [{when: {}, style: {width: "100%", minWidth: "0"}}]
            },
            storeSelection: {
                parent: "shell",
                className: "StoreSelectionIC",
                contractFulfillment: {binding: {
                    stage: async () => await this.#interactionComponent.data("stage"),
                    stores: async () => await this.#interactionComponent.data("stores"),
                    selectedStoreId: async () => await this.#interactionComponent.data("selectedStoreId")
                }},
                style: [{when: {}, style: {width: "100%", minWidth: "0"}}]
            },
            pizzaSelection: {
                parent: "shell",
                className: "PizzaSelectionIC",
                contractFulfillment: {
                    value: {currencyDisplay: "$"},
                    binding: {
                        stage: async () => await this.#interactionComponent.data("stage"),
                        pizzas: async () => await this.#interactionComponent.data("pizzas"),
                        selectedPizzaId: async () => await this.#interactionComponent.data("selectedPizzaId"),
                        selectedPizza: async () => await this.#interactionComponent.data("selectedPizza"),
                        selectedStore: async () => await this.#interactionComponent.data("selectedStore")
                    }
                },
                style: [{when: {}, style: {width: "100%", minWidth: "0"}}]
            },
            checkout: {
                parent: "shell",
                className: "CheckoutIC",
                contractFulfillment: {
                    value: {currencyDisplay: "$"},
                    binding: {
                        stage: async () => await this.#interactionComponent.data("stage"),
                        cart: async () => await this.#interactionComponent.data("cart"),
                        total: async () => await this.#interactionComponent.data("total"),
                        selectedStore: async () => await this.#interactionComponent.data("selectedStore")
                    }
                },
                style: [{when: {}, style: {width: "100%", minWidth: "0"}}]
            },
            deliveryTracking: {
                parent: "shell",
                className: "DeliveryTrackingIC",
                contractFulfillment: {binding: {
                    stage: async () => await this.#interactionComponent.data("stage"),
                    deliveryStatus: async () => await this.#interactionComponent.data("deliveryStatus"),
                    deliveryEpoch: async () => await this.#interactionComponent.data("deliveryEpoch"),
                    orderSnapshot: async () => await this.#interactionComponent.data("orderSnapshot")
                }},
                style: [{when: {}, style: {width: "100%", minWidth: "0"}}]
            }
        }}),
        actions: {
            forwardNavigateToStore: async () => await this.#forward("navigateToStore", {}),
            forwardNavigateToPizza: async () => await this.#forward("navigateToPizza", {}),
            forwardNavigateToCheckout: async () => await this.#forward("navigateToCheckout", {}),
            forwardStoreChosen: async ({storeId}) => await this.#forward("storeChosen", {storeId}),
            forwardPizzaSelected: async ({pizzaId}) => await this.#forward("pizzaSelected", {pizzaId}),
            forwardPizzaAdded: async ({pizzaId}) => await this.#forward("pizzaAdded", {pizzaId}),
            forwardQuantityChanged: async ({pizzaId, quantity}) => await this.#forward("quantityChanged", {pizzaId, quantity}),
            forwardOrderCompleted: async () => await this.#forward("orderCompleted", {}),
            forwardOrderAgain: async () => await this.#forward("orderAgain", {})
        }
    })

    #outputFulfillment = {
        value: {},
        binding: {
            participants: async () => Object.fromEntries(
                Object.keys(participantClasses).map(name => [name, this.#interactionComponent.getInteractionComponent(
                    name === "deliveryTracking" ? "deliveryTracking" : name
                )])
            )
        },
        callback: {}
    }

    async #forward(type, intent) {
        const response = await this.#interactionComponent.intent2Owner({type, intent, async: true})
        if (response?.outcome !== "executed") throw new Error(`PizzaOrderingLayoutIC | ${type} was not executed`)
        return response
    }
}
