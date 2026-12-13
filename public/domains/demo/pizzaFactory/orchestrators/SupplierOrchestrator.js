import { Orchestrator } from "kuinu/Orchestrator.js"

export class SupplierOrchestrator extends Orchestrator {
    static declaration = {
        identity: {id: "SupplierOrchestrator", name: "Supplier Orchestrator", type: "Orchestrator"},
        semantics: {description: "Manages creation, baking and delivery acceptance of the requested pizza.",   purpose: "Produce pizza on request", userGoal: "Supply a baked pizza", guidance: "Retain pizza until delivery is accepted."},
        relations: {represents: ["kuinu.pizza.pizzaBakery:pizzaBakery","kuinu.pizza:pizza"]},
        layer: {
            dataContract: {
                input: {value: {}, binding: {}, callback: {}},
                output: {
                    value: {stateMachine: {dataType: "object"}},
                    binding: {currentState: {dataType: "string"}},
                    callback: {}
                }
            },
            settingsContract: {},
            intentContract: {
                inbound: {activate: {semantics: "Activate supplier", agent: {exposed: true}}, start: {semantics: "Start supplier", agent: {exposed: true}}, orderPizza: {}, createPizza: {semantics: "Create pizza of requested variety", agent: {exposed: true}, parameters: {variety: {dataType: "string", enum: ["Margherita", "Diavola", "Prosciutto", "Hawaii"]}}}, bakePizza: {semantics: "Bake the created pizza and reach PizzaReady. Baking does not include delivery.", agent: {exposed: true}}, initializeDelivery: {semantics: "Attempt delivery of the baked pizza to the consumer. Separate from baking; use only when delivery or feeding is requested.", agent: {exposed: true}, result: {dataType: "boolean"}}, deliveryAccepted: {}, deliveryRejected: {}},
                outbound: {pizzaAvailable: {}, deliveryAttempt: {result: {dataType: "boolean"}}}
            },
            intentMapping: {inbound: {
                activate: [{action: "activate"}],
                start: [{action: "start"}],
                orderPizza: [{action: "orderPizza"}],
                createPizza: [{action: "createPizza"}],
                bakePizza: [{action: "bakePizza"}],
                initializeDelivery: [{action: "initializeDelivery"}],
                deliveryAccepted: [{action: "deliveryAccepted"}],
                deliveryRejected: [{action: "deliveryRejected"}]
            }},
            exposure: {
                activate: {visual: true, agentic: true},
                start: {visual: true, agentic: true},
                createPizza: {visual: true, agentic: true, semantics: {purpose: "Create a pizza of a declared variety"}},
                bakePizza: {visual: true, agentic: true, semantics: {purpose: "Bake the current pizza"}},
                initializeDelivery: {visual: true, agentic: true, semantics: {purpose: "Initialize delivery of the baked pizza"}}
            },
            dataModel: {},
            stateMachine: {
                defaultState: "Instantiated",
                rules: {
                    Instantiated: {definition: {id: 0, priority: 0}, actions: {
                        activate: {interState: "Activating", target: "Ready", action: "activate"}
                    }},
                    Activating: {definition: {id: 1, priority: 0}, actions: {}},
                    Ready: {definition: {id: 2, priority: 0}, actions: {
                        start: {interState: "Idle", target: "Idle", action: "start"}
                    }},
                    Idle: {definition: {id: 3, priority: 0}, actions: {
                        orderPizza: {interState: "Ordered", target: "Ordered", action: "orderPizza"}
                    }},
                    Ordered: {definition: {id: 4, priority: 0}, actions: {
                        createPizza: {guard: "validVariety", interState: "PizzaCreated", target: "PizzaCreated", action: "createPizza"}
                    }},
                    PizzaCreated: {definition: {id: 5, priority: 0}, actions: {
                        bakePizza: {interState: "PizzaReady", target: "PizzaReady", action: "bakePizza"}
                    }},
                    PizzaReady: {definition: {id: 6, priority: 0}, actions: {
                        initializeDelivery: {interState: "DeliveryPending", target: "DeliveryPending", action: "initializeDelivery"}
                    }},
                    DeliveryPending: {definition: {id: 7, priority: 0}, actions: {
                        deliveryAccepted: {interState: "Idle", target: "Idle", action: "deliveryAccepted"},
                        deliveryRejected: {interState: "PizzaReady", target: "PizzaReady", action: "deliveryRejected"}
                    }}
                }
            }
        }
    }

    #pizza = null
    #orchestrator = this.defineOrchestrator({
        layer: SupplierOrchestrator.declaration.identity.id,
        outputFulfillment: () => ({
            value: {stateMachine: this.#orchestrator.getStateMachine()},
            binding: {currentState: () => this.#orchestrator.getCurrentState()}
        }),
        actions: {
            activate: async () => {},
            start: async () => {},
            orderPizza: async () => {},
            createPizza: async ({variety}) => {this.#pizza = {type: "pizza", variety, baked: false}},
            bakePizza: async () => {
                        this.#pizza = {...this.#pizza, baked: true}
                        const [response] = await this.#orchestrator.executeActions([
                            {target: "kuinu.demo.pizzaFactory.PizzaFactoryOrchestrator", action: "pizzaAvailable", args: {pizza: {...this.#pizza}}}
                        ])
                        if (response.outcome !== "executed") throw new Error("Supplier | pizza availability notification failed")
                    },
            initializeDelivery: async () => {
                        const [response] = await this.#orchestrator.executeActions([
                            {target: "kuinu.demo.pizzaFactory.PizzaFactoryOrchestrator", action: "deliveryAttempt", args: {}}
                        ])
                        return response.outcome === "executed" && response.result === true
                    },
            deliveryAccepted: async () => {this.#pizza = null},
            deliveryRejected: async () => {}
        },
        guards: {
            validVariety: ({variety}) => ["Margherita", "Diavola", "Prosciutto", "Hawaii"].includes(variety)
        }
    })
}
