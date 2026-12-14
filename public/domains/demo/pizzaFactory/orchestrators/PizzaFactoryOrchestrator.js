import { Orchestrator } from "kuinu/Orchestrator.js"

export class PizzaFactoryOrchestrator extends Orchestrator {
    static declaration = {
        identity: {id: "PizzaFactoryOrchestrator", name: "Pizza Factory Orchestrator", type: "Orchestrator"},
        semantics: {description: "Coordinates supplier and consumer workflows, mediates delivery and exposes factory state queries.",  purpose: "Mediate supply and demand", userGoal: "Feed the kuinu", guidance: "Delivery requires demand and a baked pizza.",
            capabilities: {
                getFactoryState: {purpose: "Read the current factory workflow states", intent: "getFactoryState", discovery: {read: "self"}},
                getCurrentPizza: {purpose: "Read the pizza currently consumed", intent: "getCurrentPizza", discovery: {read: "self"}}
            }
        },
        relations: {represents: ["kuinu.demo.pizzaFactory:pizzaFactory"]},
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
            presentation: {
                page: {component: "PizzaFactoryPage", workspace: "EntryWorkspace", target: "main", intent: "present", policy: "replace", priority: 0}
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
            exposure: {
                start: {visual: true, agentic: true, semantics: {purpose: "Start the factory workflow"}},
                pause: {visual: true, agentic: true, semantics: {purpose: "Pause deliveries"}},
                resume: {visual: true, agentic: true, semantics: {purpose: "Resume deliveries"}},
                getFactoryState: {visual: true, agentic: true, semantics: {purpose: "Read factory workflow states"}},
                createPizza: {visual: true, agentic: true, intent: "workflowAction", arguments: {workflow: "supplier", action: "createPizza"}, semantics: {purpose: "Create a pizza of a requested variety"}},
                bakePizza: {visual: true, agentic: true, intent: "workflowAction", arguments: {workflow: "supplier", action: "bakePizza"}, semantics: {purpose: "Bake the created pizza"}},
                requestFood: {visual: true, agentic: true, intent: "workflowAction", arguments: {workflow: "consumer", action: "requestFood"}, semantics: {purpose: "Request food for the consumer"}}
            },
            dataModel: {},
            stateMachine: {
                defaultState: "Instantiated",
                rules: {
                    Instantiated: {definition: {id: 0, priority: -1}, actions: {
                        activate: {interState: "Ready", target: "Ready", action: "Instantiated_activate"}
                    }},
                    Activating: {definition: {id: 1, priority: -1}, actions: {}},
                    Ready: {definition: {id: 2, priority: -1}, actions: {
                        activate: {action: "Ready_activate"},
                        getCurrentPizza: {action: "Ready_getCurrentPizza"},
                        getFactoryState: {action: "Ready_getFactoryState"},
                        workflowAction: {action: "Ready_workflowAction"},
                        deliveryAttempt: {action: "Ready_deliveryAttempt"},
                        start: {interState: "Running", target: "Running", action: "Ready_start"}
                    }},
                    Running: {definition: {id: 3, priority: -1}, actions: {
                        activate: {action: "Running_activate"},
                        getCurrentPizza: {action: "Running_getCurrentPizza"},
                        getFactoryState: {action: "Running_getFactoryState"},
                        workflowAction: {action: "Running_workflowAction"},
                        pause: {guard: "Running_pause_guard", interState: "Paused", target: "Paused", action: "Running_pause"},
                        foodRequest: {action: "Running_foodRequest"},
                        pizzaAvailable: {action: "Running_pizzaAvailable"},
                        deliveryAttempt: {action: "Running_deliveryAttempt"},
                        deliveryCancelled: {action: "Running_deliveryCancelled"},
                        deliveryCompleted: {action: "Running_deliveryCompleted"}
                    }},
                    Paused: {definition: {id: 4, priority: -1}, actions: {
                        activate: {action: "Paused_activate"},
                        getCurrentPizza: {action: "Paused_getCurrentPizza"},
                        getFactoryState: {action: "Paused_getFactoryState"},
                        workflowAction: {action: "Paused_workflowAction"},
                        deliveryAttempt: {action: "Paused_deliveryAttempt"},
                        resume: {interState: "Running", target: "Running", action: "Paused_resume"},
                        foodRequest: {action: "Paused_foodRequest"},
                        pizzaAvailable: {action: "Paused_pizzaAvailable"}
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
            Instantiated_activate: async () => {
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
                        await this.#orchestrator.requestPresentation({presentation: "page"})
                    },
            Ready_activate: async () => await this.#orchestrator.requestPresentation({presentation: "page"}),
            Ready_getCurrentPizza: async () => await this.#orchestrator.sendIntent({recipient: this.#consumerOrchestrator, intentType: "getCurrentPizza", intent: {}}),
            Ready_getFactoryState: async () => ({
                        main: this.#orchestrator.getCurrentState(),
                        supplier: await this.#orchestrator.callContract({fulfiller: this.#supplierOrchestrator, type: "binding", name: "currentState"}),
                        consumer: await this.#orchestrator.callContract({fulfiller: this.#consumerOrchestrator, type: "binding", name: "currentState"})
                    }),
            Ready_workflowAction: async ({workflow, action, args = {}}) => {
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
            Ready_deliveryAttempt: async () => false,
            Ready_start: async () => {},
            Running_activate: async () => await this.#orchestrator.requestPresentation({presentation: "page"}),
            Running_getCurrentPizza: async () => await this.#orchestrator.sendIntent({recipient: this.#consumerOrchestrator, intentType: "getCurrentPizza", intent: {}}),
            Running_getFactoryState: async () => ({
                        main: this.#orchestrator.getCurrentState(),
                        supplier: await this.#orchestrator.callContract({fulfiller: this.#supplierOrchestrator, type: "binding", name: "currentState"}),
                        consumer: await this.#orchestrator.callContract({fulfiller: this.#consumerOrchestrator, type: "binding", name: "currentState"})
                    }),
            Running_workflowAction: async ({workflow, action, args = {}}) => {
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
            Running_pause: async () => {},
            Running_foodRequest: async () => {
                        this.#pendingFoodRequest = true
                        const response = await this.#orchestrator.sendIntent({
                            recipient: this.#supplierOrchestrator, intentType: "orderPizza", intent: {}
                        })
                        if (response.outcome !== "executed") console.warn("PizzaFactory | order pending")
                    },
            Running_pizzaAvailable: async ({pizza}) => {
                        if (pizza?.type !== "pizza" || pizza.baked !== true) throw new Error("PizzaFactory | invalid pizza")
                        this.#availablePizza = pizza
                    },
            Running_deliveryAttempt: async () => {
                        if (this.#deliveryPending || !this.#pendingFoodRequest || !this.#availablePizza) return false
                        const supplierState = await this.#orchestrator.callContract({fulfiller: this.#supplierOrchestrator, type: "binding", name: "currentState"})
                        if (supplierState !== "DeliveryPending") return false
                        this.#deliveryPending = true
                        return true
                    },
            Running_deliveryCancelled: async () => {
                        if (!this.#deliveryPending) return
                        this.#deliveryPending = false
                        await this.#orchestrator.sendIntent({recipient: this.#supplierOrchestrator, intentType: "deliveryRejected", intent: {}})
                    },
            Running_deliveryCompleted: async () => {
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
            Paused_activate: async () => await this.#orchestrator.requestPresentation({presentation: "page"}),
            Paused_getCurrentPizza: async () => await this.#orchestrator.sendIntent({recipient: this.#consumerOrchestrator, intentType: "getCurrentPizza", intent: {}}),
            Paused_getFactoryState: async () => ({
                        main: this.#orchestrator.getCurrentState(),
                        supplier: await this.#orchestrator.callContract({fulfiller: this.#supplierOrchestrator, type: "binding", name: "currentState"}),
                        consumer: await this.#orchestrator.callContract({fulfiller: this.#consumerOrchestrator, type: "binding", name: "currentState"})
                    }),
            Paused_workflowAction: async ({workflow, action, args = {}}) => {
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
            Paused_deliveryAttempt: async () => false,
            Paused_resume: async () => {
                        if (this.#pendingFoodRequest && !this.#availablePizza) {
                            const response = await this.#orchestrator.sendIntent({
                                recipient: this.#supplierOrchestrator, intentType: "orderPizza", intent: {}
                            })
                            if (response.outcome !== "executed") console.warn("PizzaFactory | order pending")
                        }
                    },
            Paused_foodRequest: async () => {this.#pendingFoodRequest = true},
            Paused_pizzaAvailable: async ({pizza}) => {
                        if (pizza?.type !== "pizza" || pizza.baked !== true) throw new Error("PizzaFactory | invalid pizza")
                        this.#availablePizza = pizza
                    }
        },
        guards: {
            Running_pause_guard: () => !this.#deliveryPending
        }
    })
}
