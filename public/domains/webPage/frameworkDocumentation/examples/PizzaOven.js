import { InteractionComponent } from "kuinu/InteractionComponent.js"

// Documentation example: the owner controls the real baking workflow.
// This component represents the oven's interaction state, not business logic.
// Register the class and authorize its intents before instantiating it.
export class PizzaOven extends InteractionComponent {

    // CLASS DECLARATION — discoverable interface, independent of any instance.
    static declaration = {
        layer: "PizzaOven",

        // Semantics describe the component to developers and agent consumers.
        semantics: {
            purpose: "Visualize a pizza oven and request baking",
            userGoal: "See the oven state and request a pizza",
            guidance: "The owner confirms when baking starts and finishes"
        },

        // Workspace settings are read through the layer's protected API.
        settingsContract: {
            color: {dataType: "string"}
        },

        // Input is fulfilled by the owner; output is fulfilled by this instance.
        // Values are supplied directly, bindings are evaluated on demand,
        // and callbacks expose callable behavior.
        dataContract: {
            input: {
                value: {ovenName: {dataType: "string", defaultValue: "Pizza oven"}},
                binding: {pizzaName: {dataType: "string"}},
                callback: {}
            },
            output: {
                value: {
                    pizzaType: {dataType: "string", enum: {resolve: "availablePizzaTypes"}}
                },
                binding: {ovenState: {dataType: "string"}},
                callback: {}
            }
        },

        // Intent contracts declare communication, including typed results.
        // Domain authorization and subscriptions govern actual communication.
        intentContract: {
            inbound: {
                bakingStarted: {},
                bakingCompleted: {},
                reset: {},
                getOvenState: {result: {dataType: "string"}}
            },
            outbound: {
                bakeRequested: {}
            }
        }
    }

    // INSTANCE DEFINITION — behavior and fulfillment for this particular oven.
    #interactionComponent = this.defineInteractionComponent({
        layer: PizzaOven.declaration.layer,

        // Map incoming messages to deterministic state-machine actions.
        intentMapping: () => ({
            inbound: {
                bakingStarted: [{action: "bakingStarted"}],
                bakingCompleted: [{action: "bakingCompleted"}],
                reset: [{action: "reset"}],
                getOvenState: [{action: "getOvenState"}]
            }
        }),

        // Resolve attributes from contracts or derive them from other attributes.
        // Resolution entries are tried in order; default is the final fallback.
        dataModel: () => ({
            ovenName: {
                dataType: "string",
                resolve: [{method: "value", source: "ovenName"}],
                default: "Pizza oven"
            },
            pizzaName: {
                dataType: "string",
                resolve: [{method: "binding", source: "pizzaName"}]
            },
            caption: {
                dataType: "string",
                resolve: [{
                    method: "derive",
                    source: "ovenName",
                    modifier: name => name + " — ready for interaction"
                }]
            }
        }),

        // Runtime enum providers are instance behavior, not static contracts.
        enumResolvers: {
            availablePizzaTypes: async () => ["Margherita", "Diavola"]
        },

        // Every declared output has a matching instance fulfillment.
        outputFulfillment: () => ({
            value: {pizzaType: "Margherita"},
            binding: {ovenState: () => this.#interactionComponent.getCurrentState()},
            callback: {}
        }),

        // Only actions declared for the current state can execute.
        // An interState is visible during an action; target is the final state.
        // Queries can return a typed result without changing state.
        stateMachine: () => ({
            defaultState: "Idle",
            rules: {
                Idle: {
                    definition: {id: 0, priority: 0},
                    actions: {
                        getOvenState: {action: () => "Idle"},
                        bakingStarted: {
                            interState: "Baking",
                            target: "Baking",
                            action: async () => this.#refreshStatus()
                        }
                    }
                },
                Baking: {
                    definition: {id: 1, priority: 0},
                    actions: {
                        getOvenState: {action: () => "Baking"},
                        bakingCompleted: {
                            interState: "Ready",
                            target: "Ready",
                            action: async () => this.#refreshStatus()
                        }
                    }
                },
                Ready: {
                    definition: {id: 2, priority: 0},
                    actions: {
                        getOvenState: {action: () => "Ready"},
                        reset: {
                            interState: "Idle",
                            target: "Idle",
                            action: async () => this.#refreshStatus()
                        }
                    }
                }
            }
        }),

        // Compose reusable UI elements and fulfill their contracts.
        // The state machine and contracts do not depend on this visual version.
        UIdefinition: () => ({
            default: {
                shell: {
                    parent: this,
                    className: "BasicInteractionComponent",
                    style: [{when: {}, style: {display: "grid", gap: "12px", padding: "16px"}}]
                },
                heading: {
                    parent: "shell",
                    className: "TextElement",
                    contractFulfillment: {
                        binding: {value: async () => await this.#interactionComponent.data("caption")}
                    }
                },
                status: {
                    parent: "shell",
                    className: "TextElement",
                    contractFulfillment: {
                        binding: {value: () => this.#interactionComponent.getCurrentState()}
                    },
                    style: [{when: {}, style: {color: () => this.#interactionComponent.setting("color") ?? "#333333"}}]
                },
                bakeButton: {
                    parent: "shell",
                    className: "FabElement",
                    parameters: {tag: "button", innerHTML: "Request baking"},
                    events: [{event: "click", function: async () => await this.#requestBaking()}]
                }
            }
        })
    })

    async #refreshStatus() {
        await this.#interactionComponent.refreshInteractionComponent("status")
    }

    // Request business action from the owner; never call a backend from the IC.
    // Inspect the protocol response instead of assuming delivery means execution.
    async #requestBaking() {
        if (this.#interactionComponent.getCurrentState() !== "Idle") return
        const pizza = await this.#interactionComponent.data("pizzaName")
        const response = await this.#interactionComponent.intent2Owner({
            type: "bakeRequested",
            intent: {pizza}
        })
        if (response.outcome !== "executed") {
            console.warn("PizzaOven | baking request not executed", response)
        }
        return response
    }
}
