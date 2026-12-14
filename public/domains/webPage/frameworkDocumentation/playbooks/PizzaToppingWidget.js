import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class PizzaToppingWidget extends InteractionComponent {
    static declaration = {
        // The runtime identity remains InteractionComponent. "Widget" is a
        // reusable IC specialization, not a separate component type.
        identity: {
            id: "PizzaToppingWidget",
            name: "Pizza Topping Widget",
            type: "InteractionComponent"
        },

        // The description communicates its narrow UI purpose without giving
        // this display widget authority over pizza ordering.
        semantics: {
            purpose: "Render one reusable pizza menu choice",
            description: "A Widget is a focused InteractionComponent specialization, not a separate framework component type."
        },

        // Documentation navigation is semantic metadata, not a subscription.
        relations: {
            represents: ["kuinu.webPage.frameworkDocumentation:widget"]
        },

        layer: {
            // The item label arrives from its owner as a value; the widget does
            // not own or mutate the collection's menu records.
            dataContract: {
                input: {value: {label: {dataType: "string"}}, binding: {}, callback: {}},
                output: {value: {}, binding: {}, callback: {}}
            },
            intentContract: {inbound: {}, outbound: {}},
            intentMapping: {inbound: {}},
            dataModel: {
                label: {
                    dataType: "string",
                    resolve: [{method: "value", source: "label"}]
                }
            },
            // A stable single state is explicit and sufficient for a
            // read-only presentation widget.
            stateMachine: {
                defaultState: "Visible",
                rules: {
                    Visible: {definition: {id: 0, priority: 0}, actions: {}}
                }
            }
        }
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: PizzaToppingWidget.declaration.identity.id,
        UIdefinition: () => ({default: {
            label: {
                parent: this,
                className: "TextElement",
                contractFulfillment: {
                    value: {},
                    binding: {
                        value: async () => await this.#interactionComponent.data("label")
                    },
                    callback: {}
                }
            }
        }})
    })
}
