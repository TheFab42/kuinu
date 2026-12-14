import { ComponentVisualization } from "./ComponentVisualization.js"

export class WorkflowIC extends ComponentVisualization {
    static declaration = {
        identity: {
            id: "WorkflowIC",
            name: "Workflow IC",
            type: "InteractionComponent"
        },

        semantics: {description: "Composes supplier or consumer visualizations and relays visual actions and geometry.",  purpose: "Visualize an Orchestrator workflow"},
        relations: {represents: ["kuinu.demo.pizzaFactory:pizzaFactory","kuinu.webPage.frameworkDocumentation:orchestration"]},

        layer: {
            ownership: {children: ["kuinu.demo.pizzaFactory.Bakery","kuinu.demo.pizzaFactory.HungryKuinu"]},
            dataContract: {input: {value: {}, binding: {}, callback: {}}, output: {value: {}, binding: {flightAnchor: {dataType: "object"}, selectedPizza: {dataType: "string"}}, callback: {}}},
            intentContract: {inbound: {visualAction: {result: {dataType: "object"}}}, outbound: {showRawPizza: {}, showBakedPizza: {}, flyPizza: {}, flightCompleted: {}, startEating: {}, showIdle: {}, refreshWorkflow: {}}},

            intentMapping: ({
                inbound: {visualAction: [{action: "visualAction"}]}
            }),

            dataModel: ({}),

            stateMachine: ({
                defaultState: "Available",

                rules: {
                    Available: {definition: {id: 0, priority: 0}, actions: {
                        visualAction: {action: "Available_visualAction"}
                    }}
                }
            })
        }
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: WorkflowIC.declaration.identity.id,

        outputFulfillment: () => ({
            value: {},
            binding: {selectedPizza: async () => (await this.#interactionComponent.data("workflow", "ComponentVisualization")) === "supplier" ? await this.#interactionComponent.callContract({fulfiller: this.#interactionComponent.getInteractionComponent("bakery"), type: "binding", name: "selectedPizza", layer: "Bakery"}) : "", flightAnchor: async () => {
                const workflow = await this.#interactionComponent.data("workflow", "ComponentVisualization")
                if (workflow === "supplier") return await this.#interactionComponent.callContract({fulfiller: this.#interactionComponent.getInteractionComponent("bakery"), type: "binding", name: "departureAnchor", layer: "Bakery"})
                if (workflow === "consumer") return await this.#interactionComponent.callContract({fulfiller: this.#interactionComponent.getInteractionComponent("hungryKuinu"), type: "binding", name: "deliveryAnchor", layer: "HungryKuinu"})
                throw new Error("WorkflowIC | no flight anchor for " + workflow)
            }},
            callback: {}
        }),

        UIdefinition: () => ({default: {
            bakery: {
                parent: "content", parentLayer: "ComponentVisualization", className: "Bakery",
                subscriptions: {outbound: [{intentType: "showRawPizza", targetLayer: "Bakery"}, {intentType: "showBakedPizza", targetLayer: "Bakery"}, {intentType: "flyPizza", targetLayer: "Bakery"}, {intentType: "flightCompleted", targetLayer: "Bakery"}, {intentType: "refreshWorkflow", targetLayer: "ComponentVisualization", sourceLayer: "WorkflowIC"}]},
                condition: async () => (await this.#interactionComponent.data("workflow", "ComponentVisualization")) === "supplier",
                contractFulfillment: {
                    layerContracts: {
                        ComponentVisualization: {
                            value: {workflow: "visual", componentClass: "Bakery", label: "Bakery", backgroundColor: "#E7F0F8", icon: "IC", iconColor: "#668fb3", protocolSource: "./Bakery.js", stateMachine: {}},
                            binding: {},
                            callback: {currentState: () => null, executeAction: () => null}
                        }
                    }
                },
                style: [
                    {
                        when: {breakpoint: 'screen'},
                        style: {margin: "20px"}
                    },
                    {
                        when: {breakpoint: 'laptop'},
                        style: {margin: "20px"}
                    },
                    {
                        when: {breakpoint: 'mobile'},
                        style: {margin: "20px"}
                    }
                ]
            },
            hungryKuinu: {
                parent: "content", parentLayer: "ComponentVisualization", className: "HungryKuinu",
                subscriptions: {outbound: [{intentType: "startEating", targetLayer: "HungryKuinu"}, {intentType: "showIdle", targetLayer: "HungryKuinu"}, {intentType: "refreshWorkflow", targetLayer: "ComponentVisualization", sourceLayer: "WorkflowIC"}]},
                condition: async () => (await this.#interactionComponent.data("workflow", "ComponentVisualization")) === "consumer",
                contractFulfillment: {
                    layerContracts: {
                        ComponentVisualization: {
                            value: {workflow: "visual", componentClass: "HungryKuinu", label: "HungryKuinu", backgroundColor: "#E7F0F8", icon: "IC", iconColor: "#668fb3", protocolSource: "./HungryKuinu.js", stateMachine: {}},
                            binding: {},
                            callback: {currentState: () => null, executeAction: () => null}
                        }
                    }
                },
                style: [
                    {
                        when: {breakpoint: 'screen'},
                        style: {margin: "20px"}
                    },
                    {
                        when: {breakpoint: 'laptop'},
                        style: {margin: "20px"}
                    },
                    {
                        when: {breakpoint: 'mobile'},
                        style: {margin: "20px"}
                    }
                ]
            }
        }}),

        actions: {
            Available_visualAction: async ({action, args = {}}) => {
                const workflow = await this.#interactionComponent.data("workflow", "ComponentVisualization")
                const supplier = workflow === "supplier" && ["showRawPizza", "showBakedPizza", "flyPizza", "flightCompleted"].includes(action)
                const consumer = workflow === "consumer" && ["startEating", "showIdle"].includes(action)
                if (!supplier && !consumer) return {outcome: "ignored", context: {reason: "visualActionNotAvailable"}}
                const recipient = this.#interactionComponent.getInteractionComponent(supplier ? "bakery" : "hungryKuinu")
                const response = await this.#interactionComponent.sendIntent({recipient, targetLayer: supplier ? "Bakery" : "HungryKuinu", intentType: action, intent: args})
                await this.#interactionComponent.sendIntent({recipient, targetLayer: "ComponentVisualization", intentType: "refreshWorkflow", intent: {}})
                return response
            }
        }
    })
}
