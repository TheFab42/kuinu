import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class ActiveInactiveItem2 extends InteractionComponent {
    static declaration = {
        layer: "ActiveInactiveItem2",
        semantics: {description: "Displays a bound label and activation colors and reports clicks to its configured recipient.", concepts: ["kuinu.webPage.frameworkDocumentation:widget"], purpose: "Display an item whose activation is controlled by its consumer"},
        dataContract: {input: {value: {}, binding: {
            label: {dataType: "string"},
            backgroundColorActive: {dataType: "string"},
            backgroundColorInactive: {dataType: "string"},
            initiallyActive: {dataType: "boolean"},
            clickRecipient: {dataType: "object", defaultValue: null}
        }, callback: {}}},
        intentContract: {inbound: {activate: {}, inactivate: {}, refreshItem: {}}, outbound: {clicked: {}}}
    }
    #isActive = false
    #interactionComponent = this.defineInteractionComponent({
        layer: ActiveInactiveItem2.declaration.layer,
        intentMapping: () => ({inbound: {activate: [{action: "activate"}], inactivate: [{action: "inactivate"}], refreshItem: [{action: "refreshItem"}]}}),
        dataModel: () => Object.fromEntries(Object.entries({
            label: "string", backgroundColorActive: "string", backgroundColorInactive: "string", initiallyActive: "boolean", clickRecipient: "object"
        }).map(([name, dataType]) => [name, {dataType, ...(name === "clickRecipient" ? {default: null} : {}), resolve: [{method: "binding", source: name}]}])),
        stateMachine: () => ({defaultState: "Inactive", rules: {
            Inactive: {definition: {id: 0, priority: 0}, actions: this.#actions("Inactive")},
            Active: {definition: {id: 1, priority: 0}, actions: this.#actions("Active")}
        }}),
        onRender: async () => {
            if (await this.#interactionComponent.data("initiallyActive")) await this.#interactionComponent.stateChange({action: "activate", args: {}})
        },
        UIdefinition: () => ({default: {
            innerShell: {parent: this, className: "FabElement", parameters: {tag: "span", innerHTML: async () => await this.#interactionComponent.data("label")},
                events: [{event: "click", function: async () => {
                    const recipient = await this.#interactionComponent.data("clickRecipient")
                    const label = await this.#interactionComponent.data("label")
                    console.log("[ActiveInactiveItem2] click", {label, recipient, active: this.#isActive})
                    if (!recipient || !this.#isActive) return
                    const response = await this.#interactionComponent.sendIntent({
                        ancestor: {domain: recipient.domain, className: recipient.className}, targetLayer: recipient.targetLayer ?? "WorkflowIC", intentType: "clicked", intent: {id: label}, async: true
                    })
                    console.log("[ActiveInactiveItem2] response", {label, response})
                    return response
                }}],
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {
                    display: "grid", fontSize: async () => await this.#interactionComponent.data("clickRecipient") ? "12px" : "inherit", padding: async () => await this.#interactionComponent.data("clickRecipient") ? "4px 8px" : "12px", margin: async () => await this.#interactionComponent.data("clickRecipient") ? "2px 0" : "4px 0", borderRadius: "8px", cursor: async () => await this.#interactionComponent.data("clickRecipient") && this.#isActive ? "pointer" : "default",
                    border: "1px solid #aeb5a7", color: "#252923", fontWeight: async () => this.#isActive && await this.#interactionComponent.data("clickRecipient") ? "bold" : "normal",
                    backgroundColor: async () => await this.#interactionComponent.data(this.#isActive ? "backgroundColorActive" : "backgroundColorInactive")
                }}))}
        }})
    })
    #actions(state) {
        return {
            refreshItem: {action: async () => {
                const active = await this.#interactionComponent.data("initiallyActive")
                await this.#setActive(active)
            }},
            activate: {interState: state, target: "Active", action: async () => await this.#setActive(true)},
            inactivate: {interState: state, target: "Inactive", action: async () => await this.#setActive(false)}
        }
    }
    async #setActive(active) {
        this.#isActive = active
        await this.#interactionComponent.refreshInteractionComponent("innerShell")
    }
}
