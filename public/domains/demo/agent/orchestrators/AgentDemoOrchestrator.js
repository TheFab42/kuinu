import { Orchestrator } from "kuinu/Orchestrator.js"

export class AgentDemoOrchestrator extends Orchestrator {

    static declaration = {
        ownership: {children: ["kuinu.demo.agent.AgentDemoPage"]},

        layer: "AgentDemoOrchestrator",

        semantics: {description: "Instantiates the agent demo page on first activation and presents it in the main workspace slot.", concepts: ["kuinu.pizza.pizzaRestaurant:menu","kuinu.webPage.frameworkDocumentation:aiAgent"],  purpose: "Coordinate the agent and pizza selection demonstration"},

        intentContract: {
            inbound: {
                activate: {}
            }, 
            outbound: {}
        }
    }

    #orchestrator = this.defineOrchestrator({

        layer: AgentDemoOrchestrator.declaration.layer,

        intentMapping: () => ({
            inbound: {
                activate: [{action: "activate"}]
            }}),
        dataModel: () => ({}),
        stateMachine: () => ({
            defaultState: "Instantiated",
            rules: {
                Instantiated: {definition: {id: 0, priority: -1}, actions: {
                    activate: {interState: "Activating", target: "Active", action: async () => {
                        await this.#orchestrator.instantiateInteractionComponent({
                            id: "AgentDemoPage", 
                            className: "AgentDemoPage", 
                            domain: "kuinu.demo.agent", 
                            contract: {}})
                        await this.#present()
                    }}
                }},
                Activating: {definition: {id: 1, priority: -1}, actions: {}},
                Active: {definition: {id: 2, priority: -1}, actions: {
                    activate: {interState: "Active", target: "Active", action: async () => await this.#present()}
                }}
            }
        })
    })
    async #present() {
        return await this.#orchestrator.requestPresentation({claims: [{id: "AgentDemoPage", slot: "main", policy: "Replace"}]})
    }
}
