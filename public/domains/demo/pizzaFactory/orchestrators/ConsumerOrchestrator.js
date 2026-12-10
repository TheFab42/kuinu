import { Orchestrator } from "kuinu/Orchestrator.js"

export class ConsumerOrchestrator extends Orchestrator {
    static declaration = {
        layer: "ConsumerOrchestrator",
        semantics: {purpose: "Request and consume pizza", userGoal: "Feed the kuinu", guidance: "Accept pizza only when hungry."},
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
            inbound: {activate: {}, start: {}, requestFood: {}, receivePizza: {result: {dataType: "boolean"}}, eatingCompleted: {}},
            outbound: {foodRequest: {}}
        }
    }

    #orchestrator = this.defineOrchestrator({
        layer: ConsumerOrchestrator.declaration.layer,
        intentMapping: () => ({inbound: {
            activate: [{action: "activate"}],
            start: [{action: "start"}],
            requestFood: [{action: "requestFood"}],
            receivePizza: [{action: "receivePizza"}],
            eatingCompleted: [{action: "eatingCompleted"}]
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
                    requestFood: {interState: "Hungry", target: "Hungry", action: async () => {
                        const [response] = await this.#orchestrator.executeActions([
                            {target: "kuinu.demo.PizzaFactoryOrchestrator", action: "foodRequest", args: {}}
                        ])
                        if (response.outcome !== "executed") throw new Error("Consumer | food request failed")
                    }}
                }},
                Hungry: {definition: {id: 4, priority: 0}, actions: {
                    receivePizza: {
                        guard: async ({pizza}) => pizza?.type === "pizza" && pizza.baked === true,
                        interState: "Eating", target: "Eating",
                        action: async () => true
                    }
                }},
                Eating: {definition: {id: 5, priority: 0}, actions: {
                    eatingCompleted: {interState: "Idle", target: "Idle", action: async () => {}}
                }}
            }
        })
    })
}
