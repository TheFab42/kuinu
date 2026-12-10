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
            inbound: {getFactoryState: {result: {dataType: "object"}}, createPizza: {result: {dataType: "object"}}, bakePizza: {result: {dataType: "object"}}, feedConsumer: {result: {dataType: "object"}}, activate: {}, pause: {}, resume: {}, startSupplier: {}, startConsumer: {}, deliverPizza: {result: {dataType: "boolean"}}},
            outbound: {getSupplierState: {result: {dataType: "string", enum: ["Idle", "PizzaCreated", "PizzaBaked"]}}, getConsumerState: {result: {dataType: "string", enum: ["Idle", "Eating"]}}, createPizza: {}, bakePizza: {}, feedConsumer: {result: {dataType: "boolean"}}, activate: {}, receivePizza: {result: {dataType: "boolean"}}, deliveryAccepted: {}, showFactoryStatus: {}}
        }
    }
    #page
    #supplier
    #consumer
    #supplierOrchestrator
    #consumerOrchestrator
    #orchestrator = this.defineOrchestrator({
        layer: PizzaFactoryOrchestrator.declaration.layer,
        intentMapping: () => ({inbound: Object.fromEntries(
            ["getFactoryState", "createPizza", "bakePizza", "feedConsumer", "activate", "pause", "resume", "startSupplier", "startConsumer", "deliverPizza"].map(action => [action, [{action}]])
        )}),
        dataModel: () => ({}),
        stateMachine: () => ({defaultState: "Instantiated", rules: {
            Instantiated: {definition: {id: 0, priority: 0}, actions: {
                activate: {interState: "Started", target: "Started", action: async () => {
                    //await this.#orchestrator.instantiateWorkspace({id: "FactoryLayout", settings: {}, slots: Object.fromEntries(["visual", "agent"].map(slot => [slot, {max: 1, gridArea: slot, policies: ["Replace"]}])), style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: "grid", gap: "16px", padding: "20px", alignItems: "start", gridTemplateColumns: breakpoint === "mobile" ? "minmax(0, 1fr)" : "minmax(0, 2fr) minmax(280px, 1fr)", gridTemplateAreas: breakpoint === "mobile" ? '"visual" "agent"' : '"visual agent"'}}))})
                    //await this.#orchestrator.instantiateWorkspace({id: "FactoryWorkspace", settings: {}, slots: Object.fromEntries(["controls", "supplier", "consumer", "footer"].map(slot => [slot, {max: 1, gridArea: slot, policies: ["Replace"]}])), style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: "grid", gap: "12px", padding: "16px", border: "1px solid #d4cbb9", borderRadius: "18px", backgroundColor: "#F4EFE4", alignItems: "start", gridTemplateColumns: breakpoint === "mobile" ? "minmax(0, 1fr)" : "repeat(2, minmax(0, 1fr))", gridTemplateAreas: breakpoint === "mobile" ? '"controls" "supplier" "consumer" "footer"' : '"controls controls" "supplier consumer" "footer footer"'}}))})
                    this.#supplierOrchestrator = await this.#orchestrator.instantiateOrchestrator({
                        id: "SupplierOrchestrator", className: "SupplierOrchestrator", domain: "kuinu.demo",
                        //subscriptions: {outbound: ["activate", "deliveryAccepted", "getSupplierState", "createPizza", "bakePizza", "feedConsumer"]}
                    })
                    this.#consumerOrchestrator = await this.#orchestrator.instantiateOrchestrator({
                        id: "ConsumerOrchestrator", className: "ConsumerOrchestrator", domain: "kuinu.demo",
                        //subscriptions: {outbound: ["activate", "deliveryAccepted", "getConsumerState", "createPizza", "bakePizza", "feedConsumer"]}
                    })

                    const consumerStateMachine = await this.#orchestrator.callContract({
                        fulfiller: this.#consumerOrchestrator,
                        type: "value",
                        name: "stateMachine"
                    })

                    console.log(consumerStateMachine)
                    await this.#orchestrator.instantiateInteractionComponent({
                        id: "PizzaFactoryPage", className: "PizzaFactoryPage", domain: "kuinu.demo", 
                        contract: {
                            value: {
                                stateMachineMain: this.#orchestrator.getStateMachine(),
                                stateMachineSupplier: await this.#orchestrator.callContract({
                                        fulfiller: this.#supplierOrchestrator,
                                        type: "value",
                                        name: "stateMachine"
                                    }),
                                stateMachineConsumer: await this.#orchestrator.callContract({
                                        fulfiller: this.#consumerOrchestrator,
                                        type: "value",
                                        name: "stateMachine"
                                    }),
                            },
                            callback: {
                                stateMain: ()=>{return this.state},
                                stateSupplier: ()=>{return this.#supplierOrchestrator.state},
                                stateConsumer: ()=>{return this.#consumerOrchestrator.state}
                            }
                        }, 
                        subscriptions: {outbound: ["showFactoryStatus"]}})
                    //await this.#present()
                    await this.#orchestrator.requestPresentation({claims: [{id: "PizzaFactoryPage", slot: "main", policy: "Replace"}]})

