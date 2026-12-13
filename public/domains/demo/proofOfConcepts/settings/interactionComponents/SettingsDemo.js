import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class SettingsDemo extends InteractionComponent {
    static declaration = {
        identity: {
            id: "SettingsDemo",
            name: "Settings Demo",
            type: "InteractionComponent"
        },

        semantics: {
            "purpose": "Demonstrate inherited settings and runtime enum constraints",
            "description": "Reads color and font size settings, resolves available bond types and validates the supplied output value.",
            "concepts": [
                "kuinu.demo.proofOfConcepts.settings:runtimeConfiguration"
            ]
        },

        layer: {
            settingsContract: {
                color: {dataType: "string"},
                fontSize: {dataType: "number"}
            },

            dataContract: {
                input: {value: {}, binding: {}, callback: {}},
                output: {value: {bondType: {dataType: "string", enum: {resolve: "availableBondTypes"}}}}
            },

            intentContract: {inbound: {}, outbound: {}},

            intentMapping: ({
                inbound: {}
            }),

            dataModel: ({}),

            stateMachine: ({
                defaultState: "Default",
                rules: {Default: {definition: {id: 0, priority: 0}, actions: {}}}
            })
        }
    }

    #bondTypes = ["parent", "sibling", "guardian"]
    #interactionComponent = this.defineInteractionComponent({
        layer: SettingsDemo.declaration.identity.id,

        enumResolvers: {
            availableBondTypes: async () => [...this.#bondTypes]
        },

        outputFulfillment: () => ({value: {bondType: "parent"}}),

        UIdefinition: () => ({
            default: {
                label: {
                    parent: this,
                    className: "TextElement",
                    contractFulfillment: {binding: {value: async () => {
                        const color = this.#interactionComponent.setting("color")
                        const fontSize = this.#interactionComponent.setting("fontSize")
                        const options = await this.#interactionComponent.enumOptions({direction: "output", name: "bondType"})
                        await this.#interactionComponent.validateEnum({direction: "output", name: "bondType", value: "parent"})
                        return `Settings: color=${color}, fontSize=${fontSize}; enum: ${options.join(", ")}`
                    }}},
                    style: [{when: {breakpoint: "screen"}, style: {fontSize: "18px", color: "#333333"}}]
                }
            }
        })
    })
}
