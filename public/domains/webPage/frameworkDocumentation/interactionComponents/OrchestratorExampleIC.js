import {InteractionComponent} from "kuinu/InteractionComponent.js"

// Real wrapper IC. Every depicted workflow role below is an actual registered IC
// that simulates its role; no actual API or Orchestrator is instantiated inside an IC.
export class OrchestratorExampleIC extends InteractionComponent {
    static declaration = {
        identity: {
            id: "OrchestratorExampleIC",
            name: "Orchestrator Example IC",
            type: "InteractionComponent"
        },

        semantics: {description: "Hosts registered interaction components that simulate orchestration roles and relay observations; does not instantiate real orchestrators.",  purpose: "Host an educational multi-IC simulation of nested orchestrators and autonomous pizza consumption"},
        relations: {represents: ["kuinu.webPage.frameworkDocumentation:orchestration"]},

        layer: {
            ownership: {children: ["kuinu.webPage.frameworkDocumentation.BakeryWorkflowIC"]},
            dataContract: {input: {value: {}, binding: {}, callback: {}}, output: {value: {}, binding: {}, callback: {}}},

            intentContract: {
                inbound: {exampleObserved: {parameters: {action: {dataType: "string"}, previous: {dataType: "string"}, next: {dataType: "string"}}}},
                outbound: {exampleObserved: {parameters: {action: {dataType: "string"}, previous: {dataType: "string"}, next: {dataType: "string"}}}}
            },

            intentMapping: ({
                inbound: {exampleObserved: [{action: "relayObservation"}]}
            }),

            stateMachine: ({
                defaultState: "Available",

                rules: {
                    Available: {definition: {id: 0, priority: 0}, actions: {
                        relayObservation: {action: "Available_relayObservation"}
                    }}
                }
            })
        }
    }
    #interactionComponent = this.defineInteractionComponent({
        layer: OrchestratorExampleIC.declaration.identity.id,

        UIdefinition: () => ({default: {
            bakery: {parent: this, className: "BakeryWorkflowIC", style: [{when: {}, style: {display: "grid", width: "100%", minWidth: "0"}}]}
        }}),

        actions: {
            Available_relayObservation: async ({action, previous, next}) => {
                const response = await this.#interactionComponent.intent2Owner({
                    type: "exampleObserved", intent: {action, previous, next}
                })
                if (response.outcome !== "executed") throw new Error("OrchestratorExampleIC | observation delivery failed")
            }
        }
    })
}
