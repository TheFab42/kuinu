import { Orchestrator } from "kuinu/Orchestrator.js"

export class AIAndKuinuOrchestrator extends Orchestrator {
    static declaration = {
        identity: {id: "AIAndKuinuOrchestrator", name: "AI and Kuinu Orchestrator", type: "Orchestrator"},
        semantics: {
            description: "Instantiates and presents the AI and Kuinu documentation page.",
            purpose: "Coordinate presentation of AI interaction and AI engineering documentation",
            userGoal: "Navigate the AI and Kuinu portfolio"
        },
        relations: {represents: ["kuinu.webPage.frameworkDocumentation:frameworkDocumentation", "kuinu.webPage.frameworkDocumentation:aiAgent"]},
        layer: {
            composition: {page: {entity: "AIContentPageIC", cardinality: "1"}},
            presentation: {page: {component: "AIContentPageIC", workspace: "EntryWorkspace", target: "main", intent: "present", policy: "replace"}},
            intentContract: {inbound: {activate: {}, documentationNavigate: {parameters: {id: {dataType: "string"}}}}, outbound: {documentationNavigate: {parameters: {id: {dataType: "string"}}}}},
            intentMapping: {inbound: {activate: [{action: "activate"}], documentationNavigate: [{action: "documentationNavigate"}]}},
            dataModel: {},
            stateMachine: {
                defaultState: "Instantiated",
                rules: {
                    Instantiated: {definition: {id: 0, priority: -1}, actions: {activate: {interState: "Activating", target: "Active", action: "Instantiated_activate"}}},
                    Activating: {definition: {id: 1, priority: -1}, actions: {}},
                    Active: {definition: {id: 2, priority: -1}, actions: {
                        activate: {interState: "Active", target: "Active", action: "Active_activate"},
                        documentationNavigate: {interState: "Active", target: "Active", action: "Active_documentationNavigate"}
                    }}
                }
            }
        }
    }

    #orchestrator = this.defineOrchestrator({
        layer: AIAndKuinuOrchestrator.declaration.identity.id,
        actions: {
            Instantiated_activate: async () => {
                await this.#orchestrator.instantiate({component: "page", id: "AIContentPageIC", contract: {}})
                await this.#present()
            },
            Active_activate: async () => await this.#present(),
            Active_documentationNavigate: async ({id}) => await this.#orchestrator.sendIntent({
                recipient: this.owner,
                intentType: "documentationNavigate",
                intent: {id}
            })
        }
    })

    async #present() {
        return await this.#orchestrator.requestPresentation({presentation: "page"})
    }
}
