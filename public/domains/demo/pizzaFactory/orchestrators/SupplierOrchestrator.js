import { Orchestrator } from "kuinu/Orchestrator.js"

export class SupplierOrchestrator extends Orchestrator {
    static declaration = {
        layer: "SupplierOrchestrator",
        semantics: {description: "Manages creation, baking and delivery acceptance of the requested pizza.", concepts: ["kuinu.pizza.pizzaBakery:pizzaBakery","kuinu.pizza:pizza"],  purpose: "Produce pizza on request", userGoal: "Supply a baked pizza", guidance: "Retain pizza until delivery is accepted."},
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
        }
    }

    #pizza = null
    #orchestrator = this.defineOrchestrator({
        layer: SupplierOrchestrator.declaration.layer,
        intentMapping: () => ({inbound: {
            activate: [{action: "activate"}],
            start: [{action: "start"}],
            orderPizza: [{action: "orderPizza"}],
            createPizza: [{action: "createPizza"}],
            bakePizza: [{action: "bakePizza"}],
            initializeDelivery: [{action: "initializeDelivery"}],
            deliveryAccepted: [{action: "deliveryAccepted"}],
            deliveryRejected: [{action: "deliveryRejected"}]
        }}),
        dataModel: () => ({}),
        outputFulfillment: () => ({
            value: {stateMachine: this.#orchestrator.getStateMachine()},
            binding: {currentState: () => this.#orchestrator.getCurrentState()}
        }),
        stateMachine: () => ({
            defaultState: "Instantiated",
            rules: {
                Instantiated: {definition: {id: 0, priority: 0}, actions: {
                    activate: {interState: "Activating", target: "Ready", action: async () => {}}
                }},
                Activating: {definition: {id: 1, priority: 0}, actions: {}},
                Ready: {definition: {id: 2, priority: 0}, actions: {
                    start: {interState: "Idle", target: "Idle", action: async () => {}}
                }},
                Idle: {definition: {id: 3, priority: 0}, actions: {
                    orderPizza: {interState: "Ordered", target: "Ordered", action: async () => {}}
                }},
                Ordered: {definition: {id: 4, priority: 0}, actions: {
                    createPizza: {guard: ({variety}) => ["Margherita", "Diavola", "Prosciutto", "Hawaii"].includes(variety), interState: "PizzaCreated", target: "PizzaCreated", action: async ({variety}) => {this.#pizza = {type: "pizza", variety, baked: false}}}
                }},
                PizzaCreated: {definition: {id: 5, priority: 0}, actions: {
                    bakePizza: {interState: "PizzaReady", target: "PizzaReady", action: async () => {
                        this.#pizza = {...this.#pizza, baked: true}
                        const [response] = await this.#orchestrator.executeActions([
                            {target: "kuinu.demo.pizzaFactory.PizzaFactoryOrchestrator", action: "pizzaAvailable", args: {pizza: {...this.#pizza}}}
                        ])
                        if (response.outcome !== "executed") throw new Error("Supplier | pizza availability notification failed")
                    }}
                }},
                PizzaReady: {definition: {id: 6, priority: 0}, actions: {
                    initializeDelivery: {interState: "DeliveryPending", target: "DeliveryPending", action: async () => {
                        const [response] = await this.#orchestrator.executeActions([
                            {target: "kuinu.demo.pizzaFactory.PizzaFactoryOrchestrator", action: "deliveryAttempt", args: {}}
                        ])
                        return response.outcome === "executed" && response.result === true
                    }}
                }},
                DeliveryPending: {definition: {id: 7, priority: 0}, actions: {
                    deliveryAccepted: {interState: "Idle", target: "Idle", action: async () => {this.#pizza = null}},
                    deliveryRejected: {interState: "PizzaReady", target: "PizzaReady", action: async () => {}}
                }}
            }
        })
    })
}
