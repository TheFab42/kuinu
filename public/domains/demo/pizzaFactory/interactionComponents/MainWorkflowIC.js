import { WorkflowIC } from "./WorkflowIC.js"

export class MainWorkflowIC extends WorkflowIC {

    static declaration = {
        identity: {
            id: "MainWorkflowIC",
            name: "Main Workflow IC",
            type: "InteractionComponent"
        },

        semantics: {description: "Composes the main, supplier and consumer workflow visualizations and forwards actions.",  purpose: "Represent the main workflow and its supplier and consumer workflows"},
        relations: {represents: ["kuinu.demo.pizzaFactory:pizzaFactory","kuinu.webPage.frameworkDocumentation:orchestration"]},

        layer: {
            ownership: {children: ["kuinu.demo.pizzaFactory.WorkflowIC"]},

            dataContract: {
                input: {
                    value: {
                        stateMachineSupplier: {dataType: "object"},
                        stateMachineConsumer: {dataType: "object"}
                    },
                    binding: {},
                    callback: {
                        stateSupplier: {dataType: "function"},
                        stateConsumer: {dataType: "function"}
                    }
                },
                output: {value: {}, binding: {flightAnchors: {dataType: "object"}, selectedPizza: {dataType: "string"}}, callback: {}}
            },

            intentContract: {inbound: {workflowAction: {result: {dataType: "object"}}, refreshChildren: {}, visualAction: {result: {dataType: "object"}}}, outbound: {workflowAction: {result: {dataType: "object"}}, refreshWorkflow: {}, visualAction: {result: {dataType: "object"}}}},

            intentMapping: ({
                inbound: {workflowAction: [{action: "workflowAction"}], refreshChildren: [{action: "refreshChildren"}], visualAction: [{action: "visualAction"}]}
            }),

            dataModel: ({
                stateMachineSupplier: {
                    dataType: "object",
                    resolve: [{method: "value", source: "stateMachineSupplier"}]
                },

                stateMachineConsumer: {
                    dataType: "object",
                    resolve: [{method: "value", source: "stateMachineConsumer"}]
                },

                stateSupplier: {
                    dataType: "function",
                    resolve: [{method: "callback", source: "stateSupplier"}]
                },

                stateConsumer: {
                    dataType: "function",
                    resolve: [{method: "callback", source: "stateConsumer"}]
                }
            }),

            stateMachine: ({
                defaultState: "Available",

                rules: {
                    Available: {definition: {id: 0, priority: 0}, actions: {
                        workflowAction: {action: "Available_workflowAction"},
                        visualAction: {action: "Available_visualAction"},
                        refreshChildren: {action: "Available_refreshChildren"}
                    }}
                }
            })
        }
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: MainWorkflowIC.declaration.identity.id,

        outputFulfillment: () => ({
            value: {},
            binding: {selectedPizza: async () => await this.#interactionComponent.callContract({fulfiller: this.#interactionComponent.getInteractionComponent("supplierWorkflow"), type: "binding", name: "selectedPizza", layer: "WorkflowIC"}), flightAnchors: async () => {
                const departure = await this.#interactionComponent.callContract({fulfiller: this.#interactionComponent.getInteractionComponent("supplierWorkflow"), type: "binding", name: "flightAnchor", layer: "WorkflowIC"})
                const destination = await this.#interactionComponent.callContract({fulfiller: this.#interactionComponent.getInteractionComponent("consumerWorkflow"), type: "binding", name: "flightAnchor", layer: "WorkflowIC"})
                if (departure.coordinateSystem !== destination.coordinateSystem) throw new Error("MainWorkflowIC | incompatible flight coordinate systems")
                return {departure, destination}
            }},
            callback: {}
        }),

