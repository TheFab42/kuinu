import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class LanguageContent extends InteractionComponent {
    static declaration = {
        identity: {
            id: "LanguageContent",
            name: "Language Content",
            type: "InteractionComponent"
        },
        semantics: {
            purpose: "Present content using the effective Workspace language",
            description: "Reads the presentation Workspace settings context on each render."
        },
        relations: {represents: ["kuinu.demo.proofOfConcepts.settings:localizedContent"]},
        layer: {
            settingsContract: {
                language: {dataType: "string", defaultValue: "en"}
            },
            intentContract: {inbound: {languageChanged: {parameters: {language: {dataType: "string"}}}}, outbound: {}},
            intentMapping: {inbound: {languageChanged: [{action: "languageChanged"}]}},
            stateMachine: {
                defaultState: "Default",
                rules: {Default: {definition: {id: 0, priority: 0}, actions: {
                    languageChanged: {interState: "Default", target: "Default", action: "languageChanged"}
                }}}
            }
        }
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: LanguageContent.declaration.identity.id,
        actions: {
            languageChanged: async () => await this.#interactionComponent.refreshInteractionComponent("content")
        },
        UIdefinition: () => ({
            default: {
                content: {
                    parent: this,
                    className: "FabElement",
                    parameters: {tag: "span", innerHTML: () => {
                        const context = this.#interactionComponent.settingsContext()
                        const language = context.effective.language
                            ?? this.#interactionComponent.setting("language")
                            ?? "en"
                        return language === "ja"
                            ? "選択された言語: 日本語"
                            : "Selected language: English"
                    }},
                    style: [{when: {}, style: {display: "block", padding: "12px"}}]
                }
            }
        })
    })
}
