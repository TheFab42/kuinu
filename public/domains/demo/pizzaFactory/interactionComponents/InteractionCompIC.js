import { ComponentVisualization } from "./ComponentVisualization.js"

export class InteractionCompIC extends ComponentVisualization {
    static declaration = {
        layer: "InteractionCompIC",
        semantics: {description: "Provides a shared visualization layer for independent interaction components.", concepts: ["kuinu.webPage.frameworkDocumentation:interaction"], purpose: "Visualize an independent InteractionComponent"},
        dataContract: {input: {value: {}, binding: {}, callback: {}}},
        intentContract: {inbound: {}, outbound: {}}
    }
    #interactionComponent = this.defineInteractionComponent({
        layer: InteractionCompIC.declaration.layer,
        dataModel: () => ({}),
        UIdefinition: () => ({default: {}})
    })
}
