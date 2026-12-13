import { Orchestrator } from "kuinu/Orchestrator.js"

export class PizzaFactoryOrchestrator extends Orchestrator {
    static declaration = {
        ownership: {children: ["kuinu.demo.pizzaFactory.SupplierOrchestrator","kuinu.demo.pizzaFactory.ConsumerOrchestrator","kuinu.demo.pizzaFactory.PizzaFactoryPage"]},
        layer: "PizzaFactoryOrchestrator",
        semantics: {description: "Coordinates supplier and consumer workflows, mediates delivery and exposes factory state queries.", concepts: ["kuinu.demo.pizzaFactory:pizzaFactory"], purpose: "Mediate supply and demand", userGoal: "Feed the kuinu", guidance: "Delivery requires demand and a baked pizza.",
            concepts: ["kuinu.demo.pizzaFactory:pizzaFactory"],
            capabilities: {
                getFactoryState: {purpose: "Read the current factory workflow states", intent: "getFactoryState", discovery: {read: "self"}},
                getCurrentPizza: {purpose: "Read the pizza currently consumed", intent: "getCurrentPizza", discovery: {read: "self"}}
            }
        },
        dataContract: {
            input: {value: {}, binding: {}, callback: {}},
            output: {value: {}, binding: {deliveredPizza: {dataType: "object"}}, callback: {}}
        },
        settingsContract: {},
        intentContract: {
            inbound: {
                workflowAction: {result: {dataType: "object"}}, getCurrentPizza: {semantics: "Read actual pizza currently consumed", agent: {exposed: true, query: true}, result: {dataType: "object", semantics: "Consumer protocol response containing its current state and pizza (type, variety, baked), or null pizza when not eating"}}, getFactoryState: {semantics: "Read workflow states", agent: {exposed: true, query: true}, result: {dataType: "object"}},
                activate: {}, start: {semantics: "Start factory", agent: {exposed: true}}, pause: {semantics: "Pause deliveries", agent: {exposed: true}}, resume: {semantics: "Resume deliveries", agent: {exposed: true}},
                foodRequest: {}, pizzaAvailable: {},
                deliveryAttempt: {result: {dataType: "boolean"}}, deliveryCompleted: {result: {dataType: "object"}}, deliveryCancelled: {}
            },
            outbound: {
                activate: {}, start: {}, orderPizza: {}, createPizza: {}, bakePizza: {},
                requestFood: {}, eatingCompleted: {}, getCurrentPizza: {result: {dataType: "object"}},
                receivePizza: {result: {dataType: "boolean"}},
                initializeDelivery: {result: {dataType: "boolean"}}, deliveryAccepted: {}, deliveryRejected: {}
            }
        }
    }

    #supplierOrchestrator
    #consumerOrchestrator
    #pendingFoodRequest = false
    #availablePizza = null
    #deliveryPending = false
    #deliveredPizza = {}

