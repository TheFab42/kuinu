import { Orchestrator } from "kuinu/Orchestrator.js"

export class AgentDemoOrchestrator extends Orchestrator {
    static declaration = {
        identity: {
            id: "AgentDemoOrchestrator",
            name: "Agent Demo Orchestrator",
            type: "Orchestrator"
        },
        semantics: {
            description: "Instantiates the agent demo page on first activation and presents it in the selected workspace context.",
            purpose: "Coordinate the agent and pizza selection demonstration"
        },
        relations: {represents: ["kuinu.pizza.pizzaRestaurant:menu", "kuinu.webPage.frameworkDocumentation:aiAgent"]},
        layer: {
            composition: {
                page: {entity: "AgentDemoPage", cardinality: "1"}
            },
            presentation: {
                page: {component: "AgentDemoPage", workspace: "EntryWorkspace", target: "main", intent: "present", policy: "replace", priority: 0},
                pageHidden: {component: "AgentDemoPage", workspace: "EntryWorkspace", target: "main", intent: "hide"},
                embeddedPage: {component: "AgentDemoPage", workspace: "DemosEmbeddedWorkspace", target: "main", intent: "present", policy: "replace", priority: 0},
                embeddedPageHidden: {component: "AgentDemoPage", workspace: "DemosEmbeddedWorkspace", target: "main", intent: "hide"}
            },
            intentContract: {
                inbound: {
                    activate: {parameters: {
                        embedded: {dataType: "boolean", optional: true}
                    }},
                    deactivate: {parameters: {
                        embedded: {dataType: "boolean", optional: true}
                    }},
                    setPresentationContext: {parameters: {context: {dataType: "string"}}}
                },
                outbound: {
                    activate: {parameters: {embedded: {dataType: "boolean", optional: true}}},
                    deactivate: {parameters: {embedded: {dataType: "boolean", optional: true}}},
                    setEmbedded: {parameters: {embedded: {dataType: "boolean"}}}
                }
            },
            subscriptions: {
                pageMode: {
                    target: {composition: "page"},
                    scope: "instance",
                    direction: "outbound",
                    intents: ["setEmbedded"]
                }
            },
            intentMapping: {
                inbound: {
                    activate: [{action: "activate"}],
                    deactivate: [{action: "deactivate"}],
                    setPresentationContext: [{action: "setPresentationContext"}]
                }
            },
            dataModel: {},
            stateMachine: {
                defaultState: "Instantiated",
                rules: {
                    Instantiated: {
                        definition: {id: 0, priority: -1},
                        actions: {
                            activate: {interState: "Active", target: "Active", action: "Instantiated_activate"},
                            setPresentationContext: {action: "Instantiated_setPresentationContext"}
                        }
                    },
                    Active: {
                        definition: {id: 1, priority: -1},
                        actions: {
                            activate: {action: "Active_activate"},
                            deactivate: {action: "Active_deactivate"},
                            setPresentationContext: {action: "Active_setPresentationContext"}
                        }
                    }
                }
            }
        }
    }

    #page
    #embedded = false
    #presentationContext = "standalone"
    #orchestrator = this.defineOrchestrator({
        layer: AgentDemoOrchestrator.declaration.identity.id,
        actions: {
            Instantiated_activate: async ({embedded = false} = {}) => {
                this.#embedded = embedded
                this.#page = await this.#orchestrator.instantiate({
                    component: "page",
                    id: "AgentDemoPage",
                    contract: {value: {embedded: this.#embedded}}
                })
                return await this.#present()
            },
            Active_activate: async ({embedded = false} = {}) => {
                await this.#setEmbedded(embedded)
                return await this.#present()
            },
            Active_deactivate: async () => await this.#hide(this.#presentationContext),
            Instantiated_setPresentationContext: async ({context}) => {
                this.#presentationContext = context
                return {outcome: "executed"}
            },
            Active_setPresentationContext: async ({context}) => {
                this.#presentationContext = context
                return {outcome: "executed"}
            }
        }
    })

    async #setEmbedded(embedded) {
        this.#embedded = embedded === true
        if (!this.#page) return
        const response = await this.#orchestrator.sendIntent({
            recipient: this.#page,
            intentType: "setEmbedded",
            intent: {embedded: this.#embedded},
            async: true
        })
        if (response.outcome !== "executed") throw new Error("AgentDemo | page presentation mode was not updated")
    }

    async #present() {
        return await this.#orchestrator.requestPresentation({
            presentation: this.#presentationContext === "demos" ? "embeddedPage" : "page"
        })
    }

    async #hide(presentationContext) {
        return await this.#orchestrator.requestPresentation({
            presentation: presentationContext === "demos" ? "embeddedPageHidden" : "pageHidden"
        })
    }
}
