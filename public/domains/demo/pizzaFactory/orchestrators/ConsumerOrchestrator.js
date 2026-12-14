import { Orchestrator } from "kuinu/Orchestrator.js"

export class ConsumerOrchestrator extends Orchestrator {
    static declaration = {
        identity: {id: "ConsumerOrchestrator", name: "ConsumerOrchestrator", type: "Orchestrator"},
        semantics: {description: "Manages hunger, pizza acceptance and consumption state.",   purpose: "Request and consume pizza", userGoal: "Feed the kuinu", guidance: "Accept pizza only when hungry."},
        relations: {represents: ["kuinu.characters:kuinu","kuinu.pizza:pizza"]},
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
            },
            intentMapping: {inbound: {
                activate: [{action: "activate"}],
                start: [{action: "start"}],
                requestFood: [{action: "requestFood"}],
                receivePizza: [{action: "receivePizza"}],
                eatingCompleted: [{action: "eatingCompleted"}],
                getCurrentPizza: [{action: "getCurrentPizza"}]
            }},
            exposure: {
                activate: {visual: true, agentic: true},
                start: {visual: true, agentic: true},
                requestFood: {visual: true, agentic: true},
                eatingCompleted: {visual: true, agentic: true},
                getCurrentPizza: {visual: true, agentic: true, semantics: {purpose: "Read current pizza consumption state"}}
            },
            dataModel: {},
            stateMachine: {
                defaultState: "Instantiated",
                rules: {
                    Instantiated: {definition: {id: 0, priority: 0}, actions: {getCurrentPizza: {action: "getCurrentPizza"},
                        activate: {interState: "Activating", target: "Ready", action: "activate"}
                    }},
                    Activating: {definition: {id: 1, priority: 0}, actions: {getCurrentPizza: {action: "getCurrentPizza"},}},
                    Ready: {definition: {id: 2, priority: 0}, actions: {getCurrentPizza: {action: "getCurrentPizza"},
                        start: {interState: "Idle", target: "Idle", action: "start"}
                    }},
                    Idle: {definition: {id: 3, priority: 0}, actions: {getCurrentPizza: {action: "getCurrentPizza"},
                        requestFood: {interState: "Idle", target: "Hungry", guard: "requestFoodAccepted"}
                    }},
                    Hungry: {definition: {id: 4, priority: 0}, actions: {getCurrentPizza: {action: "getCurrentPizza"},
                        receivePizza: {
                            guard: "validPizza",
                            interState: "Eating", target: "Eating",
                            action: "receivePizza"}
                    }},
                    Eating: {definition: {id: 5, priority: 0}, actions: {getCurrentPizza: {action: "getCurrentPizza"},
                        eatingCompleted: {interState: "Idle", target: "Idle", action: "eatingCompleted"}
                    }}
                }
            }
        }
    }

    #pizza = null
    #orchestrator = this.defineOrchestrator({
        layer: ConsumerOrchestrator.declaration.identity.id,
        outputFulfillment: () => ({
            value: {stateMachine: this.#orchestrator.getStateMachine()},
            binding: {currentState: () => this.#orchestrator.getCurrentState()}
        }),
        actions: {
            activate: async () => {},
            start: async () => {},
            receivePizza: async ({pizza}) => {this.#pizza = {...pizza}; return true},
            eatingCompleted: async () => {this.#pizza = null},
            getCurrentPizza: () => ({state: this.#orchestrator.getCurrentState(), pizza: this.#pizza ? {...this.#pizza} : null})
        },
        guards: {
            requestFoodAccepted: async () => {
                        const [response] = await this.#orchestrator.executeActions([
                            {target: "kuinu.demo.pizzaFactory.PizzaFactoryOrchestrator", action: "foodRequest", args: {}}
                        ])
                        return response.outcome === "executed" ? true : response
                    },
            validPizza: async ({pizza}) => pizza?.type === "pizza" && pizza.baked === true
        }
    })
}
