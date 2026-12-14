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
            "description": "Reads color and font size settings, resolves available bond types and validates the supplied output value."
        },
        relations: {represents: ["kuinu.demo.proofOfConcepts.settings:runtimeConfiguration"]},
        layer: {
            settingsContract: {
                color: {dataType: "string", defaultValue: "#C7F000"},
                fontSize: {dataType: "number", defaultValue: 24},
                language: {dataType: "string", defaultValue: "en"}
            },

            dataContract: {
                input: {value: {}, binding: {}, callback: {}},
                output: {value: {bondType: {dataType: "string", enum: {resolve: "availableBondTypes"}}}}
            },

            intentContract: {
                inbound: {},
                outbound: {
                    languageSelected: {parameters: {language: {dataType: "string"}}}
                }
            },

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
                    className: "FabElement",
                    parameters: {tag: "span", innerHTML: async () => {
                        const color = this.#interactionComponent.setting("color")
                        const fontSize = this.#interactionComponent.setting("fontSize")
                        const language = this.#interactionComponent.setting("language")
                        const options = await this.#interactionComponent.enumOptions({direction: "output", name: "bondType"})
                        await this.#interactionComponent.validateEnum({direction: "output", name: "bondType", value: "parent"})
                        return `Settings: color=${color}, fontSize=${fontSize}, language=${language}; enum: ${options.join(", ")}`
                    }},
                    style: [{when: {breakpoint: "screen"}, style: {fontSize: "18px", color: "#333333"}}]
                },
                english: {
                    parent: this,
                    className: "FabElement",
                    parameters: {tag: "button", innerHTML: "English"},
                    events: [{event: "click", function: async () => await this.#selectLanguage("en")}],
                    style: [{when: {}, style: {marginRight: "8px"}}]
                },
                japanese: {
                    parent: this,
                    className: "FabElement",
                    parameters: {tag: "button", innerHTML: "Japanese"},
                    events: [{event: "click", function: async () => await this.#selectLanguage("ja")}],
                    style: [{when: {}, style: {}}]
                }
            }
        })
    })
    async #selectLanguage(language) {
        const response = await this.#interactionComponent.intent2Owner({
            type: "languageSelected",
            intent: {language},
            async: true
        })
        if (response.outcome !== "executed") throw new Error("SettingsDemo | language selection was not executed")
        await this.#interactionComponent.refreshInteractionComponent("label")
    }
}
