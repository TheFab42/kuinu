import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class WidgetsExampleIC extends InteractionComponent {
    static declaration = {
        layer: "WidgetsExampleIC",
        semantics: {description: "Illustrates active and inactive widget states.", concepts: ["kuinu.webPage.frameworkDocumentation:widget"], purpose: "Educational visualization of Widgets"},
        dataContract: {input: {value: {}, binding: {}, callback: {}}, output: {value: {}, binding: {}, callback: {}}},
        intentContract: {inbound: {}, outbound: {exampleObserved: {action: {dataType: "string"}, previous: {dataType: "string"}, next: {dataType: "string"}}}}
    }
    #states = ["Inactive","Active"]
    #labels = ["Activate","Deactivate"]
    #index = 0
    #interactionComponent = this.defineInteractionComponent({
        layer: WidgetsExampleIC.declaration.layer,
        stateMachine: () => ({defaultState: "S0", rules: {
                "S0": {definition: {id: 0, priority: 0}, actions: {advance: {target: "S1", action: async () => {await this.#advance(0, 1)}}}},
                "S1": {definition: {id: 1, priority: 0}, actions: {advance: {target: "S0", action: async () => {await this.#advance(1, 0)}}}}
        }}),
        UIdefinition: () => ({default: {
            state: {parent: this, className: "FabElement", parameters: {tag: "span", innerHTML: () => "State: " + this.#states[this.#index]}, style: [{when: {}, style: {display: "block", fontWeight: "bold", padding: "8px"}}]},
            action: {parent: this, className: "FabElement", parameters: {tag: "span", innerHTML: () => this.#labels[this.#index]}, events: [{event: "click", function: async () => await this.#interactionComponent.stateChange({action: "advance"})}], style: [{when: {}, style: {display: "inline-block", cursor: "pointer", backgroundColor: "#C7F000", color: "#252923", padding: "8px 16px", borderRadius: "5px"}}]}
        }})
    })
    async #advance(previous, next) {
        this.#index = next
        await this.#interactionComponent.refreshInteractionComponent("state")
        await this.#interactionComponent.refreshInteractionComponent("action")
        const response = await this.#interactionComponent.intent2Owner({type: "exampleObserved", intent: {action: this.#labels[previous], previous: this.#states[previous], next: this.#states[next]}})
        if (response.outcome !== "executed") throw new Error("WidgetsExampleIC | observation failed")
    }
}
