import { InteractionComponent } from "kuinu/InteractionComponent.js"

// Reference example: the owner controls the actual baking workflow.
// This IC owns interaction behavior, not business decisions or API access.
// Registration, domain authorization and owner fulfillment are prerequisites.
export class PizzaOven extends InteractionComponent {
    static declaration = {
        // Stable class identity; runtime instances have separate identities.
        identity: {id: "PizzaOven", name: "Pizza Oven", type: "InteractionComponent"},
        semantics: {
            description: "Visualizes an oven and requests baking from its owner.",
            purpose: "Represent the oven's interaction state",
            userGoal: "See oven status and request a pizza",
            guidance: "The owner confirms when baking starts and finishes."
        },
        // Semantic relationships describe meaning, not permission to communicate.
        relations: {represents: ["kuinu.webPage.frameworkDocumentation:interaction"]},
        layer: {
            settingsContract: {color: {dataType: "string", optional: true}},
            // The owner fulfills input; the instance fulfills output.
            // A value is direct; a binding is evaluated on demand.
            dataContract: {
                input: {
                    value: {ovenName: {dataType: "string", optional: true, defaultValue: "Pizza oven"}},
                    binding: {pizzaName: {dataType: "string"}},
                    callback: {}
                },
                output: {
                    value: {pizzaType: {dataType: "string", enum: {resolve: "availablePizzaTypes"}}},
                    binding: {ovenState: {dataType: "string"}},
                    callback: {}
                }
            },
            // Contracts describe messages, not authorization or availability.
            intentContract: {
                inbound: {
                    bakingStarted: {}, bakingCompleted: {}, reset: {},
                    getOvenState: {result: {dataType: "string"}}
                },
                outbound: {bakeRequested: {parameters: {pizza: {dataType: "string"}}}}
            },
            intentMapping: {
                inbound: {
                    bakingStarted: [{action: "bakingStarted"}],
                    bakingCompleted: [{action: "bakingCompleted"}],
                    reset: [{action: "reset"}],
                    getOvenState: [{action: "getOvenState"}]
                }
            },
            // Resolution describes dependencies; named modifiers fulfill derivation.
            dataModel: {
                ovenName: {dataType: "string", resolve: [{method: "value", source: "ovenName"}], defaultValue: "Pizza oven"},
                pizzaName: {dataType: "string", resolve: [{method: "binding", source: "pizzaName"}]},
                caption: {dataType: "string", resolve: [{method: "derive", source: "ovenName", modifier: "formatCaption"}]}
            },
            // The current state determines which actions are available.
            // A query or request need not transition to another state.
            stateMachine: {
                defaultState: "Idle",
                rules: {
                    Idle: {
                        definition: {id: 0, priority: 0},
                        actions: {
                            requestBaking: {action: "Idle_requestBaking"},
                            getOvenState: {action: "Idle_getOvenState"},
                            bakingStarted: {interState: "Baking", target: "Baking", action: "refreshStatus"}
                        }
                    },
                    Baking: {
                        definition: {id: 1, priority: 0},
                        actions: {
                            getOvenState: {action: "Baking_getOvenState"},
                            bakingCompleted: {interState: "Ready", target: "Ready", action: "refreshStatus"}
                        }
                    },
                    Ready: {
                        definition: {id: 2, priority: 0},
                        actions: {
                            getOvenState: {action: "Ready_getOvenState"},
                            reset: {interState: "Idle", target: "Idle", action: "refreshStatus"}
                        }
                    }
                }
            }
        }
    }

    // Instance fulfillment supplies executable functions for declared names.
    #interactionComponent = this.defineInteractionComponent({
        layer: PizzaOven.declaration.identity.id,
        modifiers: {formatCaption: name => name + " — ready for interaction"},
        enumResolvers: {availablePizzaTypes: async () => ["Margherita", "Diavola"]},
        outputFulfillment: () => ({
            value: {pizzaType: "Margherita"},
            binding: {ovenState: () => this.#interactionComponent.getCurrentState()},
            callback: {}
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
                    events: [{event: "click", function: async () => await this.#interactionComponent.stateChange({action: "requestBaking"})}]
                }
            }
        }),
        actions: {
            Idle_requestBaking: async () => await this.#requestBaking(),
            refreshStatus: async () => await this.#refreshStatus(),
            Idle_getOvenState: () => "Idle",
            Baking_getOvenState: () => "Baking",
            Ready_getOvenState: () => "Ready"
        }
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