    #orchestrator = this.defineOrchestrator({
        layer: PizzaFactoryOrchestrator.declaration.layer,
        intentMapping: () => ({inbound: {
            workflowAction: [{action: "workflowAction"}], getCurrentPizza: [{action: "getCurrentPizza"}], getFactoryState: [{action: "getFactoryState"}],
            activate: [{action: "activate"}],
            start: [{action: "start"}],
            pause: [{action: "pause"}],
            resume: [{action: "resume"}],
            foodRequest: [{action: "foodRequest"}],
            pizzaAvailable: [{action: "pizzaAvailable"}],
            deliveryAttempt: [{action: "deliveryAttempt"}], deliveryCompleted: [{action: "deliveryCompleted"}], deliveryCancelled: [{action: "deliveryCancelled"}]
        }}),
        dataModel: () => ({}),
        outputFulfillment: () => ({value: {}, binding: {deliveredPizza: () => ({...this.#deliveredPizza})}, callback: {}}),
        stateMachine: () => ({
            defaultState: "Instantiated",
            rules: {
                Instantiated: {definition: {id: 0, priority: -1}, actions: {
                    activate: {interState: "Ready", target: "Ready", action: async () => {
                        this.#supplierOrchestrator = await this.#orchestrator.instantiateOrchestrator({
                            id: "SupplierOrchestrator", className: "SupplierOrchestrator", domain: "kuinu.demo.pizzaFactory",
                            subscriptions: {outbound: ["activate", "start", "orderPizza", "createPizza", "bakePizza", "initializeDelivery", "deliveryAccepted", "deliveryRejected"]}
                        })
                        this.#consumerOrchestrator = await this.#orchestrator.instantiateOrchestrator({
                            id: "ConsumerOrchestrator", className: "ConsumerOrchestrator", domain: "kuinu.demo.pizzaFactory",
                            subscriptions: {outbound: ["activate", "start", "requestFood", "receivePizza", "eatingCompleted", "getCurrentPizza"]}
                        })
                        await this.#orchestrator.instantiateInteractionComponent({
                            id: "PizzaFactoryPage", className: "PizzaFactoryPage", domain: "kuinu.demo.pizzaFactory",
                            contract: {
                                value: {
                                    stateMachineMain: this.#orchestrator.getStateMachine(),
                                    stateMachineSupplier: await this.#orchestrator.callContract({
                                        fulfiller: this.#supplierOrchestrator, type: "value", name: "stateMachine"
                                    }),
                                    stateMachineConsumer: await this.#orchestrator.callContract({
                                        fulfiller: this.#consumerOrchestrator, type: "value", name: "stateMachine"
                                    })
                                },
                                callback: {
                                    stateMain: () => this.#orchestrator.getCurrentState(),
                                    stateSupplier: async () => await this.#orchestrator.callContract({
                                        fulfiller: this.#supplierOrchestrator, type: "binding", name: "currentState"
                                    }),
                                    stateConsumer: async () => await this.#orchestrator.callContract({
                                        fulfiller: this.#consumerOrchestrator, type: "binding", name: "currentState"
                                    })
                                }
                            }
                        })
                        await this.#orchestrator.requestPresentation({claims: [{id: "PizzaFactoryPage", slot: "main", policy: "Replace"}]})
                    }}
                }},
                Activating: {definition: {id: 1, priority: -1}, actions: {}},
                Ready: {definition: {id: 2, priority: -1}, actions: {
                    activate: {action: async () => await this.#orchestrator.requestPresentation({claims: [{id: "PizzaFactoryPage", slot: "main", policy: "Replace"}]})},
                    getCurrentPizza: {action: async () => await this.#orchestrator.sendIntent({recipient: this.#consumerOrchestrator, intentType: "getCurrentPizza", intent: {}})},
                    getFactoryState: {action: async () => ({
                        main: this.#orchestrator.getCurrentState(),
                        supplier: await this.#orchestrator.callContract({fulfiller: this.#supplierOrchestrator, type: "binding", name: "currentState"}),
                        consumer: await this.#orchestrator.callContract({fulfiller: this.#consumerOrchestrator, type: "binding", name: "currentState"})
                    })},
                    workflowAction: {action: async ({workflow, action, args = {}}) => {
                        if (workflow === "supplier" && action === "initializeDelivery") {
                            const response = await this.#orchestrator.sendIntent({recipient: this.#supplierOrchestrator, intentType: "initializeDelivery", intent: {}})
                            if (response.outcome === "executed" && response.result !== true) {
                                const acknowledgement = await this.#orchestrator.sendIntent({
                                    recipient: this.#supplierOrchestrator, intentType: "deliveryRejected", intent: {}
                                })
                                if (acknowledgement.outcome !== "executed") throw new Error("PizzaFactory | delivery acknowledgement failed")
                            }
                            return response
                        }
                        if (workflow === "supplier" && ["activate", "start", "createPizza", "bakePizza"].includes(action)) {
                            return await this.#orchestrator.sendIntent({recipient: this.#supplierOrchestrator, intentType: action, intent: args})
                        }
                        if (workflow === "consumer" && ["activate", "start", "requestFood", "eatingCompleted"].includes(action)) {
                            return await this.#orchestrator.sendIntent({recipient: this.#consumerOrchestrator, intentType: action, intent: {}})
                        }
                        return {outcome: "ignored", context: {reason: "actionNotExposed"}}
                    }},
                    deliveryAttempt: {action: async () => false},
                    start: {interState: "Running", target: "Running", action: async () => {}}
                }},
                Running: {definition: {id: 3, priority: -1}, actions: {
                    activate: {action: async () => await this.#orchestrator.requestPresentation({claims: [{id: "PizzaFactoryPage", slot: "main", policy: "Replace"}]})},
                    getCurrentPizza: {action: async () => await this.#orchestrator.sendIntent({recipient: this.#consumerOrchestrator, intentType: "getCurrentPizza", intent: {}})},
                    getFactoryState: {action: async () => ({
                        main: this.#orchestrator.getCurrentState(),
                        supplier: await this.#orchestrator.callContract({fulfiller: this.#supplierOrchestrator, type: "binding", name: "currentState"}),
                        consumer: await this.#orchestrator.callContract({fulfiller: this.#consumerOrchestrator, type: "binding", name: "currentState"})
                    })},
                    workflowAction: {action: async ({workflow, action, args = {}}) => {
                        if (workflow === "supplier" && action === "initializeDelivery") {
                            const response = await this.#orchestrator.sendIntent({recipient: this.#supplierOrchestrator, intentType: "initializeDelivery", intent: {}})
                            if (response.outcome === "executed" && response.result !== true) {
                                const acknowledgement = await this.#orchestrator.sendIntent({
                                    recipient: this.#supplierOrchestrator, intentType: "deliveryRejected", intent: {}
                                })
                                if (acknowledgement.outcome !== "executed") throw new Error("PizzaFactory | delivery acknowledgement failed")
                            }
                            return response
                        }
                        if (workflow === "supplier" && ["activate", "start", "createPizza", "bakePizza"].includes(action)) {
                            return await this.#orchestrator.sendIntent({recipient: this.#supplierOrchestrator, intentType: action, intent: args})
                        }
                        if (workflow === "consumer" && ["activate", "start", "requestFood", "eatingCompleted"].includes(action)) {
                            return await this.#orchestrator.sendIntent({recipient: this.#consumerOrchestrator, intentType: action, intent: {}})
                        }
                        return {outcome: "ignored", context: {reason: "actionNotExposed"}}
                    }},
                    pause: {guard: () => !this.#deliveryPending, interState: "Paused", target: "Paused", action: async () => {}},
                    foodRequest: {action: async () => {
                        this.#pendingFoodRequest = true
                        const response = await this.#orchestrator.sendIntent({
                            recipient: this.#supplierOrchestrator, intentType: "orderPizza", intent: {}
                        })
                        if (response.outcome !== "executed") console.warn("PizzaFactory | order pending")
                    }},
                    pizzaAvailable: {action: async ({pizza}) => {
                        if (pizza?.type !== "pizza" || pizza.baked !== true) throw new Error("PizzaFactory | invalid pizza")
                        this.#availablePizza = pizza
                    }},
                    deliveryAttempt: {action: async () => {
                        if (this.#deliveryPending || !this.#pendingFoodRequest || !this.#availablePizza) return false
                        const supplierState = await this.#orchestrator.callContract({fulfiller: this.#supplierOrchestrator, type: "binding", name: "currentState"})
                        if (supplierState !== "DeliveryPending") return false
                        this.#deliveryPending = true
                        return true
                    }},
                    deliveryCancelled: {action: async () => {
                        if (!this.#deliveryPending) return
                        this.#deliveryPending = false
                        await this.#orchestrator.sendIntent({recipient: this.#supplierOrchestrator, intentType: "deliveryRejected", intent: {}})
                    }},
                    deliveryCompleted: {action: async () => {
                        if (!this.#deliveryPending) return {accepted: false}
                        const response = await this.#orchestrator.sendIntent({
                            recipient: this.#consumerOrchestrator, intentType: "receivePizza", intent: {pizza: this.#availablePizza}
                        })
                        if (response.outcome !== "executed" || response.result !== true) {
                            this.#deliveryPending = false
                            await this.#orchestrator.sendIntent({recipient: this.#supplierOrchestrator, intentType: "deliveryRejected", intent: {}})
                            return {accepted: false}
                        }
                        this.#deliveryPending = false
                        const acknowledgement = await this.#orchestrator.sendIntent({recipient: this.#supplierOrchestrator, intentType: "deliveryAccepted", intent: {}})
                        if (acknowledgement.outcome !== "executed") throw new Error("PizzaFactory | delivery acknowledgement failed")
                        this.#deliveredPizza = {...this.#availablePizza}
                        this.#pendingFoodRequest = false
                        this.#availablePizza = null
                        return {accepted: true, pizza: {...this.#deliveredPizza}}
                    }}
                }},
                Paused: {definition: {id: 4, priority: -1}, actions: {
                    activate: {action: async () => await this.#orchestrator.requestPresentation({claims: [{id: "PizzaFactoryPage", slot: "main", policy: "Replace"}]})},
                    getCurrentPizza: {action: async () => await this.#orchestrator.sendIntent({recipient: this.#consumerOrchestrator, intentType: "getCurrentPizza", intent: {}})},
                    getFactoryState: {action: async () => ({
                        main: this.#orchestrator.getCurrentState(),
                        supplier: await this.#orchestrator.callContract({fulfiller: this.#supplierOrchestrator, type: "binding", name: "currentState"}),
                        consumer: await this.#orchestrator.callContract({fulfiller: this.#consumerOrchestrator, type: "binding", name: "currentState"})
                    })},
                    workflowAction: {action: async ({workflow, action, args = {}}) => {
                        if (workflow === "supplier" && action === "initializeDelivery") {
                            const response = await this.#orchestrator.sendIntent({recipient: this.#supplierOrchestrator, intentType: "initializeDelivery", intent: {}})
                            if (response.outcome === "executed" && response.result !== true) {
                                const acknowledgement = await this.#orchestrator.sendIntent({
                                    recipient: this.#supplierOrchestrator, intentType: "deliveryRejected", intent: {}
                                })
                                if (acknowledgement.outcome !== "executed") throw new Error("PizzaFactory | delivery acknowledgement failed")
                            }
                            return response
                        }
                        if (workflow === "supplier" && ["activate", "start", "createPizza", "bakePizza"].includes(action)) {
                            return await this.#orchestrator.sendIntent({recipient: this.#supplierOrchestrator, intentType: action, intent: args})
                        }
                        if (workflow === "consumer" && ["activate", "start", "requestFood", "eatingCompleted"].includes(action)) {
                            return await this.#orchestrator.sendIntent({recipient: this.#consumerOrchestrator, intentType: action, intent: {}})
                        }
                        return {outcome: "ignored", context: {reason: "actionNotExposed"}}
                    }},
                    deliveryAttempt: {action: async () => false},
                    resume: {interState: "Running", target: "Running", action: async () => {
                        if (this.#pendingFoodRequest && !this.#availablePizza) {
                            const response = await this.#orchestrator.sendIntent({
                                recipient: this.#supplierOrchestrator, intentType: "orderPizza", intent: {}
                            })
                            if (response.outcome !== "executed") console.warn("PizzaFactory | order pending")
                        }
                    }},
                    foodRequest: {action: async () => {this.#pendingFoodRequest = true}},
                    pizzaAvailable: {action: async ({pizza}) => {
                        if (pizza?.type !== "pizza" || pizza.baked !== true) throw new Error("PizzaFactory | invalid pizza")
                        this.#availablePizza = pizza
                    }}
                }}
            }
        })
    })
}
