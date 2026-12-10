import { Orchestrator } from "kuinu/Orchestrator.js"

export class SupplierOrchestrator extends Orchestrator {
    static declaration = {
        layer: "SupplierOrchestrator",
        semantics: {
            purpose: "Create, bake and deliver one pizza at a time",
            userGoal: "Supply pizza to the consumer",
            guidance: "Create before baking, bake before delivery. A rejected delivery retains the baked pizza."
        },
        dataContract: {
            input: {
                value: {}, 
                binding: {}, 
                callback: {}
            },
            output: {
                value: {
                    stateMachine: {dataType: "object"}
                }, 
                binding: {}, 
                callback: {}
            }
        },
        settingsContract: {},
        intentContract: {
            inbound: {
                activate: {}, createPizza: {}, bakePizza: {},
                feedConsumer: {result: {dataType: "boolean"}},
                getSupplierState: {result: {dataType: "string", enum: ["Idle", "PizzaCreated", "PizzaBaked"]}},
                deliveryAccepted: {}
            },
            outbound: {showBakeryState: {}, showFeedback: {}, deliverPizza: {result: {dataType: "boolean"}}}
        }
    }
    #bakery
    #factory
    #orchestrator = this.defineOrchestrator({
        layer: SupplierOrchestrator.declaration.layer,
        intentMapping: () => ({inbound: Object.fromEntries(
            ["activate", "createPizza", "bakePizza", "feedConsumer", "getSupplierState", "deliveryAccepted"].map(action => [action, [{action}]])
        )}),
        dataModel: () => ({}),
        outputFulfillment: () => ({
            value: {
                stateMachine: this.#orchestrator.getStateMachine()
            }
        }),
        stateMachine: () => ({defaultState: "Instantiated", rules: {
            Instantiated: {definition: {id: 0, priority: 0}, actions: {
                activate: {interState: "Activating", target: "Idle", action: async ({factory}) => {
                    if (!factory) throw new Error("Supplier | factory recipient required")
                    this.#factory = factory
                    this.#bakery = await this.#orchestrator.instantiateInteractionComponent({
                        id: "Bakery", className: "Bakery", domain: "kuinu.demo", contract: {},
                        subscriptions: {outbound: ["showBakeryState", "showFeedback"]}
                    })
                    await this.#orchestrator.requestPresentation({claims: [{id: "Bakery", slot: "supplier", policy: "Replace"}]})
                }}
            }},
            Activating: {definition: {id: 1, priority: 0}, actions: {}},
            Idle: {definition: {id: 2, priority: 0}, actions: {
                getSupplierState: {action: () => "Idle"},
                createPizza: {interState: "PizzaCreated", target: "PizzaCreated", action: async () => {await this.#show("PizzaCreated")}}
            }},
            PizzaCreated: {definition: {id: 3, priority: 0}, actions: {
                getSupplierState: {action: () => "PizzaCreated"},
                bakePizza: {interState: "PizzaBaked", target: "PizzaBaked", action: async () => {await this.#show("PizzaBaked")}}
            }},
            PizzaBaked: {definition: {id: 4, priority: 0}, actions: {
                getSupplierState: {action: () => "PizzaBaked"},
                feedConsumer: {action: async () => {
                    const response = await this.#orchestrator.sendIntent({
                        recipient: this.#factory, intentType: "deliverPizza", intent: {pizza: {type: "pizza", baked: true}}
                    })
                    const accepted = response.outcome === "executed" && response.result === true
                    await this.#orchestrator.sendIntent({recipient: this.#bakery, intentType: "showFeedback", intent: {message: accepted ? "Pizza delivered!" : "Delivery rejected. Baked pizza retained."}})
                    return accepted
                }},
                deliveryAccepted: {interState: "Idle", target: "Idle", action: async () => {await this.#show("Idle")}}
            }}
        }})
    })
    async #show(state) {
        const response = await this.#orchestrator.sendIntent({
            recipient: this.#bakery, intentType: "showBakeryState", intent: {state, message: {Idle: "Ready for another pizza.", PizzaCreated: "Pizza created.", PizzaBaked: "Pizza baked. Ready for delivery."}[state]}
        })
        if (response.outcome !== "executed") throw new Error("Supplier | bakery update failed")
    }
}
