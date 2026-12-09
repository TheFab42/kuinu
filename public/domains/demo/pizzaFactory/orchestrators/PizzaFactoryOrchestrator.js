import { Orchestrator } from "kuinu/Orchestrator.js"

export class PizzaFactoryOrchestrator extends Orchestrator {
    static declaration = {
        layer: "PizzaFactoryOrchestrator",
        semantics: {
            purpose: "Coordinate independent supplier and consumer workflows",
            userGoal: "Feed the kuinu",
            guidance: "Start both workflows before delivering pizza. Only acknowledge accepted deliveries."
        },
        dataContract: {
            input: {value: {}, binding: {}, callback: {}},
            output: {value: {}, binding: {}, callback: {}}
        },
        settingsContract: {},
        intentContract: {
            inbound: {activate: {}, pause: {}, resume: {}, startSupplier: {}, startConsumer: {}, deliverPizza: {result: {dataType: "boolean"}}},
            outbound: {activate: {}, receivePizza: {result: {dataType: "boolean"}}, deliveryAccepted: {}, showFactoryStatus: {}}
        }
    }
    #page
    #supplier
    #consumer
    #orchestrator = this.defineOrchestrator({
        layer: PizzaFactoryOrchestrator.declaration.layer,
        intentMapping: () => ({inbound: Object.fromEntries(
            ["activate", "pause", "resume", "startSupplier", "startConsumer", "deliverPizza"].map(action => [action, [{action}]])
        )}),
        dataModel: () => ({}),
        stateMachine: () => ({defaultState: "Instantiated", rules: {
            Instantiated: {definition: {id: 0, priority: -1}, actions: {
                activate: {interState: "Started", target: "Started", action: async () => {
                    await this.#orchestrator.instantiateWorkspace({id: "FactoryWorkspace", settings: {}, slots: Object.fromEntries(["controls", "supplier", "consumer"].map(slot => [slot, {max: 1, gridArea: slot, policies: ["Replace"]}])), style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: "grid", gap: "16px", padding: "20px", borderRadius: "18px", backgroundColor: "#F4EFE4", alignItems: "start", gridTemplateColumns: breakpoint === "mobile" ? "1fr" : "repeat(2, minmax(0, 1fr))", gridTemplateAreas: breakpoint === "mobile" ? '"controls" "supplier" "consumer"' : '"controls controls" "supplier consumer"'}}))})
                    this.#page = await this.#orchestrator.instantiateInteractionComponent({id: "PizzaFactoryPage", className: "PizzaFactoryPage", domain: "kuinu.demo", contract: {}, subscriptions: {outbound: ["showFactoryStatus"]}})
                    await this.#present()
                    await this.#orchestrator.requestPresentation({targetWorkspace: "FactoryWorkspace", claims: [{id: "PizzaFactoryPage", slot: "controls", policy: "Replace"}]})
                }}
            }},
            Started: {definition: {id: 1, priority: -1}, actions: {
                activate: {action: async () => await this.#present()},
                pause: {interState: "Paused", target: "Paused", action: async () => await this.#show("Paused", "Delivery paused.")},
                startSupplier: {action: async () => {
                    if (this.#supplier) return
                    const supplier = await this.#orchestrator.instantiateOrchestrator({
                        id: "SupplierOrchestrator", className: "SupplierOrchestrator", domain: "kuinu.demo",
                        targetWorkspace: "FactoryWorkspace", subscriptions: {outbound: ["activate", "deliveryAccepted"]}
                    })
                    await this.#send(supplier, "activate", {factory: this})
                    this.#supplier = supplier
                    await this.#show("Started", "Supplier started.")
                }},
                startConsumer: {action: async () => {
                    if (this.#consumer) return
                    const consumer = await this.#orchestrator.instantiateOrchestrator({
                        id: "ConsumerOrchestrator", className: "ConsumerOrchestrator", domain: "kuinu.demo",
                        targetWorkspace: "FactoryWorkspace", subscriptions: {outbound: ["activate", "receivePizza"]}
                    })
                    await this.#send(consumer, "activate")
                    this.#consumer = consumer
                    await this.#show("Started", "Consumer started.")
                }},
                deliverPizza: {action: async () => {
                    if (!this.#supplier || !this.#consumer) {
                        await this.#show("Started", "Start both Orchestrators before delivering pizza.")
                        return false
                    }
                    const response = await this.#send(this.#consumer, "receivePizza")
                    if (response.result !== true) {
                        await this.#show("Started", "The kuinu is still eating. Try again shortly.")
                        return false
                    }
                    await this.#send(this.#supplier, "deliveryAccepted")
                    await this.#show("Started", "Pizza delivered!")
                    return true
                }}
            }},
            Paused: {definition: {id: 2, priority: -1}, actions: {
                activate: {action: async () => await this.#present()},
                resume: {interState: "Started", target: "Started", action: async () => await this.#show("Started", "")},
                deliverPizza: {action: async () => {
                    await this.#show("Paused", "Cannot deliver pizza while the Main Orchestrator is paused.")
                    return false
                }}
            }}
        }})
    })
    async #show(state, message) {
        await this.#send(this.#page, "showFactoryStatus", {state, message, supplierStarted: Boolean(this.#supplier), consumerStarted: Boolean(this.#consumer)})
    }
    async #present() {
        await this.#orchestrator.requestPresentation({claims: [{id: "FactoryWorkspace", slot: "main", policy: "Replace"}]})
    }
    async #send(recipient, intentType, intent = {}) {
        const response = await this.#orchestrator.sendIntent({recipient, intentType, intent})
        if (response.outcome !== "executed") throw new Error("PizzaFactory | intent failed: " + intentType)
        return response
    }
}
