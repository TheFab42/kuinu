import {InteractionComponent} from "kuinu/InteractionComponent.js"

// Real wrapper IC. Every depicted workflow role below is an actual registered IC
// that simulates its role; no actual API or Orchestrator is instantiated inside an IC.
export class OrchestratorExampleIC extends InteractionComponent {
    static declaration = {
        ownership: {children: ["kuinu.webPage.frameworkDocumentation.BakeryWorkflowIC"]},
        layer: "OrchestratorExampleIC",
        semantics: {description: "Hosts registered interaction components that simulate orchestration roles and relay observations; does not instantiate real orchestrators.", concepts: ["kuinu.webPage.frameworkDocumentation:orchestration"], purpose: "Host an educational multi-IC simulation of nested orchestrators and autonomous pizza consumption"},
        dataContract: {input: {value: {}, binding: {}, callback: {}}, output: {value: {}, binding: {}, callback: {}}},
        intentContract: {
            inbound: {exampleObserved: {action: {dataType: "string"}, previous: {dataType: "string"}, next: {dataType: "string"}}},
            outbound: {exampleObserved: {action: {dataType: "string"}, previous: {dataType: "string"}, next: {dataType: "string"}}}
        }
    }
    #interactionComponent = this.defineInteractionComponent({
        layer: OrchestratorExampleIC.declaration.layer,
        intentMapping: () => ({inbound: {exampleObserved: [{action: "relayObservation"}]}}),
        stateMachine: () => ({defaultState: "Available", rules: {
            Available: {definition: {id: 0, priority: 0}, actions: {
                relayObservation: {action: async ({action, previous, next}) => {
                    const response = await this.#interactionComponent.intent2Owner({
                        type: "exampleObserved", intent: {action, previous, next}
                    })
                    if (response.outcome !== "executed") throw new Error("OrchestratorExampleIC | observation delivery failed")
                }}
            }}
        }}),
        UIdefinition: () => ({default: {
            bakery: {parent: this, className: "BakeryWorkflowIC", style: [{when: {}, style: {display: "grid", width: "100%", minWidth: "0"}}]}
        }})
    })
}
