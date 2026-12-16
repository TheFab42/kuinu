import { Orchestrator } from "kuinu/Orchestrator.js"

const refreshableParticipants = {
    navigation: "WorkflowNavigationIC",
    storeSelection: "StoreSelectionIC",
    pizzaSelection: "PizzaSelectionIC",
    checkout: "CheckoutIC",
    deliveryTracking: "DeliveryTrackingIC"
}

export class PizzaOrderingOrchestrator extends Orchestrator {
    static declaration = {
        identity: {id: "PizzaOrderingOrchestrator", name: "Pizza Ordering Orchestrator", type: "Orchestrator"},
        semantics: {
            purpose: "Own the local pizza-ordering workflow and its delivery lifecycle",
            description: "Validates store, menu, cart and order transitions; owns the order snapshot and cancellable four-second delivery simulation.",
            userGoal: "Complete a fictional pizza order and experience its deterministic local delivery outcome"
        },
        layer: {
            composition: {layout: {entity: "PizzaOrderingLayoutIC", cardinality: "1"}},
            presentation: {
                layout: {component: "PizzaOrderingLayoutIC", workspace: "EngineeringApproachWorkspace", target: "demo", intent: "present", policy: "replace"},
                layoutHidden: {component: "PizzaOrderingLayoutIC", workspace: "EngineeringApproachWorkspace", target: "demo", intent: "hide"}
            },
            intentContract: {
                inbound: {
                    activate: {},
                    deactivate: {},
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
                outbound: {refreshStage: {}}
            },
            subscriptions: {
                layoutEvents: {
                    target: {composition: "layout"},
                    scope: "instance",
                    direction: "inbound",
                    intents: ["navigateToStore", "navigateToPizza", "navigateToCheckout", "storeChosen", "pizzaSelected", "pizzaAdded", "quantityChanged", "orderCompleted", "orderAgain"]
                },
                refreshNavigation: {target: {entity: "WorkflowNavigationIC"}, scope: "descendants", direction: "outbound", intents: ["refreshStage"]},
                refreshStoreSelection: {target: {entity: "StoreSelectionIC"}, scope: "descendants", direction: "outbound", intents: ["refreshStage"]},
                refreshPizzaSelection: {target: {entity: "PizzaSelectionIC"}, scope: "descendants", direction: "outbound", intents: ["refreshStage"]},
                refreshCheckout: {target: {entity: "CheckoutIC"}, scope: "descendants", direction: "outbound", intents: ["refreshStage"]},
                refreshDeliveryTracking: {target: {entity: "DeliveryTrackingIC"}, scope: "descendants", direction: "outbound", intents: ["refreshStage"]}
            },
            intentMapping: {
                inbound: {
                    activate: [{action: "activate"}],
                    deactivate: [{action: "deactivate"}],
                    navigateToStore: [{action: "navigateToStore"}],
                    navigateToPizza: [{action: "navigateToPizza"}],
                    navigateToCheckout: [{action: "navigateToCheckout"}],
                    storeChosen: [{action: "storeChosen"}],
                    pizzaSelected: [{action: "pizzaSelected"}],
                    pizzaAdded: [{action: "pizzaAdded"}],
                    quantityChanged: [{action: "quantityChanged"}],
                    orderCompleted: [{action: "orderCompleted"}],
                    orderAgain: [{action: "orderAgain"}]
                }
            },
            dataModel: {},
            stateMachine: {
                defaultState: "StoreSelection",
                rules: {
                    StoreSelection: {
                        definition: {id: 0, priority: 0},
                        actions: {
                            activate: {action: "StoreSelection_activate"},
                            deactivate: {action: "StoreSelection_deactivate"},
                            storeChosen: {target: "PizzaSelection", action: "StoreSelection_storeChosen"}
                        }
                    },
                    PizzaSelection: {
                        definition: {id: 1, priority: 0},
                        actions: {
                            activate: {action: "PizzaSelection_activate"},
                            deactivate: {action: "PizzaSelection_deactivate"},
                            pizzaSelected: {action: "PizzaSelection_pizzaSelected"},
                            pizzaAdded: {action: "PizzaSelection_pizzaAdded"},
                            navigateToStore: {target: "StoreSelection", action: "PizzaSelection_navigateToStore"},
                            navigateToCheckout: {target: "Checkout", action: "PizzaSelection_navigateToCheckout"}
                        }
                    },
                    Checkout: {
                        definition: {id: 2, priority: 0},
                        actions: {
                            activate: {action: "Checkout_activate"},
                            deactivate: {action: "Checkout_deactivate"},
                            quantityChanged: {action: "Checkout_quantityChanged"},
                            navigateToPizza: {target: "PizzaSelection", action: "Checkout_navigateToPizza"},
                            orderCompleted: {target: "Delivery", action: "Checkout_orderCompleted"}
                        }
                    },
                    Delivery: {
                        definition: {id: 3, priority: 0},
                        actions: {
                            activate: {action: "Delivery_activate"},
                            deactivate: {action: "Delivery_deactivate"},
                            orderAgain: {target: "StoreSelection", action: "Delivery_orderAgain"}
                        }
                    }
                }
            }
        }
    }

    #stores = [
        {id: "kuinu-kitchen", name: "Kuinu Kitchen", description: "A neighborhood pizzeria with a bright green oven."},
        {id: "yay-pizza", name: "YAY! Pizza", description: "A cheerful family-run pizza shop."},
        {id: "little-oven", name: "The Little Oven", description: "A tiny fictional bakery near the park."}
    ]

