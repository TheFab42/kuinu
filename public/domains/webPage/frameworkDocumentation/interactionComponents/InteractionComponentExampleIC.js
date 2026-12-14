import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class InteractionComponentExampleIC extends InteractionComponent {
    static declaration = {
        identity: {
            id: "InteractionComponentExampleIC",
            name: "Interaction Component Example IC",
            type: "InteractionComponent"
        },

        semantics: {description: "Cycles through View, Edit and Saved states and reports observed transitions.",  purpose: "Educational visualization of InteractionComponent"},
        relations: {represents: ["kuinu.webPage.frameworkDocumentation:interaction"]},

        layer: {
            dataContract: {input: {value: {}, binding: {}, callback: {}}, output: {value: {}, binding: {}, callback: {}}},
            intentContract: {inbound: {}, outbound: {exampleObserved: {parameters: {action: {dataType: "string"}, previous: {dataType: "string"}, next: {dataType: "string"}}}}},

            stateMachine: ({
                defaultState: "S0",

                rules: {
                        "S0": {definition: {id: 0, priority: 0}, actions: {advance: {target: "S1", action: "S0_advance"}}},
                        "S1": {definition: {id: 1, priority: 0}, actions: {advance: {target: "S2", action: "S1_advance"}}},
                        "S2": {definition: {id: 2, priority: 0}, actions: {advance: {target: "S0", action: "S2_advance"}}}
                }
            })
        }
    }
    #states = ["View","Edit","Saved"]
    #labels = ["Edit","Save","Reset"]
    #index = 0
    #interactionComponent = this.defineInteractionComponent({
        layer: InteractionComponentExampleIC.declaration.identity.id,

        UIdefinition: () => ({default: {
            state: {parent: this, className: "FabElement", parameters: {tag: "span", innerHTML: () => "State: " + this.#states[this.#index]}, style: [{when: {}, style: {display: "block", fontWeight: "bold", padding: "8px"}}]},
            action: {parent: this, className: "FabElement", parameters: {tag: "span", innerHTML: () => this.#labels[this.#index]}, events: [{event: "click", function: async () => await this.#interactionComponent.stateChange({action: "advance"})}], style: [{when: {}, style: {display: "inline-block", cursor: "pointer", backgroundColor: "#C7F000", color: "#252923", padding: "8px 16px", borderRadius: "5px"}}]}
        }}),

        actions: {
            S0_advance: async () => {await this.#advance(0, 1)},
            S1_advance: async () => {await this.#advance(1, 2)},
            S2_advance: async () => {await this.#advance(2, 0)}
        }
    })
    async #advance(previous, next) {
        this.#index = next
        await this.#interactionComponent.refreshInteractionComponent("state")
        await this.#interactionComponent.refreshInteractionComponent("action")
        const response = await this.#interactionComponent.intent2Owner({type: "exampleObserved", intent: {action: this.#labels[previous], previous: this.#states[previous], next: this.#states[next]}})
        if (response.outcome !== "executed") throw new Error("InteractionComponentExampleIC | observation failed")
    }
}
