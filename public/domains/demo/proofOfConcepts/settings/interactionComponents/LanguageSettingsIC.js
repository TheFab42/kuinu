import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class LanguageSettingsIC extends InteractionComponent {
    static declaration = {
        identity: {id: "LanguageSettingsIC", name: "Language Settings", type: "InteractionComponent"},
        semantics: {purpose: "Change the application language", description: "Publishes the selected language to its owning orchestrator."},
        layer: {
            settingsContract: {
                language: {dataType: "string", defaultValue: "en"},
                foodPreference: {dataType: "string", defaultValue: "Meat"}
            },
            intentContract: {
                inbound: {settingsChanged: {parameters: {kind: {dataType: "string"}}}},
                outbound: {languageSelected: {parameters: {language: {dataType: "string", enum: ["en", "ja"]}}}}
            },
            intentMapping: {inbound: {settingsChanged: [{action: "settingsChanged"}]}},
            stateMachine: {defaultState: "Default", rules: {Default: {definition: {id: 0, priority: 0}, actions: {settingsChanged: {action: "settingsChanged"}}}}}
        }
    }

    #selectedLanguage = "en"
    #interactionComponent = this.defineInteractionComponent({
        layer: LanguageSettingsIC.declaration.identity.id,
        actions: {
            settingsChanged: async () => await this.#interactionComponent.refreshInteractionComponent("card")
        },
        UIdefinition: () => ({
            default: {
                card: {
                    parent: this,
                    className: "FabElement",
                    parameters: {tag: "section", innerHTML: () => this.#html()},
                    events: [{event: "click", function: async event => {
                        const button = event.target.closest("[data-language]")
                        if (!button) return
                        this.#selectedLanguage = button.dataset.language
                        await this.#interactionComponent.refreshInteractionComponent("card")
                        const response = await this.#interactionComponent.intent2Owner({
                            type: "languageSelected",
                            intent: {language: this.#selectedLanguage},
                            async: true
                        })
                        if (response.outcome !== "executed") throw new Error("LanguageSettingsIC | language update was not executed")
                    }}],
                    style: [{when: {}, style: {display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(180px, 0.42fr)", gap: "16px", boxSizing: "border-box", border: "1px solid #CDD9E3", borderRadius: "12px", background: "#E7F0F8", padding: "18px"}},
                        {when: {breakpoint: "mobile"}, style: {gridTemplateColumns: "minmax(0, 1fr)", padding: "12px"}}]
                }
            }
        })
    })

    #html() {
        const context = this.#interactionComponent.settingsContext()
        const language = context.effective.language ?? this.#selectedLanguage
        this.#selectedLanguage = language
        return `<div>
            <div style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.08em;color:#66705F">Workspace 1 - Application</div>
            <h2 style="margin:5px 0 14px;font-size:20px">Language settings</h2>
            <div style="display:inline-flex;gap:6px;padding:4px;border:1px solid #D5D7D0;border-radius:10px;background:#fff">
                <button type="button" data-language="en" style="border:0;border-radius:7px;padding:9px 14px;font-weight:700;cursor:pointer;background:${language === "en" ? "#C7F000" : "#F3F4EF"}">English</button>
                <button type="button" data-language="ja" style="border:0;border-radius:7px;padding:9px 14px;font-weight:700;cursor:pointer;background:${language === "ja" ? "#C7F000" : "#F3F4EF"}">日本語</button>
            </div>
        </div>
        <aside style="border:1px solid #D8DEDA;border-radius:9px;background:#F7F9F5;padding:12px">
            <strong style="display:block;font-size:13px;margin-bottom:8px">Effective settings</strong>
            <div>Language: ${language === "ja" ? "Japanese (ja)" : "English (en)"}</div>
        </aside>`
    }
}
