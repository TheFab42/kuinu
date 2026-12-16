import { Orchestrator } from "kuinu/Orchestrator.js"

export class AIAndKuinuOrchestrator extends Orchestrator {
    static declaration = {
        identity: {id: "AIAndKuinuOrchestrator", name: "AI and Kuinu Orchestrator", type: "Orchestrator"},
        semantics: {
            description: "Presents the AI and Kuinu documentation page and its independently orchestrated pizza acceptance scenario.",
            purpose: "Coordinate presentation of AI interaction and AI engineering documentation",
            userGoal: "Navigate the AI and Kuinu portfolio and experience the Engineering Approach acceptance scenario"
        },
        relations: {represents: ["kuinu.webPage.frameworkDocumentation:frameworkDocumentation", "kuinu.webPage.frameworkDocumentation:aiAgent"]},
        layer: {
            composition: {
                layoutWorkspace: {entity: "Workspace", cardinality: "1"},
                page: {entity: "AIContentPageIC", cardinality: "1"},
                pizzaOrdering: {entity: "PizzaOrderingOrchestrator", cardinality: "1"}
            },
            presentation: {
                layoutContext: {component: "EngineeringApproachWorkspace", workspace: "EntryWorkspace", target: "main", intent: "present", policy: "replace"},
                layoutHidden: {component: "EngineeringApproachWorkspace", workspace: "EntryWorkspace", target: "main", intent: "hide"},
                page: {component: "AIContentPageIC", workspace: "EngineeringApproachWorkspace", target: "main", intent: "present", policy: "replace"}
            },
            subscriptions: {
                pageEvents: {
                    target: {composition: "page"},
                    scope: "instance",
                    direction: "inbound",
                    intents: ["pizzaDemoVisibilityChanged"]
                },
                pageControls: {
                    target: {composition: "page"},
                    scope: "instance",
                    direction: "outbound",
                    intents: ["activate", "deactivate"]
                },
                pizzaControls: {
                    target: {composition: "pizzaOrdering"},
                    scope: "instance",
                    direction: "outbound",
                    intents: ["activate", "deactivate"]
                }
            },
            intentContract: {
                inbound: {
                    activate: {},
                    deactivate: {},
                    pizzaDemoVisibilityChanged: {parameters: {visible: {dataType: "boolean"}}},
                    documentationNavigate: {parameters: {id: {dataType: "string"}}}
                },
                outbound: {
                    activate: {},
                    deactivate: {},
                    documentationNavigate: {parameters: {id: {dataType: "string"}}}
                }
            },
            intentMapping: {inbound: {
                activate: [{action: "activate"}],
                deactivate: [{action: "deactivate"}],
                pizzaDemoVisibilityChanged: [{action: "setPizzaVisibility"}],
                documentationNavigate: [{action: "documentationNavigate"}]
            }},
            dataModel: {},
            stateMachine: {
                defaultState: "Instantiated",
                rules: {
                    Instantiated: {
                        definition: {id: 0, priority: -1},
                        actions: {
                            activate: {target: "Active", action: "Instantiated_activate"},
                            deactivate: {action: "Instantiated_deactivate"},
                            setPizzaVisibility: {action: "Instantiated_setPizzaVisibility"},
                            documentationNavigate: {action: "Instantiated_documentationNavigate"}
                        }
                    },
                    Active: {
                        definition: {id: 1, priority: -1},
                        actions: {
                            activate: {action: "Active_activate"},
                            deactivate: {target: "Instantiated", action: "Active_deactivate"},
                            setPizzaVisibility: {action: "Active_setPizzaVisibility"},
                            documentationNavigate: {action: "Active_documentationNavigate"}
                        }
                    }
                }
            }
        }
    }

    #workspace = null
    #page = null
    #pizzaOrdering = null
    #pizzaVisible = false
    #pizzaTransition = Promise.resolve()

