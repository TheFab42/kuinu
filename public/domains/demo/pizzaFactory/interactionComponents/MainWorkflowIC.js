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
        intentContract: {inbound: {}, outbound: {}}
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: MainWorkflowIC.declaration.layer,
        intentMapping: () => ({inbound: {}}),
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
                Available: {definition: {id: 0, priority: 0}, actions: {}}
            }
        }),
        UIdefinition: () => ({default: {
            subordinateWorkflows: {
                parent: "content", parentLayer: "WorkflowIC", className: "BasicInteractionComponent",
                style: [
                    {
                        when: {breakpoint: 'screen'},
                        style: {display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "10px", width: "100%"}
                    },
                    {
                        when: {breakpoint: 'laptop'},
                        style: {display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "8px", width: "100%"}
                    },
                    {
                        when: {breakpoint: 'mobile'},
                        style: {display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "8px", width: "100%"}
                    }
                ]
            },
            supplierWorkflow: {
                parent: "subordinateWorkflows", className: "WorkflowIC",
                contractFulfillment: {
                    value: {
                        label: "Supplier Orchestrator",
                        stateMachine: this.#interactionComponent.data("stateMachineSupplier")
                    },
                    binding: {},
                    callback: {
                        currentState: async () => {
                            const resolveCallback = await this.#interactionComponent.data("stateSupplier")
                            const callback = await resolveCallback()
                            return await callback()
                        }
                    }
                },
                style: [
                    {
                        when: {breakpoint: 'screen'},
                        style: {display: "grid", minWidth: "0"}
                    },
                    {
                        when: {breakpoint: 'laptop'},
                        style: {display: "grid", minWidth: "0"}
                    },
                    {
                        when: {breakpoint: 'mobile'},
                        style: {display: "grid", minWidth: "0"}
                    }
                ]
            },
            consumerWorkflow: {
                parent: "subordinateWorkflows", className: "WorkflowIC",
                contractFulfillment: {
                    value: {
                        label: "Consumer Orchestrator",
                        stateMachine: this.#interactionComponent.data("stateMachineConsumer")
                    },
                    binding: {},
                    callback: {
                        currentState: async () => {
                            const resolveCallback = await this.#interactionComponent.data("stateConsumer")
                            const callback = await resolveCallback()
                            return await callback()
                        }
                    }
                },
                style: [
                    {
                        when: {breakpoint: 'screen'},
                        style: {display: "grid", minWidth: "0"}
                    },
                    {
                        when: {breakpoint: 'laptop'},
                        style: {display: "grid", minWidth: "0"}
                    },
                    {
                        when: {breakpoint: 'mobile'},
                        style: {display: "grid", minWidth: "0"}
                    }
                ]
            }
        }})
    })
}
