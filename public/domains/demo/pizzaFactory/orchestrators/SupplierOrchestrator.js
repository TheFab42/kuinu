import { Orchestrator } from "kuinu/Orchestrator.js"

export class SupplierOrchestrator extends Orchestrator {
    static declaration = {
        layer: "SupplierOrchestrator",
        semantics: {
            purpose: "Create, bake and deliver one pizza at a time",
            userGoal: "Supply pizza to the consumer",
            guidance: "Create before baking, bake before delivery. A rejected delivery retains the baked pizza."
        },
        intentContract: {
            inbound: {
                activate: {}, pause: {}, resume: {}, createPizza: {}, bakePizza: {},
                feedConsumer: {result: {dataType: "boolean"}},
                getSupplierState: {result: {dataType: "string", enum: ["Idle", "PizzaCreated", "PizzaBaked", "PausedIdle", "PausedPizzaCreated", "PausedPizzaBaked"]}},
                deliveryAccepted: {}
            },
            outbound: {showBakeryState: {}, deliverPizza: {result: {dataType: "boolean"}}}
        }
    }
    #bakery
    #factory
    #orchestrator = this.defineOrchestrator({
        layer: SupplierOrchestrator.declaration.layer,
        intentMapping: () => ({inbound: Object.fromEntries(
            ["activate", "pause", "resume", "createPizza", "bakePizza", "feedConsumer", "getSupplierState", "deliveryAccepted"].map(action => [action, [{action}]])
        )}),
        dataModel: () => ({}),
        stateMachine: () => ({defaultState: "Instantiated", rules: {
            Instantiated: {definition: {id: 0, priority: 0}, actions: {
                activate: {interState: "Activating", target: "Idle", action: async ({factory}) => {
                    if (!factory) throw new Error("Supplier | factory recipient required")
                    this.#factory = factory
                    this.#bakery = await this.#orchestrator.instantiateInteractionComponent({
                        id: "Bakery", className: "Bakery", domain: "kuinu.demo", contract: {},
                        subscriptions: {outbound: ["showBakeryState"]}
                    })
                    await this.#orchestrator.requestPresentation({claims: [{id: "Bakery", slot: "supplier", policy: "Replace"}]})
                }}
            }},
            PausedIdle: {definition: {id: 5, priority: 0}, actions: {
                getSupplierState: {action: () => "PausedIdle"},
                resume: {interState: "Idle", target: "Idle", action: async () => await this.#show("Idle", false)}
            }},
            PausedPizzaCreated: {definition: {id: 6, priority: 0}, actions: {
                getSupplierState: {action: () => "PausedPizzaCreated"},
                resume: {interState: "PizzaCreated", target: "PizzaCreated", action: async () => await this.#show("PizzaCreated", false)}
            }},
            PausedPizzaBaked: {definition: {id: 7, priority: 0}, actions: {
                getSupplierState: {action: () => "PausedPizzaBaked"},
                resume: {interState: "PizzaBaked", target: "PizzaBaked", action: async () => await this.#show("PizzaBaked", false)}
            }},
            Activating: {definition: {id: 1, priority: 0}, actions: {}},
            Idle: {definition: {id: 2, priority: 0}, actions: {
                pause: {interState: "PausedIdle", target: "PausedIdle", action: async () => await this.#show("Idle", true)},
                getSupplierState: {action: () => "Idle"},
                createPizza: {interState: "PizzaCreated", target: "PizzaCreated", action: async () => {await this.#show("PizzaCreated")}}
            }},
            PizzaCreated: {definition: {id: 3, priority: 0}, actions: {
                pause: {interState: "PausedPizzaCreated", target: "PausedPizzaCreated", action: async () => await this.#show("PizzaCreated", true)},
                getSupplierState: {action: () => "PizzaCreated"},
                bakePizza: {interState: "PizzaBaked", target: "PizzaBaked", action: async () => {await this.#show("PizzaBaked")}}
            }},
            PizzaBaked: {definition: {id: 4, priority: 0}, actions: {
                pause: {interState: "PausedPizzaBaked", target: "PausedPizzaBaked", action: async () => await this.#show("PizzaBaked", true)},
                getSupplierState: {action: () => "PizzaBaked"},
                feedConsumer: {action: async () => {
                    const response = await this.#orchestrator.sendIntent({
                        recipient: this.#factory, intentType: "deliverPizza", intent: {}
                    })
                    if (response.outcome !== "executed") throw new Error("Supplier | delivery request failed")
                    return response.result === true
                }},
                deliveryAccepted: {interState: "Idle", target: "Idle", action: async () => {await this.#show("Idle")}}
            }}
        }})
    })
    async #show(state, paused = false) {
        const response = await this.#orchestrator.sendIntent({
            recipient: this.#bakery, intentType: "showBakeryState", intent: {state, paused}
        })
        if (response.outcome !== "executed") throw new Error("Supplier | bakery update failed")
    }
}
