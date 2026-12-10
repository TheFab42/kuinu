import { Orchestrator } from "kuinu/Orchestrator.js"

export class ConsumerOrchestrator extends Orchestrator {
    static declaration = {
        layer: "ConsumerOrchestrator",
        semantics: {
            purpose: "Accept pizza when idle and reject additional pizza while eating",
            userGoal: "Feed the kuinu",
            guidance: "Query getConsumerState before delivery. receivePizza returns true when accepted and false when busy."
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
                activate: {},
                receivePizza: {result: {dataType: "boolean"}},
                getConsumerState: {result: {dataType: "string", enum: ["Idle", "Eating"]}},
                eatingCompleted: {}
            },
            outbound: {startEating: {}, showIdle: {}, showFeedback: {}}
        }
    }

    #eatingDuration = 5000
    #consumer
    #orchestrator = this.defineOrchestrator({
        layer: ConsumerOrchestrator.declaration.layer,
        intentMapping: () => ({inbound: Object.fromEntries(
            ["activate", "receivePizza", "getConsumerState", "eatingCompleted"].map(action => [action, [{action}]])
        )}),
        dataModel: () => ({}),
        outputFulfillment: () => ({
            value: {
                stateMachine: this.#orchestrator.getStateMachine()
            }
            //this.#orchestrator.getStateMachine()
        }),
        stateMachine: () => ({defaultState: "Instantiated", rules: {
            Instantiated: {definition: {id: 0, priority: 0}, actions: {
                activate: {interState: "Activating", target: "Idle", action: async () => {
                    this.#consumer = await this.#orchestrator.instantiateInteractionComponent({
                        id: "HungryKuinu", className: "HungryKuinu", domain: "kuinu.demo",
                        contract: {}, subscriptions: {outbound: ["startEating", "showIdle", "showFeedback"]}
                    })
                    await this.#orchestrator.requestPresentation({claims: [{id: "HungryKuinu", slot: "consumer", policy: "Replace"}]})
                }}
            }},
            Activating: {definition: {id: 1, priority: 0}, actions: {}},
            Idle: {definition: {id: 2, priority: 0}, actions: {
                getConsumerState: {action: () => "Idle"},
                receivePizza: {guard: async ({pizza}) => {
                    if (pizza?.type === "pizza" && pizza.baked === true) return true
                    await this.#feedback("No baked pizza supplied. Ask the bakery!")
                    return false
                }, interState: "Eating", target: "Eating", action: async ({pizza}) => {
                    const response = await this.#orchestrator.sendIntent({
                        recipient: this.#consumer, intentType: "startEating", intent: {duration: this.#eatingDuration, pizza}
                    })
                    if (response.outcome !== "executed") throw new Error("Consumer | could not start eating")
                    return true
                }}
            }},
            Eating: {definition: {id: 3, priority: 0}, actions: {
                getConsumerState: {action: () => "Eating"},
                receivePizza: {action: async () => {await this.#feedback("Cannot receive pizza while eating."); return false}},
                eatingCompleted: {interState: "Eating", target: "Idle", action: async () => {
                    const response = await this.#orchestrator.sendIntent({
                        recipient: this.#consumer, intentType: "showIdle", intent: {}
                    })
                    if (response.outcome !== "executed") throw new Error("Consumer | could not finish eating")
                }}
            }}
        }})
    })
    async #feedback(message) {
        await this.#orchestrator.sendIntent({recipient: this.#consumer, intentType: "showFeedback", intent: {message}})
    }
}
