import { Orchestrator } from "kuinu/Orchestrator.js"

export class LandingPageOrchestrator extends Orchestrator {
    static declaration = {
        identity: {
            id: "LandingPageOrchestrator",
            name: "Landing Page Orchestrator",
            type: "Orchestrator"
        },

        semantics: {
            "purpose": "Present the informational Kuinu landing page",
            "description": "Instantiates the landing page on first activation and requests its presentation in the main workspace slot on activation.",
            "userGoal": "Open the Kuinu introduction.",
            "concepts": [
                "kuinu.webPage.landingPage:frameworkIntroduction"
            ]
        },

        layer: {
            composition: {
                page: {entity: "LandingPage", cardinality: "1"}
            },

            intentContract: {
                inbound: {activate: {semantics: "Present the landing page in the main workspace slot."}},
                outbound: {}
            },

            intentMapping: ({
                inbound: {activate: [{action: "activate"}]}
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
        layer: LandingPageOrchestrator.declaration.identity.id,

        actions: {
            Instantiated_activate: async () => {
                await this.#orchestrator.instantiate({
                    component: "page",
                    id: "LandingPage",
                    contract: {}
                })
                await this.#orchestrator.requestPresentation({
                    claims: [{id: "LandingPage", slot: "main", policy: "Replace"}]
                })
            },

            Active_activate: async () => {
                await this.#orchestrator.requestPresentation({
                    claims: [{id: "LandingPage", slot: "main", policy: "Replace"}]
                })
            }
        }
    })
}
