import { WorkflowIC } from "./WorkflowIC.js"

export class MainWorkflowIC extends WorkflowIC {

    static declaration = {
        layer: "MainWorkflowIC",
        semantics: {purpose: "Represent the main workflow and its supplier and consumer workflows"},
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
            }
        },
        intentContract: {inbound: {workflowAction: {result: {dataType: "object"}}, refreshChildren: {}}, outbound: {workflowAction: {result: {dataType: "object"}}, refreshWorkflow: {}}}
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: MainWorkflowIC.declaration.layer,
        intentMapping: () => ({inbound: {workflowAction: [{action: "workflowAction"}], refreshChildren: [{action: "refreshChildren"}]}}),
        dataModel: () => ({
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
        stateMachine: () => ({
            defaultState: "Available",
            rules: {
                Available: {definition: {id: 0, priority: 0}, actions: {
                    workflowAction: {action: async ({workflow, action}) => await this.#interactionComponent.intent2Owner({type: "workflowAction", intent: {workflow, action}})},
                    refreshChildren: {action: async () => {
                        await this.#interactionComponent.sendIntent({recipient: this.#interactionComponent.getInteractionComponent("supplierWorkflow"), intentType: "refreshWorkflow", intent: {}})
                        await this.#interactionComponent.sendIntent({recipient: this.#interactionComponent.getInteractionComponent("consumerWorkflow"), intentType: "refreshWorkflow", intent: {}})
                    }}
                }}
            }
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
                parent: "subordinateWorkflows", className: "WorkflowIC", subscriptions: {outbound: [{intentType: "refreshWorkflow", sourceLayer: "MainWorkflowIC", targetLayer: "ComponentVisualization"}], inbound: [{intentType: "workflowAction", sourceLayer: "ComponentVisualization", targetLayer: "MainWorkflowIC"}]},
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
                        style: {display: "grid", width: "fit-content", maxWidth: "100%"}
                    },
                    {
                        when: {breakpoint: 'laptop'},
                        style: {display: "grid", width: "fit-content", maxWidth: "100%"}
                    },
                    {
                        when: {breakpoint: 'mobile'},
                        style: {display: "grid", width: "fit-content", maxWidth: "100%"}
                    }
                ]
            },
            consumerWorkflow: {
                parent: "subordinateWorkflows", className: "WorkflowIC", subscriptions: {outbound: [{intentType: "refreshWorkflow", sourceLayer: "MainWorkflowIC", targetLayer: "ComponentVisualization"}], inbound: [{intentType: "workflowAction", sourceLayer: "ComponentVisualization", targetLayer: "MainWorkflowIC"}]},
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
                        style: {display: "grid", width: "fit-content", maxWidth: "100%"}
                    },
                    {
                        when: {breakpoint: 'laptop'},
                        style: {display: "grid", width: "fit-content", maxWidth: "100%"}
                    },
                    {
                        when: {breakpoint: 'mobile'},
                        style: {display: "grid", width: "fit-content", maxWidth: "100%"}
                    }
                ]
            }
        }})
    })
}