    #pizzas = [
        {
            id: "margherita",
            name: "Margherita",
            description: "Tomato, mozzarella and fresh basil.",
            price: 12.5,
            ingredients: [
                {id: "tomato", name: "Tomato sauce", quantity: "2 tbsp"},
                {id: "mozzarella", name: "Mozzarella", quantity: "80 g"},
                {id: "basil", name: "Fresh basil", quantity: "6 leaves"}
            ]
        },
        {
            id: "garden",
            name: "Garden Party",
            description: "Roasted peppers, mushrooms and red onion.",
            price: 14,
            ingredients: [
                {id: "peppers", name: "Roasted peppers", quantity: "35 g"},
                {id: "mushrooms", name: "Mushrooms", quantity: "30 g"},
                {id: "onion", name: "Red onion", quantity: "20 g"}
            ]
        },
        {
            id: "pineapple",
            name: "Pineapple YAY!",
            description: "Pineapple, smoked cheese and a little chili.",
            price: 13.75,
            ingredients: [
                {id: "pineapple", name: "Pineapple", quantity: "40 g"},
                {id: "cheese", name: "Smoked cheese", quantity: "70 g"},
                {id: "chili", name: "Chili flakes", quantity: "to taste"}
            ]
        }
    ]

    #stage = "StoreSelection"
    #selectedStoreId = ""
    #selectedPizzaId = ""
    #cart = []
    #orderSnapshot = null
    #deliveryStatus = "Inactive"
    #deliveryEpoch = 0
    #deliveryTimer = null
    #deliveryGeneration = 0
    #orderNumber = 0
    #active = false
    #layout = null
    #participants = null

    #orchestrator = this.defineOrchestrator({
        layer: PizzaOrderingOrchestrator.declaration.identity.id,
        actions: {
            StoreSelection_activate: async () => await this.#activate(),
            PizzaSelection_activate: async () => await this.#activate(),
            Checkout_activate: async () => await this.#activate(),
            Delivery_activate: async () => await this.#activate(),
            StoreSelection_deactivate: async () => await this.#deactivate(),
            PizzaSelection_deactivate: async () => await this.#deactivate(),
            Checkout_deactivate: async () => await this.#deactivate(),
            Delivery_deactivate: async () => await this.#deactivate(),
            StoreSelection_storeChosen: async ({storeId}) => await this.#storeChosen(storeId),
            PizzaSelection_pizzaSelected: async ({pizzaId}) => await this.#pizzaSelected(pizzaId),
            PizzaSelection_pizzaAdded: async ({pizzaId}) => await this.#pizzaAdded(pizzaId),
            PizzaSelection_navigateToStore: async () => await this.#navigateToStore(),
            PizzaSelection_navigateToCheckout: async () => await this.#navigateToCheckout(),
            Checkout_quantityChanged: async ({pizzaId, quantity}) => await this.#quantityChanged(pizzaId, quantity),
            Checkout_navigateToPizza: async () => await this.#navigateToPizza(),
            Checkout_orderCompleted: async () => await this.#completeOrder(),
            Delivery_orderAgain: async () => await this.#orderAgain()
        }
    })

    async #activate() {
        this.#active = true
        await this.#ensureLayout()
        if (this.#stage === "Delivery" && this.#deliveryStatus !== "Intercepted") this.#startDelivery()
        const response = await this.#orchestrator.requestPresentation({presentation: "layout"})
        await this.#ensureParticipants()
        await this.#refreshParticipants()
        return response
    }

    async #deactivate() {
        this.#active = false
        this.#cancelDeliveryTimer()
        if (this.#stage === "Delivery" && this.#deliveryStatus === "InTransit") this.#deliveryStatus = "Paused"
        if (this.#layout) {
            await this.#refreshParticipants()
            await this.#orchestrator.requestPresentation({presentation: "layoutHidden"})
        }
        return {outcome: "executed"}
    }

    async #ensureLayout() {
        if (!this.#layout) {
            this.#layout = await this.#orchestrator.instantiate({
                component: "layout",
                id: "PizzaOrderingLayoutIC",
                contract: {
                    value: {currencyDisplay: "$"},
                    binding: {
                        stage: () => this.#stage,
                        stores: () => this.#stores,
                        selectedStoreId: () => this.#selectedStoreId,
                        selectedStore: () => this.#selectedStore(),
                        pizzas: () => this.#pizzas,
                        selectedPizzaId: () => this.#selectedPizzaId,
                        selectedPizza: () => this.#selectedPizza(),
                        cart: () => this.#cart,
                        total: () => this.#total(),
                        deliveryStatus: () => this.#deliveryStatus,
                        deliveryEpoch: () => this.#deliveryEpoch,
                        orderSnapshot: () => this.#orderSnapshot
                    }
                }
            })
        }
    }

    async #ensureParticipants() {
        if (this.#participants) return
        const participants = await this.#orchestrator.callContract({
            fulfiller: this.#layout,
            type: "binding",
            name: "participants"
        })
        if (!participants || typeof participants !== "object") throw new TypeError("PizzaOrderingOrchestrator | LayoutIC did not expose its participants")
        for (const [name, className] of Object.entries(refreshableParticipants)) {
            const participant = participants[name]
            const actualClass = participant?.constructor?.declaration?.identity?.id
            if (!participant || actualClass !== className) {
                throw new Error(`PizzaOrderingOrchestrator | exposed participant '${name}' must be ${className}`)
            }
        }
        this.#participants = participants
    }

    async #refreshParticipants() {
        if (!this.#layout) return
        if (!this.#participants) await this.#ensureParticipants()
        for (const [name, className] of Object.entries(refreshableParticipants)) {
            const response = await this.#orchestrator.sendIntent({
                recipient: this.#participants[name],
                targetLayer: className,
                intentType: "refreshStage",
                intent: {},
                async: true
            })
            if (response?.outcome !== "executed") throw new Error(`PizzaOrderingOrchestrator | ${className} refresh was not executed`)
        }
    }

    async #storeChosen(storeId) {
        if (!this.#stores.some(store => store.id === storeId)) throw new Error(`PizzaOrderingOrchestrator | unknown store: ${storeId}`)
        this.#selectedStoreId = storeId
        this.#selectedPizzaId = ""
        this.#cart = []
        this.#orderSnapshot = null
        this.#stage = "PizzaSelection"
        await this.#refreshParticipants()
    }

    async #pizzaSelected(pizzaId) {
        if (!this.#pizzas.some(pizza => pizza.id === pizzaId)) throw new Error(`PizzaOrderingOrchestrator | unknown pizza: ${pizzaId}`)
        this.#selectedPizzaId = pizzaId
        await this.#refreshParticipants()
    }

    async #pizzaAdded(pizzaId) {
        const pizza = this.#pizzas.find(item => item.id === pizzaId)
        if (!pizza || !this.#selectedStore()) throw new Error("PizzaOrderingOrchestrator | select a valid pizza and store before adding")
        const line = this.#cart.find(item => item.id === pizzaId)
        if (line) line.quantity += 1
        else this.#cart = [...this.#cart, {...pizza, quantity: 1}]
        await this.#refreshParticipants()
    }

    async #quantityChanged(pizzaId, quantity) {
        if (!Number.isSafeInteger(quantity) || quantity < 0) throw new RangeError("PizzaOrderingOrchestrator | quantity must be a non-negative integer")
        const index = this.#cart.findIndex(item => item.id === pizzaId)
        if (index < 0) throw new Error(`PizzaOrderingOrchestrator | unknown cart pizza: ${pizzaId}`)
        if (quantity === 0) this.#cart = this.#cart.filter(item => item.id !== pizzaId)
        else this.#cart = this.#cart.map(item => item.id === pizzaId ? {...item, quantity} : item)
        await this.#refreshParticipants()
    }

    async #navigateToStore() {
        if (this.#cart.length) throw new Error("PizzaOrderingOrchestrator | changing store requires an empty cart")
        this.#selectedStoreId = ""
        this.#selectedPizzaId = ""
        this.#stage = "StoreSelection"
        await this.#refreshParticipants()
    }

    async #navigateToCheckout() {
        if (!this.#cart.length) throw new Error("PizzaOrderingOrchestrator | checkout requires a nonempty cart")
        this.#stage = "Checkout"
        await this.#refreshParticipants()
    }

    async #navigateToPizza() {
        this.#stage = "PizzaSelection"
        await this.#refreshParticipants()
    }

    async #completeOrder() {
        if (!this.#cart.length || !this.#selectedStore()) throw new Error("PizzaOrderingOrchestrator | cannot complete an empty or store-less order")
        this.#cancelDeliveryTimer()
        this.#orderNumber += 1
        this.#orderSnapshot = {
            id: `KUINU-${String(this.#orderNumber).padStart(4, "0")}`,
            store: {...this.#selectedStore()},
            items: this.#cart.map(item => ({...item, ingredients: item.ingredients.map(ingredient => ({...ingredient}))})),
            total: this.#total()
        }
        this.#stage = "Delivery"
        this.#deliveryStatus = "InTransit"
        this.#startDelivery()
        await this.#refreshParticipants()
    }

    async #deliveryComplete(generation) {
        if (generation !== this.#deliveryGeneration || !this.#active || this.#stage !== "Delivery" || this.#deliveryStatus !== "InTransit") {
            return {outcome: "ignored", context: {reason: "staleDeliveryTimer"}}
        }
        this.#deliveryTimer = null
        this.#deliveryStatus = "Intercepted"
        await this.#refreshParticipants()
        return {outcome: "executed"}
    }

    async #orderAgain() {
        this.#cancelDeliveryTimer()
        this.#selectedStoreId = ""
        this.#selectedPizzaId = ""
        this.#cart = []
        this.#orderSnapshot = null
        this.#deliveryStatus = "Inactive"
        this.#stage = "StoreSelection"
        await this.#refreshParticipants()
    }

    #startDelivery() {
        if (this.#deliveryTimer !== null || this.#deliveryStatus === "Intercepted") return
        const generation = ++this.#deliveryGeneration
        this.#deliveryStatus = "InTransit"
        this.#deliveryEpoch += 1
        const timer = setTimeout(() => {
            if (this.#deliveryTimer === timer) this.#deliveryTimer = null
            void this.#deliveryComplete(generation).catch(error => {
                console.error("PizzaOrderingOrchestrator | delivery completion failed", error)
            })
        }, 4000)
        this.#deliveryTimer = timer
    }

    #cancelDeliveryTimer() {
        this.#deliveryGeneration += 1
        if (this.#deliveryTimer !== null) clearTimeout(this.#deliveryTimer)
        this.#deliveryTimer = null
    }

    #selectedStore() {
        return this.#stores.find(store => store.id === this.#selectedStoreId) ?? null
    }

    #selectedPizza() {
        return this.#pizzas.find(pizza => pizza.id === this.#selectedPizzaId) ?? null
    }

    #total() {
        return this.#cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
    }
}
