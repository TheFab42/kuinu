import { Orchestrator } from "kuinu/Orchestrator.js"

export class LandingPageOrchestrator extends Orchestrator {

    static declaration = {
        layer: "LandingPageOrchestrator",
        semantics: {purpose: "Present the landing page and relay exploration requests"},
        intentContract: {
            inbound: {
                activate: {}, 
                explore: {}
            }, 
            outbound: {
                explore: {}
            }}
    }


    #orchestrator = this.defineOrchestrator({

        layer: LandingPageOrchestrator.declaration.layer,

        intentMapping: () => ({
            inbound: {
                activate: [{action: "activate"}], 
                explore: [{action: "explore"}]
            }}),

        dataModel: () => ({}),

        stateMachine: () => ({defaultState: "Instantiated", rules: {
            Instantiated: {definition: {id: 0, priority: -1}, actions: {

                activate: {interState: "Activating", target: "Active", action: async () => {
                    await this.#orchestrator.instantiateInteractionComponent({
                        id: "LandingPage", 
                        className: "LandingPage", 
                        domain: "kuinu.demo", 
                        contract: {}})
                    await this.#orchestrator.requestPresentation({claims: [{id: "LandingPage", slot: "main", policy: "Replace"}]})
                }}

            }},
            Activating: {definition: {id: 1, priority: -1}, actions: {}},
            Active: {definition: {id: 2, priority: -1}, actions: {

                activate: {interState: "Active", target: "Active", action: async () => {
                    await this.#orchestrator.requestPresentation({claims: [{id: "LandingPage", slot: "main", policy: "Replace"}]})
                }},

                explore: {interState: "Active", target: "Active", action: async ({id}) => {
                    await this.#orchestrator.sendIntent({
                        ancestor: {className: "EntryOrchestrator", domain: "kuinu.demo"}, 
                        intentType: "explore", 
                        intent: {id}, async: false})
                }}
                
            }}
        }})
    })

}
