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

    #language = null

    #interactionComponent = this.defineInteractionComponent({
        layer: LanguageContent.declaration.identity.id,
        actions: {
            languageChanged: async ({language}) => {
                console.log("LanguageContent languageChanged", language)
                this.#language = language ?? null
                await this.#interactionComponent.refreshInteractionComponent("content")
            }
        },
        UIdefinition: () => ({
            default: {
                content: {
                    parent: this,
                    className: "FabElement",
                    parameters: {tag: "span", innerHTML: () => {
                        const context = this.#interactionComponent.settingsContext()
                        const language = this.#language
                            ?? context.effective.language
                            ?? this.#interactionComponent.setting("language")
                            ?? "en"
                        if (language === "ja") {
                            return '<article style="display:grid;gap:14px"><div style="background:#FFFFFF;border:1px solid #D5D9D1;border-radius:9px;padding:18px"><h3 style="margin:0 0 8px;font-size:20px;line-height:1.25;color:#252923">Kuinuへようこそ！</h3><p style="margin:0;font-size:16px;line-height:1.6;color:#3F443D">選択された言語は日本語です。</p></div><footer style="font-size:13px;color:#5D6259">Effective Workspace language: 日本語</footer></article>'
                        }
                        return '<article style="display:grid;gap:14px"><div style="background:#FFFFFF;border:1px solid #D5D9D1;border-radius:9px;padding:18px"><h3 style="margin:0 0 8px;font-size:20px;line-height:1.25;color:#252923">Welcome to Kuinu!</h3><p style="margin:0;font-size:16px;line-height:1.6;color:#3F443D">Your language is English.</p></div><footer style="font-size:13px;color:#5D6259">Effective Workspace language: English</footer></article>'
                    }},
                    style: [{when: {}, style: {display: "block", width: "100%"}}]
                }
            }
        })
    })
}