        UIdefinition: () => ({default: {
            subordinateWorkflows: {
                parent: "content", parentLayer: "ComponentVisualization", className: "BasicInteractionComponent",
                style: [
                    {
                        when: {breakpoint: 'screen'},
                        style: {display: "grid", gridTemplateColumns: "repeat(2, max-content)", alignItems: "start", gap: "10px", width: "fit-content"}
                    },
                    {
                        when: {breakpoint: 'laptop'},
                        style: {display: "grid", gridTemplateColumns: "max-content", alignItems: "start", gap: "8px", width: "fit-content"}
                    },
                    {
                        when: {breakpoint: 'mobile'},
                        style: {display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "8px", width: "100%"}
                    }
                ]
            },
            supplierWorkflow: {
                parent: "subordinateWorkflows", className: "WorkflowIC", subscriptions: {outbound: [{intentType: "refreshWorkflow", sourceLayer: "MainWorkflowIC", targetLayer: "ComponentVisualization"}, {intentType: "visualAction", sourceLayer: "MainWorkflowIC", targetLayer: "WorkflowIC"}]},
                contractFulfillment: {
                    layerContracts: {
                        ComponentVisualization: {
                            value: {
                                workflow: "supplier", componentClass: "WorkflowIC", backgroundColor: "#fcf6ce", icon: "▶", iconColor: "#91ad00", protocolSource: "../orchestrators/SupplierOrchestrator.js", label: "Supplier Orchestrator",
                                stateMachine: this.#interactionComponent.data("stateMachineSupplier")
                            },
                            binding: {},
                            callback: {
                                executeAction: () => null,
                                currentState: async () => {
                                    const resolveCallback = await this.#interactionComponent.data("stateSupplier")
                                    const callback = await resolveCallback()
                                    return await callback()
                                }
                            }
                        }
                    }
                },
                style: [
                    {
                        when: {breakpoint: 'screen'},
                        style: {display: "grid", width: "fit-content", maxWidth: "100%", marginTop: "30px", marginBottom: "30px", marginLeft: "40px", marginRight: "20px"}
                    },
                    {
                        when: {breakpoint: 'laptop'},
                        style: {display: "grid", width: "fit-content", maxWidth: "100%", marginTop: "30px", marginBottom: "30px", marginLeft: "40px", marginRight: "20px"}
                    },
                    {
                        when: {breakpoint: 'mobile'},
                        style: {display: "grid", width: "fit-content", maxWidth: "100%", marginTop: "30px", marginBottom: "30px", marginLeft: "40px", marginRight: "20px"}
                    }
                ]
            },
            consumerWorkflow: {
                parent: "subordinateWorkflows", className: "WorkflowIC", subscriptions: {outbound: [{intentType: "refreshWorkflow", sourceLayer: "MainWorkflowIC", targetLayer: "ComponentVisualization"}, {intentType: "visualAction", sourceLayer: "MainWorkflowIC", targetLayer: "WorkflowIC"}]},
                contractFulfillment: {
                    layerContracts: {
                        ComponentVisualization: {
                            value: {
                                workflow: "consumer", componentClass: "WorkflowIC", backgroundColor: "#fcf6ce", icon: "▶", iconColor: "#91ad00", protocolSource: "../orchestrators/ConsumerOrchestrator.js", label: "Consumer Orchestrator",
                                stateMachine: this.#interactionComponent.data("stateMachineConsumer")
                            },
                            binding: {},
                            callback: {
                                executeAction: () => null,
                                currentState: async () => {
                                    const resolveCallback = await this.#interactionComponent.data("stateConsumer")
                                    const callback = await resolveCallback()
                                    return await callback()
                                }
                            }
                        }
                    }
                },
                style: [
                    {
                        when: {breakpoint: 'screen'},
                        style: {display: "grid", width: "fit-content", maxWidth: "100%", marginTop: "30px", marginBottom: "30px", marginLeft: "20px", marginRight: "40px"}
                    },
                    {
                        when: {breakpoint: 'laptop'},
                        style: {display: "grid", width: "fit-content", maxWidth: "100%", marginTop: "30px", marginBottom: "30px", marginLeft: "20px", marginRight: "40px"}
                    },
                    {
                        when: {breakpoint: 'mobile'},
                        style: {display: "grid", width: "fit-content", maxWidth: "100%", marginTop: "30px", marginBottom: "30px", marginLeft: "20px", marginRight: "40px"}
                    }
                ]
            }
        }}),

        actions: {
            Available_workflowAction: async ({workflow, action}) => await this.#interactionComponent.intent2Owner({type: "workflowAction", intent: {workflow, action}}),

            Available_visualAction: async ({workflow, action, args = {}}) => {
                if (!["supplier", "consumer"].includes(workflow)) return {outcome: "ignored", context: {reason: "unknownVisualWorkflow"}}
                const recipient = this.#interactionComponent.getInteractionComponent(workflow === "supplier" ? "supplierWorkflow" : "consumerWorkflow")
                return await this.#interactionComponent.sendIntent({recipient, targetLayer: "WorkflowIC", intentType: "visualAction", intent: {action, args}})
            },

            Available_refreshChildren: async () => {
                await this.#interactionComponent.sendIntent({recipient: this.#interactionComponent.getInteractionComponent("supplierWorkflow"), targetLayer: "ComponentVisualization", intentType: "refreshWorkflow", intent: {}})
                await this.#interactionComponent.sendIntent({recipient: this.#interactionComponent.getInteractionComponent("consumerWorkflow"), targetLayer: "ComponentVisualization", intentType: "refreshWorkflow", intent: {}})
            }
        }
    })
}
