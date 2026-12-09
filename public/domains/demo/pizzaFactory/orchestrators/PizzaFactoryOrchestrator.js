import { Orchestrator } from "kuinu/Orchestrator.js"

export class PizzaFactoryOrchestrator extends Orchestrator {
    static declaration = {
        layer: "PizzaFactoryOrchestrator",
        semantics: {
            purpose: "Coordinate independent supplier and consumer workflows",
            userGoal: "Feed the kuinu",
            guidance: "Start both workflows before delivering pizza. Only acknowledge accepted deliveries."
        },
        intentContract: {
            inbound: {activate: {}, startSupplier: {}, startConsumer: {}, deliverPizza: {result: {dataType: "boolean"}}},
            outbound: {activate: {}, receivePizza: {result: {dataType: "boolean"}}, deliveryAccepted: {}}
        }
    }
    #supplier
    #consumer
    #orchestrator = this.defineOrchestrator({
        layer: PizzaFactoryOrchestrator.declaration.layer,
        intentMapping: () => ({inbound: Object.fromEntries(
            ["activate", "startSupplier", "startConsumer", "deliverPizza"].map(action => [action, [{action}]])
        )}),
        dataModel: () => ({}),
        stateMachine: () => ({defaultState: "Instantiated", rules: {
            Instantiated: {definition: {id: 0, priority: 0}, actions: {
                activate: {interState: "Running", target: "Running", action: async () => {}}
            }},
            Running: {definition: {id: 1, priority: 0}, actions: {
                activate: {action: async () => {}},
                startSupplier: {action: async () => {
                    if (this.#supplier) return
                    const supplier = await this.#orchestrator.instantiateOrchestrator({
                        id: "SupplierOrchestrator", className: "SupplierOrchestrator", domain: "kuinu.demo",
                        subscriptions: {outbound: ["activate", "deliveryAccepted"], inbound: ["deliverPizza"]}
                    })
                    await this.#send(supplier, "activate", {factory: this})
                    this.#supplier = supplier
                }},
                startConsumer: {action: async () => {
                    if (this.#consumer) return
                    const consumer = await this.#orchestrator.instantiateOrchestrator({
                        id: "ConsumerOrchestrator", className: "ConsumerOrchestrator", domain: "kuinu.demo",
                        subscriptions: {outbound: ["activate", "receivePizza"]}
                    })
                    await this.#send(consumer, "activate")
                    this.#consumer = consumer
                }},
                deliverPizza: {action: async () => {
                    if (!this.#supplier || !this.#consumer) return false
                    const response = await this.#send(this.#consumer, "receivePizza")
                    if (response.result !== true) return false
                    await this.#send(this.#supplier, "deliveryAccepted")
                    return true
                }}
            }}
        }})
    })
    async #send(recipient, intentType, intent = {}) {
        const response = await this.#orchestrator.sendIntent({recipient, intentType, intent})
        if (response.outcome !== "executed") throw new Error("PizzaFactory | intent failed: " + intentType)
        return response
    }
}
