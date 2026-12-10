import { ComponentVisualization } from "./ComponentVisualization.js"

export class WorkflowIC extends ComponentVisualization {
    static declaration = {
        layer: "WorkflowIC",
        semantics: {purpose: "Visualize an Orchestrator workflow"},
        dataContract: {input: {value: {}, binding: {}, callback: {}}},
        intentContract: {inbound: {}, outbound: {}}
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: WorkflowIC.declaration.layer,
        dataModel: () => ({}),
        UIdefinition: () => ({default: {
            bakery: {
                parent: "content", parentLayer: "ComponentVisualization", className: "Bakery",
                condition: async () => await this.#interactionComponent.data("workflow", "ComponentVisualization") === "supplier",
                contractFulfillment: {
                    layerContracts: {
                        ComponentVisualization: {
                            value: {workflow: "visual", componentClass: "Bakery", label: "Bakery", backgroundColor: "#E7F0F8", icon: "IC", iconColor: "#668fb3", protocolSource: "./Bakery.js", stateMachine: {}},
                            binding: {},
                            callback: {currentState: () => null, executeAction: () => null}
                        }
                    }
                }
            },
            hungryKuinu: {
                parent: "content", parentLayer: "ComponentVisualization", className: "HungryKuinu",
                condition: async () => await this.#interactionComponent.data("workflow", "ComponentVisualization") === "consumer",
                contractFulfillment: {
                    layerContracts: {
                        ComponentVisualization: {
                            value: {workflow: "visual", componentClass: "HungryKuinu", label: "HungryKuinu", backgroundColor: "#E7F0F8", icon: "IC", iconColor: "#668fb3", protocolSource: "./HungryKuinu.js", stateMachine: {}},
                            binding: {},
                            callback: {currentState: () => null, executeAction: () => null}
                        }
                    }
                }
            }
        }})
    })
}
