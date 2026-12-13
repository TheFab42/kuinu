import { Orchestrator } from "kuinu/Orchestrator.js"

export class ConsumerOrchestrator extends Orchestrator {
    static declaration = {
        layer: "ConsumerOrchestrator",
        semantics: {description: "Manages hunger, pizza acceptance and consumption state.", concepts: ["kuinu.characters:kuinu","kuinu.pizza:pizza"],  purpose: "Request and consume pizza", userGoal: "Feed the kuinu", guidance: "Accept pizza only when hungry."},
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
            inbound: {
                activate: {semantics: "Activate consumer", agent: {exposed: true}},
                start: {semantics: "Start consumer", agent: {exposed: true}},
                requestFood: {semantics: "Request food", agent: {exposed: true}},
                receivePizza: {result: {dataType: "boolean"}},
                eatingCompleted: {semantics: "Finish eating", agent: {exposed: true}},
                getCurrentPizza: {
                    semantics: "Return current consumption state and pizza",
                    agent: {exposed: true, query: true},
                    result: {
                        dataType: "object",
                        semantics: "Current consumer state and pizza, null when not eating",
                        properties: {
                            state: {dataType: "string", semantics: "Current consumer workflow state"},
                            pizza: {
                                dataType: "object",
                                nullable: true,
                                semantics: "Pizza actually being consumed",
                                properties: {
                                    type: {dataType: "string", semantics: "Product type: pizza"},
                                    variety: {dataType: "string", semantics: "Pizza variety"},
                                    baked: {dataType: "boolean", semantics: "Whether the pizza is baked"}
                                }
                            }
                        }
                    }
                }
            },
            outbound: {foodRequest: {}}
        }
    }

    #pizza = null
    #currentPizzaAction = {action: () => ({state: this.#orchestrator.getCurrentState(), pizza: this.#pizza ? {...this.#pizza} : null})}
    #orchestrator = this.defineOrchestrator({
        layer: ConsumerOrchestrator.declaration.layer,
        intentMapping: () => ({inbound: {
            activate: [{action: "activate"}],
            start: [{action: "start"}],
            requestFood: [{action: "requestFood"}],
            receivePizza: [{action: "receivePizza"}],
            eatingCompleted: [{action: "eatingCompleted"}],
            getCurrentPizza: [{action: "getCurrentPizza"}]
        }}),
        dataModel: () => ({}),
        outputFulfillment: () => ({
            value: {stateMachine: this.#orchestrator.getStateMachine()},
            binding: {currentState: () => this.#orchestrator.getCurrentState()}
        }),
        stateMachine: () => ({
            defaultState: "Instantiated",
            rules: {
                Instantiated: {definition: {id: 0, priority: 0}, actions: {getCurrentPizza: this.#currentPizzaAction,
                    activate: {interState: "Activating", target: "Ready", action: async () => {}}
                }},
                Activating: {definition: {id: 1, priority: 0}, actions: {getCurrentPizza: this.#currentPizzaAction,}},
                Ready: {definition: {id: 2, priority: 0}, actions: {getCurrentPizza: this.#currentPizzaAction,
                    start: {interState: "Idle", target: "Idle", action: async () => {}}
                }},
                Idle: {definition: {id: 3, priority: 0}, actions: {getCurrentPizza: this.#currentPizzaAction,
                    requestFood: {interState: "Idle", target: "Hungry", guard: async () => {
                        const [response] = await this.#orchestrator.executeActions([
                            {target: "kuinu.demo.pizzaFactory.PizzaFactoryOrchestrator", action: "foodRequest", args: {}}
                        ])
                        return response.outcome === "executed" ? true : response
                    }}
                }},
                Hungry: {definition: {id: 4, priority: 0}, actions: {getCurrentPizza: this.#currentPizzaAction,
                    receivePizza: {
                        guard: async ({pizza}) => pizza?.type === "pizza" && pizza.baked === true,
                        interState: "Eating", target: "Eating",
                        action: async ({pizza}) => {this.#pizza = {...pizza}; return true}
                    }
                }},
                Eating: {definition: {id: 5, priority: 0}, actions: {getCurrentPizza: this.#currentPizzaAction,
                    eatingCompleted: {interState: "Idle", target: "Idle", action: async () => {this.#pizza = null}}
                }}
            }
        })
    })
}
