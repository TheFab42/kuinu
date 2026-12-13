import { Orchestrator } from "kuinu/Orchestrator.js"

export class PizzaFactoryOrchestrator extends Orchestrator {
    static declaration = {
        identity: {id: "PizzaFactoryOrchestrator", name: "Pizza Factory Orchestrator", type: "Orchestrator"},
        semantics: {description: "Coordinates supplier and consumer workflows, mediates delivery and exposes factory state queries.", concepts: ["kuinu.demo.pizzaFactory:pizzaFactory"], purpose: "Mediate supply and demand", userGoal: "Feed the kuinu", guidance: "Delivery requires demand and a baked pizza.",
            capabilities: {
                getFactoryState: {purpose: "Read the current factory workflow states", intent: "getFactoryState", discovery: {read: "self"}},
                getCurrentPizza: {purpose: "Read the pizza currently consumed", intent: "getCurrentPizza", discovery: {read: "self"}}
            }
        },
        layer: {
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
            },
            composition: {
                supplier: {entity: "SupplierOrchestrator", cardinality: "1"},
                consumer: {entity: "ConsumerOrchestrator", cardinality: "1"},
                page: {entity: "PizzaFactoryPage", cardinality: "1"}
            },
            subscriptions: {
                supplier: {target: {composition: "supplier"}, outbound: ["activate", "start", "orderPizza", "createPizza", "bakePizza", "initializeDelivery", "deliveryAccepted", "deliveryRejected"]},
                consumer: {target: {composition: "consumer"}, outbound: ["activate", "start", "requestFood", "receivePizza", "eatingCompleted", "getCurrentPizza"]}
            },
            intentMapping: {inbound: {
                workflowAction: [{action: "workflowAction"}], getCurrentPizza: [{action: "getCurrentPizza"}], getFactoryState: [{action: "getFactoryState"}],
                activate: [{action: "activate"}],
                start: [{action: "start"}],
                pause: [{action: "pause"}],
                resume: [{action: "resume"}],
                foodRequest: [{action: "foodRequest"}],
                pizzaAvailable: [{action: "pizzaAvailable"}],
                deliveryAttempt: [{action: "deliveryAttempt"}], deliveryCompleted: [{action: "deliveryCompleted"}], deliveryCancelled: [{action: "deliveryCancelled"}]
            }},
            dataModel: {},
            stateMachine: {
                defaultState: "Instantiated",
                rules: {
                    Instantiated: {definition: {id: 0, priority: -1}, actions: {
                        activate: {interState: "Ready", target: "Ready", action: "Instantiated_action_0"}
                    }},
                    Activating: {definition: {id: 1, priority: -1}, actions: {}},
                    Ready: {definition: {id: 2, priority: -1}, actions: {
                        activate: {action: "Ready_action_1"},
                        getCurrentPizza: {action: "Ready_action_2"},
                        getFactoryState: {action: "Ready_action_3"},
                        workflowAction: {action: "Ready_action_4"},
                        deliveryAttempt: {action: "Ready_action_5"},
                        start: {interState: "Running", target: "Running", action: "Ready_action_6"}
                    }},
                    Running: {definition: {id: 3, priority: -1}, actions: {
                        activate: {action: "Running_action_7"},
                        getCurrentPizza: {action: "Running_action_8"},
                        getFactoryState: {action: "Running_action_9"},
                        workflowAction: {action: "Running_action_10"},
                        pause: {guard: "Running_guard_11", interState: "Paused", target: "Paused", action: "Running_action_12"},
                        foodRequest: {action: "Running_action_13"},
                        pizzaAvailable: {action: "Running_action_14"},
                        deliveryAttempt: {action: "Running_action_15"},
                        deliveryCancelled: {action: "Running_action_16"},
                        deliveryCompleted: {action: "Running_action_17"}
                    }},
                    Paused: {definition: {id: 4, priority: -1}, actions: {
                        activate: {action: "Paused_action_18"},
                        getCurrentPizza: {action: "Paused_action_19"},
                        getFactoryState: {action: "Paused_action_20"},
                        workflowAction: {action: "Paused_action_21"},
                        deliveryAttempt: {action: "Paused_action_22"},
                        resume: {interState: "Running", target: "Running", action: "Paused_action_23"},
                        foodRequest: {action: "Paused_action_24"},
                        pizzaAvailable: {action: "Paused_action_25"}
                    }}
                }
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
        layer: PizzaFactoryOrchestrator.declaration.identity.id,
        outputFulfillment: () => ({value: {}, binding: {deliveredPizza: () => ({...this.#deliveredPizza})}, callback: {}}),
        actions: {
            Instantiated_action_0: async () => {
                        this.#supplierOrchestrator = await this.#orchestrator.instantiate({component: "supplier", id: "SupplierOrchestrator"
                        })
                        this.#consumerOrchestrator = await this.#orchestrator.instantiate({component: "consumer", id: "ConsumerOrchestrator"
                        })
                        await this.#orchestrator.instantiate({component: "page", id: "PizzaFactoryPage",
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
                    },
            Ready_action_1: async () => await this.#orchestrator.requestPresentation({claims: [{id: "PizzaFactoryPage", slot: "main", policy: "Replace"}]}),
            Ready_action_2: async () => await this.#orchestrator.sendIntent({recipient: this.#consumerOrchestrator, intentType: "getCurrentPizza", intent: {}}),
            Ready_action_3: async () => ({
                        main: this.#orchestrator.getCurrentState(),
                        supplier: await this.#orchestrator.callContract({fulfiller: this.#supplierOrchestrator, type: "binding", name: "currentState"}),
                        consumer: await this.#orchestrator.callContract({fulfiller: this.#consumerOrchestrator, type: "binding", name: "currentState"})
                    }),
            Ready_action_4: async ({workflow, action, args = {}}) => {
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
                    },
            Ready_action_5: async () => false,
            Ready_action_6: async () => {},
            Running_action_7: async () => await this.#orchestrator.requestPresentation({claims: [{id: "PizzaFactoryPage", slot: "main", policy: "Replace"}]}),
            Running_action_8: async () => await this.#orchestrator.sendIntent({recipient: this.#consumerOrchestrator, intentType: "getCurrentPizza", intent: {}}),
            Running_action_9: async () => ({
                        main: this.#orchestrator.getCurrentState(),
                        supplier: await this.#orchestrator.callContract({fulfiller: this.#supplierOrchestrator, type: "binding", name: "currentState"}),
                        consumer: await this.#orchestrator.callContract({fulfiller: this.#consumerOrchestrator, type: "binding", name: "currentState"})
                    }),
            Running_action_10: async ({workflow, action, args = {}}) => {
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
                    },
            Running_action_12: async () => {},
            Running_action_13: async () => {
                        this.#pendingFoodRequest = true
                        const response = await this.#orchestrator.sendIntent({
                            recipient: this.#supplierOrchestrator, intentType: "orderPizza", intent: {}
                        })
                        if (response.outcome !== "executed") console.warn("PizzaFactory | order pending")
                    },
            Running_action_14: async ({pizza}) => {
                        if (pizza?.type !== "pizza" || pizza.baked !== true) throw new Error("PizzaFactory | invalid pizza")
                        this.#availablePizza = pizza
                    },
            Running_action_15: async () => {
                        if (this.#deliveryPending || !this.#pendingFoodRequest || !this.#availablePizza) return false
                        const supplierState = await this.#orchestrator.callContract({fulfiller: this.#supplierOrchestrator, type: "binding", name: "currentState"})
                        if (supplierState !== "DeliveryPending") return false
                        this.#deliveryPending = true
                        return true
                    },
            Running_action_16: async () => {
                        if (!this.#deliveryPending) return
                        this.#deliveryPending = false
                        await this.#orchestrator.sendIntent({recipient: this.#supplierOrchestrator, intentType: "deliveryRejected", intent: {}})
                    },
            Running_action_17: async () => {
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
                    },
            Paused_action_18: async () => await this.#orchestrator.requestPresentation({claims: [{id: "PizzaFactoryPage", slot: "main", policy: "Replace"}]}),
            Paused_action_19: async () => await this.#orchestrator.sendIntent({recipient: this.#consumerOrchestrator, intentType: "getCurrentPizza", intent: {}}),
            Paused_action_20: async () => ({
                        main: this.#orchestrator.getCurrentState(),
                        supplier: await this.#orchestrator.callContract({fulfiller: this.#supplierOrchestrator, type: "binding", name: "currentState"}),
                        consumer: await this.#orchestrator.callContract({fulfiller: this.#consumerOrchestrator, type: "binding", name: "currentState"})
                    }),
            Paused_action_21: async ({workflow, action, args = {}}) => {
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
                    },
            Paused_action_22: async () => false,
            Paused_action_23: async () => {
                        if (this.#pendingFoodRequest && !this.#availablePizza) {
                            const response = await this.#orchestrator.sendIntent({
                                recipient: this.#supplierOrchestrator, intentType: "orderPizza", intent: {}
                            })
                            if (response.outcome !== "executed") console.warn("PizzaFactory | order pending")
                        }
                    },
            Paused_action_24: async () => {this.#pendingFoodRequest = true},
            Paused_action_25: async ({pizza}) => {
                        if (pizza?.type !== "pizza" || pizza.baked !== true) throw new Error("PizzaFactory | invalid pizza")
                        this.#availablePizza = pizza
                    }
        },
        guards: {
            Running_guard_11: () => !this.#deliveryPending
        }
    })
}
