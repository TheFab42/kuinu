import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class PizzaOrderInteractionComponent extends InteractionComponent {
    static declaration = {
        // This is an actual IC class identity; a constructed order instance
        // has a different runtime ID.
        identity: {
            id: "PizzaOrderInteractionComponent",
            name: "Pizza Order Interaction Component",
            type: "InteractionComponent"
        },

        // Descriptive metadata helps readers understand the boundary but does
        // not itself make the component authoritative for bakery decisions.
        semantics: {
            purpose: "Capture a local pizza choice and submit it to the owner",
            description: "Owns interaction state only; it does not make bakery decisions or call an API."
        },

        // A semantic reference, not a communication or ownership declaration.
        relations: {
            represents: ["kuinu.webPage.frameworkDocumentation:interaction"]
        },

        layer: {
            // The owner supplies the choice as a value; the IC may read it but
            // does not acquire ownership of the application's menu.
            dataContract: {
                input: {value: {pizza: {dataType: "string"}}, binding: {}, callback: {}},
                output: {value: {}, binding: {}, callback: {}}
            },

            // The intent is a request to the owner, not a direct state change in
            // another component. The runtime checks this declaration on dispatch.
            intentContract: {
                inbound: {},
                outbound: {orderSubmitted: {parameters: {pizza: {dataType: "string"}}}}
            },

            // No inbound behavior is needed: the user's local button action
            // drives the declared machine directly.
            intentMapping: {inbound: {}},

            // Resolution explicitly connects the local attribute to its
            // owner-provided contract value.
            dataModel: {
                pizza: {
                    dataType: "string",
                    resolve: [{method: "value", source: "pizza"}]
                }
            },

            // All externally triggered behavior is admitted through this
            // declared state machine, even though it has one state.
            stateMachine: {
                defaultState: "Draft",
                rules: {
                    Draft: {
                        definition: {id: 0, priority: 0},
                        actions: {submit: {action: "Draft_submit"}}
                    }
                }
            }
        }
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: PizzaOrderInteractionComponent.declaration.identity.id,

        UIdefinition: () => ({default: {
            submit: {
                parent: this,
                className: "FabElement",
                parameters: {tag: "button", innerHTML: "Place pizza order"},
                events: [{
                    event: "click",
                    function: async () => await this.#interactionComponent.stateChange({action: "submit"})
                }]
            }
        }}),

        actions: {
            // The owner supplies the pizza value through this IC's contract.
            // The response is checked rather than treating dispatch as success.
            Draft_submit: async () => {
                const pizza = await this.#interactionComponent.data("pizza")
                const response = await this.#interactionComponent.intent2Owner({
                    type: "orderSubmitted",
                    intent: {pizza}
                })
                if (response.outcome !== "executed") {
                    throw new Error("PizzaOrderInteractionComponent | order submission was not executed")
                }
            }
        }
    })
}