    #orchestrator = this.defineOrchestrator({
        layer: AIAndKuinuOrchestrator.declaration.identity.id,
        actions: {
            Instantiated_activate: async () => await this.#present(),
            Instantiated_deactivate: async () => ({outcome: "executed", context: {unchanged: true}}),
            Instantiated_setPizzaVisibility: async ({visible}) => await this.#handlePizzaVisibility({visible}),
            Instantiated_documentationNavigate: async ({id}) => await this.#handleDocumentationNavigate({id}),
            Active_activate: async () => ({outcome: "executed", context: {unchanged: true}}),
            Active_deactivate: async () => await this.#deactivate(),
            Active_setPizzaVisibility: async ({visible}) => await this.#handlePizzaVisibility({visible}),
            Active_documentationNavigate: async ({id}) => await this.#handleDocumentationNavigate({id})
        }
    })

    async #handlePizzaVisibility({visible}) {
        return await this.#enqueuePizzaTransition(async () => await this.#setPizzaVisibility(visible))
    }

    async #handleDocumentationNavigate({id}) {
        return await this.#orchestrator.intent2Owner({
            type: "documentationNavigate",
            intent: {id},
            async: true
        })
    }

    #enqueuePizzaTransition(action) {
        const transition = this.#pizzaTransition.then(action, action)
        this.#pizzaTransition = transition.catch(() => {})
        return transition
    }

    async #ensurePresentation() {
        if (!this.#workspace) {
            this.#workspace = await this.#orchestrator.instantiate({
                component: "layoutWorkspace",
                id: "EngineeringApproachWorkspace",
                contract: {
                    underlyingWorkspace: "EntryWorkspace",
                    slots: {
                        main: {gridArea: "main", capacity: 1},
                        demo: {gridArea: "demo", capacity: 1}
                    },
                    style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                        when: {breakpoint},
                        style: {
                            display: "grid",
                            gridTemplateColumns: "minmax(0,1fr)",
                            gridTemplateAreas: breakpoint === "mobile" ? '"main" "demo"' : '"main" "demo"',
                            gridTemplateRows: "auto auto",
                            alignItems: "start",
                            alignContent: "start",
                            gap: breakpoint === "mobile" ? "16px" : "24px",
                            padding: breakpoint === "mobile" ? "8px" : "20px",
                            width: "100%",
                            minWidth: "0",
                            boxSizing: "border-box"
                        }
                    }))
                }
            })
        }
        if (!this.#page) {
            this.#page = await this.#orchestrator.instantiate({
                component: "page",
                id: "AIContentPageIC",
                targetWorkspace: "EngineeringApproachWorkspace",
                contract: {}
            })
        }
    }

    async #present() {
        await this.#ensurePresentation()
        await this.#orchestrator.requestPresentation({presentation: "layoutContext"})
        await this.#orchestrator.requestPresentation({presentation: "page"})
        const response = await this.#orchestrator.sendIntent({
            recipient: this.#page,
            intentType: "activate",
            intent: {},
            async: true
        })
        if (response?.outcome !== "executed") throw new Error("AIAndKuinuOrchestrator | documentation page activation was not executed")
        return response
    }

    async #deactivate() {
        if (this.#page) {
            const response = await this.#orchestrator.sendIntent({
                recipient: this.#page,
                intentType: "deactivate",
                intent: {},
                async: true
            })
            if (response?.outcome !== "executed") throw new Error("AIAndKuinuOrchestrator | documentation page deactivation was not executed")
        }
        if (this.#pizzaVisible) await this.#setPizzaVisibility(false)
        if (this.#workspace) await this.#orchestrator.requestPresentation({presentation: "layoutHidden"})
        return {outcome: "executed"}
    }

    async #setPizzaVisibility(visible) {
        if (visible === this.#pizzaVisible) return {outcome: "executed", context: {visible, unchanged: true}}
        if (visible) {
            if (!this.#pizzaOrdering) {
                this.#pizzaOrdering = await this.#orchestrator.instantiate({
                    component: "pizzaOrdering",
                    id: "EngineeringApproachPizzaOrdering",
                    targetWorkspace: "EngineeringApproachWorkspace"
                })
            }
            const response = await this.#orchestrator.sendIntent({
                recipient: this.#pizzaOrdering,
                intentType: "activate",
                intent: {},
                async: true
            })
            if (response?.outcome !== "executed") throw new Error("AIAndKuinuOrchestrator | pizza-ordering activation was not executed")
            this.#pizzaVisible = true
            return response
        }
        if (this.#pizzaOrdering) {
            const response = await this.#orchestrator.sendIntent({
                recipient: this.#pizzaOrdering,
                intentType: "deactivate",
                intent: {},
                async: true
            })
            if (response?.outcome !== "executed") throw new Error("AIAndKuinuOrchestrator | pizza-ordering deactivation was not executed")
        }
        this.#pizzaVisible = false
        return {outcome: "executed", context: {visible: false}}
    }
}
