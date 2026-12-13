import { Orchestrator } from "kuinu/Orchestrator.js"

export class LandingPageOrchestrator extends Orchestrator {
    static declaration = {
        ownership: {children: ["kuinu.webPage.landingPage.LandingPage"]},
        layer: "LandingPageOrchestrator",
        semantics: {purpose: "Present the informational Kuinu landing page"},
        intentContract: {
            inbound: {activate: {}},
            outbound: {}
        }
    }

    #orchestrator = this.defineOrchestrator({
        layer: LandingPageOrchestrator.declaration.layer,
        intentMapping: () => ({inbound: {activate: [{action: "activate"}]}}),
        dataModel: () => ({}),
        stateMachine: () => ({defaultState: "Instantiated", rules: {
            Instantiated: {definition: {id: 0, priority: -1}, actions: {
                activate: {interState: "Activating", target: "Active", action: async () => {
                    await this.#orchestrator.instantiateInteractionComponent({
                        id: "LandingPage",
                        className: "LandingPage",
                        domain: "kuinu.webPage.landingPage",
                        contract: {}
                    })
                    await this.#orchestrator.requestPresentation({
                        claims: [{id: "LandingPage", slot: "main", policy: "Replace"}]
                    })
                }}
            }},
            Activating: {definition: {id: 1, priority: -1}, actions: {}},
            Active: {definition: {id: 2, priority: -1}, actions: {
                activate: {interState: "Active", target: "Active", action: async () => {
                    await this.#orchestrator.requestPresentation({
                        claims: [{id: "LandingPage", slot: "main", policy: "Replace"}]
                    })
                }}
            }}
        }})
    })
}
