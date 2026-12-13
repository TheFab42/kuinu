import { Orchestrator } from "kuinu/Orchestrator.js"

export class PizzaBakeryOrchestrator extends Orchestrator {
    static declaration = {
        // This stable class identity is registered once in the playbooks
        // subdomain; each created order still receives its own runtime ID.
        identity: {
            id: "PizzaBakeryOrchestrator",
            name: "Pizza Bakery Orchestrator",
            type: "Orchestrator"
        },

        // Semantics describe intent to developers and discoverers; they do not
        // grant access or replace the executable contracts below.
        semantics: {
            purpose: "Coordinate one pizza order and its presentation",
            description: "Owns the order workflow while delegating interaction and presentation to their respective framework roles."
        },

        // represents links the class to documentation knowledge, not to an
        // executable recipient or an implicit subscription.
        relations: {
            represents: ["kuinu.webPage.frameworkDocumentation:orchestration"]
        },

        layer: {
            // Class-declared ownership is structural knowledge. The
            // composition declaration below separately governs creation.
            ownership: {
                children: ["kuinu.webPage.frameworkDocumentation.playbooks.PizzaOrderInteractionComponent"]
            },

            // Composition names the class the Orchestrator may instantiate; it is
            // not a Workspace slot or a communication subscription.
            composition: {
                order: {entity: "PizzaOrderInteractionComponent", cardinality: "1"}
            },

            // The Orchestrator decides what should be shown. EntryWorkspace decides
            // whether and where the claim is admitted.
            presentation: {
                order: {
                    component: "order",
                    workspace: "EntryWorkspace",
                    target: "main",
                    intent: "present",
                    policy: "replace"
                }
            },

            // External requests are constrained by this declared boundary.
            intentContract: {
                inbound: {
                    startOrder: {},
                    orderSubmitted: {parameters: {pizza: {dataType: "string"}}}
                },
                outbound: {}
            },

            // Mapping translates an accepted inbound intent to a local action;
            // the state machine remains the authority for whether it can run.
            intentMapping: {
                inbound: {
                    startOrder: [{action: "startOrder"}],
                    orderSubmitted: [{action: "recordOrder"}]
                }
            },

            dataModel: {},

            // One state is sufficient because this example has no state-
            // dependent business branches beyond starting the order.
            stateMachine: {
                defaultState: "Ready",
                rules: {
                    Ready: {
                        definition: {id: 0, priority: 0},
                        actions: {
                            startOrder: {action: "Ready_startOrder"},
                            recordOrder: {action: "Ready_recordOrder"}
                        }
                    }
                }
            }
        }
    }

    #lastSubmittedPizza = null
    #orchestrator = this.defineOrchestrator({
        layer: PizzaBakeryOrchestrator.declaration.identity.id,
        actions: {
            // Business workflow is coordinated here; the child keeps its own
            // interaction state and the Workspace keeps its presentation policy.
            Ready_startOrder: async () => {
                await this.#orchestrator.instantiate({
                    component: "order",
                    id: "MargheritaOrder",
                    contract: {}
                })
                await this.#orchestrator.requestPresentation({presentation: "order"})
            },

            // The owner accepts the declared child intent and records the
            // application decision in its own state; it does not edit the IC.
            Ready_recordOrder: async ({pizza}) => {
                if (typeof pizza !== "string" || !pizza.trim()) {
                    throw new Error("PizzaBakeryOrchestrator | invalid pizza order")
                }
                this.#lastSubmittedPizza = pizza
            }
        }
    })
}