/*                     await this.#orchestrator.requestPresentation({targetWorkspace: "FactoryLayout", claims: [{id: "FactoryWorkspace", slot: "visual", policy: "Replace"}, {id: "AgentPanel", slot: "agent", policy: "Replace"}]})
                    await this.#orchestrator.requestPresentation({targetWorkspace: "FactoryWorkspace", claims: [
                        {id: "PizzaFactoryPage", slot: "controls", policy: "Replace"},
                        {id: "SupplierPreview", slot: "supplier", policy: "Replace"},
                        {id: "ConsumerPreview", slot: "consumer", policy: "Replace"},
                        {id: "FactoryFooter", slot: "footer", policy: "Replace"}
                    ]}) */

                }}
            }},
            Started: {definition: {id: 1, priority: 0}, actions: {
                getFactoryState: {action: async () => ({main: "Started", supplier: this.#supplier ? (await this.#send(this.#supplier, "getSupplierState")).result : "NotStarted", consumer: this.#consumer ? (await this.#send(this.#consumer, "getConsumerState")).result : "NotStarted"})},
                createPizza: {action: async () => await this.#supplierAction("createPizza")},
                bakePizza: {action: async () => await this.#supplierAction("bakePizza")},
                feedConsumer: {action: async () => await this.#supplierAction("feedConsumer")},
                activate: {action: async () => await this.#present()},
                pause: {interState: "Paused", target: "Paused", action: async () => await this.#show("Paused", "Delivery paused.")},
                startSupplier: {action: async () => {
                    if (this.#supplier) return

                    await this.#send(supplier, "activate", {factory: this})
                    this.#supplier = supplier
                    await this.#show("Started", "Supplier started.")
                }},
                startConsumer: {action: async () => {
                    if (this.#consumer) return
                    const consumer = await this.#orchestrator.instantiateOrchestrator({
                        id: "ConsumerOrchestrator", className: "ConsumerOrchestrator", domain: "kuinu.demo",
                        targetWorkspace: "FactoryWorkspace", subscriptions: {outbound: ["activate", "receivePizza", "getConsumerState"]}
                    })
                    await this.#send(consumer, "activate")
                    this.#consumer = consumer
                    await this.#show("Started", "Consumer started.")
                }},
                deliverPizza: {action: async ({pizza}) => {
                    if (pizza?.type !== "pizza" || pizza.baked !== true) {
                        await this.#show("Started", "Delivery rejected: no baked pizza supplied.")
                        return false
                    }
                    if (!this.#supplier || !this.#consumer) {
                        await this.#show("Started", "Start both Orchestrators before delivering pizza.")
                        return false
                    }
                    const response = await this.#send(this.#consumer, "receivePizza", {pizza})
                    if (response.result !== true) {
                        await this.#show("Started", "The kuinu is still eating. Try again shortly.")
                        return false
                    }
                    await this.#send(this.#supplier, "deliveryAccepted")
                    await this.#show("Started", "Pizza delivered!")
                    return true
                }}
            }},
            Paused: {definition: {id: 2, priority: 0}, actions: {
                getFactoryState: {action: async () => ({main: "Paused", supplier: this.#supplier ? (await this.#send(this.#supplier, "getSupplierState")).result : "NotStarted", consumer: this.#consumer ? (await this.#send(this.#consumer, "getConsumerState")).result : "NotStarted"})},
                createPizza: {action: async () => await this.#supplierAction("createPizza")},
                bakePizza: {action: async () => await this.#supplierAction("bakePizza")},
                feedConsumer: {action: async () => await this.#supplierAction("feedConsumer")},
                activate: {action: async () => await this.#present()},
                resume: {interState: "Started", target: "Started", action: async () => await this.#show("Started", "")},
                deliverPizza: {action: async () => {
                    await this.#show("Paused", "Cannot deliver pizza while the Main Orchestrator is paused.")
                    return false
                }}
            }}
        }})
    })
    async #supplierAction(intentType) {
        if (!this.#supplier) return {outcome: "rejected", message: "Supplier not started"}
        return await this.#orchestrator.sendIntent({recipient: this.#supplier, intentType, intent: {}})
    }
    async #show(state, message) {
        await this.#send(this.#page, "showFactoryStatus", {state, message, supplierStarted: Boolean(this.#supplier), consumerStarted: Boolean(this.#consumer)})
    }
    async #present() {
       // await this.#orchestrator.requestPresentation({claims: [{id: "FactoryLayout", slot: "main", policy: "Replace"}]})
    }
    async #send(recipient, intentType, intent = {}) {
        const response = await this.#orchestrator.sendIntent({recipient, intentType, intent})
        if (response.outcome !== "executed") throw new Error("PizzaFactory | intent failed: " + intentType)
        return response
    }
}
