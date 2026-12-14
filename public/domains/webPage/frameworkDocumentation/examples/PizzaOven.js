import { InteractionComponent } from "kuinu/InteractionComponent.js"

// Reference example: the owner controls the actual baking workflow.
// This IC owns interaction behavior, not business decisions or API access.
// Registration, domain authorization and owner fulfillment are prerequisites.
export class PizzaOven extends InteractionComponent {
    static declaration = {
        // Stable class identity; runtime instances have separate identities.
        // The registry can discover this entity without constructing an oven.
        // The identity describes the class, not its registration path or current state.
        identity: {id: "PizzaOven", name: "Pizza Oven", type: "InteractionComponent"},
        // Semantics explain purpose, user goals and guidance to humans and AI.
        // They support interpretation, but do not grant execution authority.
        semantics: {
            description: "Visualizes an oven and requests baking from its owner.",
            purpose: "Represent the oven's interaction state",
            userGoal: "See oven status and request a pizza",
            guidance: "The owner confirms when baking starts and finishes."
        },
        // Semantic relationships describe meaning, not permission to communicate.
        // This reference connects the example to the documented interaction concept.
        // Domain authorization and subscriptions govern actual communication separately.
        relations: {represents: ["kuinu.webPage.frameworkDocumentation:interaction"]},
        layer: {
            // Settings describe contextual configuration, separate from business data.
            // The optional color can be supplied by the presentation context.
            // The renderer chooses a fallback when no color is available.
            settingsContract: {color: {dataType: "string", optional: true}},
            // The owner fulfills input; the instance fulfills output.
            // A value is direct; a binding is evaluated on demand.
            // A callback would provide parameterized value-producing functionality.
            // The optional ovenName has a declared fallback; pizzaName is required.
            // Output declarations tell consumers what they may expect, not how it is obtained.
            // The named enum resolver supplies the available pizza types at runtime.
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
            // Inbound intents request behavior from this IC; outbound intents address its owner.
            // bakeRequested carries a typed pizza parameter; getOvenState returns a string.
            // A valid message can still be rejected or unavailable in the current state.
            intentContract: {
                inbound: {
                    bakingStarted: {}, bakingCompleted: {}, reset: {},
                    getOvenState: {result: {dataType: "string"}}
                },
                outbound: {bakeRequested: {parameters: {pizza: {dataType: "string"}}}}
            },
            // Map incoming intent names to local behavioral actions.
            // The sender need not know the recipient's implementation or state transitions.
            // The recipient retains control over whether an action is available.
            intentMapping: {
                inbound: {
                    bakingStarted: [{action: "bakingStarted"}],
                    bakingCompleted: [{action: "bakingCompleted"}],
                    reset: [{action: "reset"}],
                    getOvenState: [{action: "getOvenState"}]
                }
            },
            // Resolution describes dependencies; named modifiers fulfill derivation.
            // The value and binding methods read the corresponding input contract entries.
            // caption depends on ovenName rather than duplicating the source data.
            // The formatCaption function is supplied by the instance below.
            dataModel: {
                ovenName: {dataType: "string", resolve: [{method: "value", source: "ovenName"}], defaultValue: "Pizza oven"},
                pizzaName: {dataType: "string", resolve: [{method: "binding", source: "pizzaName"}]},
                caption: {dataType: "string", resolve: [{method: "derive", source: "ovenName", modifier: "formatCaption"}]}
            },
            // The current state determines which actions are available.
            // A query or request need not transition to another state.
            // Named action references connect declared behavior to executable functions.
            // Requesting baking leaves the oven Idle until the owner confirms bakingStarted.
            // Completion and reset are separate inbound events; the owner controls the workflow.
            // getOvenState is available in all three states, with state-specific fulfillment.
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
        // Bind this implementation to the declared behavioral layer.
        // The framework reconciles named fulfillment with the declaration.
        layer: PizzaOven.declaration.identity.id,
        // Fulfill the named derivation without embedding executable code in the declaration.
        modifiers: {formatCaption: name => name + " — ready for interaction"},
        // Resolve the dynamic enumeration on demand; this example uses a fixed menu.
        // A real owner could supply context-dependent menu information.
        enumResolvers: {availablePizzaTypes: async () => ["Margherita", "Diavola"]},
        // Supply the actual output values and functions promised by dataContract.output.
        // ovenState is a binding so consumers can read the current state on demand.
        outputFulfillment: () => ({
            value: {pizzaType: "Margherita"},
            binding: {ovenState: () => this.#interactionComponent.getCurrentState()},
            callback: {}
        }),

        // Compose reusable UI elements and fulfill their contracts.
        // The state machine and contracts do not depend on this visual version.
        // Structural placement (parent) is distinct from ownership and authorization.
        // Text elements receive bindings; the button routes interaction to a declared action.
        // The UI does not directly initiate baking or change the oven state.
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
        // Fulfill the action names referenced by the declared state machine.
        // Several transitions can reuse refreshStatus without duplicating implementation.
        // Queries return values; the request delegates business behavior to the owner.
        actions: {
            Idle_requestBaking: async () => await this.#requestBaking(),
            refreshStatus: async () => await this.#refreshStatus(),
            Idle_getOvenState: () => "Idle",
            Baking_getOvenState: () => "Baking",
            Ready_getOvenState: () => "Ready"
        }
    })

    // Private implementation helpers are not independently exposed capabilities.
    // Refresh the status element after the declared state transition.
    async #refreshStatus() {
        await this.#interactionComponent.refreshInteractionComponent("status")
    }

    // Request business action from the owner; never call a backend from the IC.
    // Inspect the protocol response instead of assuming delivery means execution.
    // The owner remains responsible for business validation and actual baking.
    // An executed request is not itself evidence that baking has completed.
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
