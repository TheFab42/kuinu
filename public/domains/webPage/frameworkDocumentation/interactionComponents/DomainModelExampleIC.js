import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class DomainModelExampleIC extends InteractionComponent {
    static declaration = {
        layer: "DomainModelExampleIC",
        semantics: {description: "Simulates granted and denied authorization outcomes; does not evaluate actual registry permissions.", concepts: ["kuinu.webPage.frameworkDocumentation:domainAuthorization"], purpose: "Educational visualization of Domain Model"},
        dataContract: {input: {value: {}, binding: {}, callback: {}}, output: {value: {}, binding: {}, callback: {}}},
        intentContract: {inbound: {}, outbound: {exampleObserved: {action: {dataType: "string"}, previous: {dataType: "string"}, next: {dataType: "string"}}}}
    }
    #states = ["Unchecked","Simulated authorization granted","Simulated authorization denied"]
    #labels = ["Check allowed","Check denied","Reset"]
    #index = 0
    #interactionComponent = this.defineInteractionComponent({
        layer: DomainModelExampleIC.declaration.layer,
        stateMachine: () => ({defaultState: "S0", rules: {
                "S0": {definition: {id: 0, priority: 0}, actions: {advance: {target: "S1", action: async () => {await this.#advance(0, 1)}}}},
                "S1": {definition: {id: 1, priority: 0}, actions: {advance: {target: "S2", action: async () => {await this.#advance(1, 2)}}}},
                "S2": {definition: {id: 2, priority: 0}, actions: {advance: {target: "S0", action: async () => {await this.#advance(2, 0)}}}}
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
        if (response.outcome !== "executed") throw new Error("DomainModelExampleIC | observation failed")
    }
}
