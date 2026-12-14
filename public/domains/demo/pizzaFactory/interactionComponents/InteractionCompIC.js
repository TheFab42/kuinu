import { ComponentVisualization } from "./ComponentVisualization.js"

export class InteractionCompIC extends ComponentVisualization {
    static declaration = {
        identity: {
            id: "InteractionCompIC",
            name: "Interaction Comp IC",
            type: "InteractionComponent"
        },

        semantics: {description: "Provides a shared visualization layer for independent interaction components.",  purpose: "Visualize an independent InteractionComponent"},
        relations: {represents: ["kuinu.webPage.frameworkDocumentation:interaction"]},

        layer: {
            dataContract: {input: {value: {}, binding: {}, callback: {}}},
            intentContract: {inbound: {}, outbound: {}},
            dataModel: ({}),

            stateMachine: ({
                defaultState: "Default",
                rules: {Default: {definition: {id: 0, priority: 0}, actions: {}}}
            })
        }
    }
    #interactionComponent = this.defineInteractionComponent({
        layer: InteractionCompIC.declaration.identity.id,
        UIdefinition: () => ({default: {}})
    })
}
