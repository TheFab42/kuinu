import { Orchestrator } from "kuinu/Orchestrator.js"

export class AgentDemoOrchestrator extends Orchestrator {

    static declaration = {
        identity: {
            id: "AgentDemoOrchestrator",
            name: "Agent Demo Orchestrator",
            type: "Orchestrator"
        },

        semantics: {description: "Instantiates the agent demo page on first activation and presents it in the main workspace slot.",   purpose: "Coordinate the agent and pizza selection demonstration"},
        relations: {represents: ["kuinu.pizza.pizzaRestaurant:menu","kuinu.webPage.frameworkDocumentation:aiAgent"]},

        layer: {
            composition: {
                page: {entity: "AgentDemoPage", cardinality: "1"}
            },
            presentation: {
                page: {component: "AgentDemoPage", workspace: "EntryWorkspace", target: "main", intent: "present", policy: "replace", priority: 0}
            },

            intentContract: {
                inbound: {
                    activate: {}
                },
                outbound: {}
            },

            intentMapping: ({
                inbound: {
                    activate: [{action: "activate"}]
                }
            }),

            dataModel: ({}),

            stateMachine: ({
                defaultState: "Instantiated",

                rules: {
                    Instantiated: {definition: {id: 0, priority: -1}, actions: {
                        activate: {interState: "Activating", target: "Active", action: "Instantiated_activate"}
                    }},
                    Activating: {definition: {id: 1, priority: -1}, actions: {}},
                    Active: {definition: {id: 2, priority: -1}, actions: {
                        activate: {interState: "Active", target: "Active", action: "Active_activate"}
                    }}
                }
            })
        }
    }

    #orchestrator = this.defineOrchestrator({
        layer: AgentDemoOrchestrator.declaration.identity.id,

        actions: {
            Instantiated_activate: async () => {
                await this.#orchestrator.instantiate({
                    component: "page",
                    id: "AgentDemoPage",
                    contract: {}
                })
                await this.#present()
            },

            Active_activate: async () => await this.#present()
        }
    })
    async #present() {
        return await this.#orchestrator.requestPresentation({presentation: "page"})
    }
}
