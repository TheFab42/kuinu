import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class ActiveInactiveItem2 extends InteractionComponent {
    static declaration = {
        identity: {
            id: "ActiveInactiveItem2",
            name: "Active Inactive Item 2",
            type: "InteractionComponent"
        },

        semantics: {description: "Displays a bound label and activation colors and reports clicks to its configured recipient.",  purpose: "Display an item whose activation is controlled by its consumer"},
        relations: {represents: ["kuinu.webPage.frameworkDocumentation:widget"]},

        layer: {
            dataContract: {input: {value: {}, binding: {
                label: {dataType: "string"},
                backgroundColorActive: {dataType: "string"},
                backgroundColorInactive: {dataType: "string"},
                initiallyActive: {dataType: "boolean"},
                clickRecipient: {dataType: "object", defaultValue: null}
            }, callback: {}}},

            intentContract: {inbound: {activate: {}, inactivate: {}, refreshItem: {}}, outbound: {clicked: {}}},

            intentMapping: ({
                inbound: {activate: [{action: "activate"}], inactivate: [{action: "inactivate"}], refreshItem: [{action: "refreshItem"}]}
            }),

            dataModel: {
                label: {resolve: [{method: "binding", source: "label"}]},
                backgroundColorActive: {resolve: [{method: "binding", source: "backgroundColorActive"}]},
                backgroundColorInactive: {resolve: [{method: "binding", source: "backgroundColorInactive"}]},
                initiallyActive: {resolve: [{method: "binding", source: "initiallyActive"}]},
                clickRecipient: {default: null, resolve: [{method: "binding", source: "clickRecipient"}]}
            },

            stateMachine: ({
                defaultState: "Inactive",

                rules: {
                    Inactive: {definition: {id: 0, priority: 0}, actions: {
                        refreshItem: {action: "Inactive_refreshItem"},
                        activate: {interState: "Inactive", target: "Active", action: "Inactive_activate"},
                        inactivate: {interState: "Inactive", target: "Inactive", action: "Inactive_inactivate"}
                    }},
                    Active: {definition: {id: 1, priority: 0}, actions: {
                        refreshItem: {action: "Active_refreshItem"},
                        activate: {interState: "Active", target: "Active", action: "Active_activate"},
                        inactivate: {interState: "Active", target: "Inactive", action: "Active_inactivate"}
                    }}
                }
            })
        }
    }
    #isActive = false
    #interactionComponent = this.defineInteractionComponent({
        layer: ActiveInactiveItem2.declaration.identity.id,

        onRender: async () => {
            if (await this.#interactionComponent.data("initiallyActive")) await this.#interactionComponent.stateChange({action: "activate", args: {}})
        },

        actions: {
            Inactive_refreshItem: async () => {
                const active = await this.#interactionComponent.data("initiallyActive")
                await this.#setActive(active)
            },
            Inactive_activate: async () => await this.#setActive(true),
            Inactive_inactivate: async () => await this.#setActive(false),
            Active_refreshItem: async () => {
                const active = await this.#interactionComponent.data("initiallyActive")
                await this.#setActive(active)
            },
            Active_activate: async () => await this.#setActive(true),
            Active_inactivate: async () => await this.#setActive(false)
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
                    display: "grid", fontSize: async () => (await this.#interactionComponent.data("clickRecipient")) ? "12px" : "inherit", padding: async () => (await this.#interactionComponent.data("clickRecipient")) ? "4px 8px" : "12px", margin: async () => (await this.#interactionComponent.data("clickRecipient")) ? "2px 0" : "4px 0", borderRadius: "8px", cursor: async () => (await this.#interactionComponent.data("clickRecipient")) && this.#isActive ? "pointer" : "default",
                    border: "1px solid #aeb5a7", color: "#252923", fontWeight: async () => this.#isActive && (await this.#interactionComponent.data("clickRecipient")) ? "bold" : "normal",
                    backgroundColor: async () => await this.#interactionComponent.data(this.#isActive ? "backgroundColorActive" : "backgroundColorInactive")
                }}))}
        }})
    })
    async #setActive(active) {
        this.#isActive = active
        await this.#interactionComponent.refreshInteractionComponent("innerShell")
    }
}
