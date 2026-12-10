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
        UIdefinition: () => ({default: {}})
    })
}
