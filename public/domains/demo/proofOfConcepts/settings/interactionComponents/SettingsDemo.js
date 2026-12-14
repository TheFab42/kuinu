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
                input: {value: {embedded: {dataType: "boolean", defaultValue: false, optional: true}}, binding: {}, callback: {}},
                output: {value: {bondType: {dataType: "string", enum: {resolve: "availableBondTypes"}}}}
            },

            exposure: {
                selectEnglish: {visual: true, agentic: true, intent: "selectLanguage", arguments: {language: "en"}},
                selectJapanese: {visual: true, agentic: true, intent: "selectLanguage", arguments: {language: "ja"}}
            },
            intentContract: {
                inbound: {selectLanguage: {parameters: {language: {dataType: "string"}}}},
                outbound: {
                    languageSelected: {parameters: {language: {dataType: "string"}}},
                    languageChanged: {parameters: {language: {dataType: "string"}}}
                }
            },

            intentMapping: ({
                inbound: {selectLanguage: [{action: "selectLanguage"}]}
            }),

            dataModel: ({
                embedded: {dataType: "boolean", defaultValue: false, resolve: [{method: "value", source: "embedded"}]}
            }),

            stateMachine: ({
                defaultState: "Default",
                rules: {Default: {definition: {id: 0, priority: 0}, actions: {selectLanguage: {action: "Default_selectLanguage"}}}}
            })
        }
    }

    #bondTypes = ["parent", "sibling", "guardian"]
    #selectedLanguage = null
    #interactionComponent = this.defineInteractionComponent({
        layer: SettingsDemo.declaration.identity.id,

        actions: {
            Default_selectLanguage: async ({language}) => await this.#selectLanguage(language)
        },

        enumResolvers: {
            availableBondTypes: async () => [...this.#bondTypes]
        },

        outputFulfillment: () => ({value: {bondType: "parent"}}),

        UIdefinition: () => ({
            default: {
                page: {
                    parent: this,
                    className: "FabElement",
                    parameters: {tag: "article", innerHTML: async () => await this.#isEmbedded() ? "" : '<h1 class="kuinu-page-title">Settings &amp; Localization</h1><span class="kuinu-title-accent" aria-hidden="true"></span><p class="kuinu-page-subtitle">Experience how Workspace settings propagate to independently implemented interaction components.</p>'},
                    style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                        when: {breakpoint},
                        style: {display: "block", width: "100%", minWidth: "0", maxWidth: async () => await this.#isEmbedded() ? "none" : "980px", margin: "0 auto", boxSizing: "border-box", padding: async () => await this.#isEmbedded() ? "0" : breakpoint === "mobile" ? "18px 12px 28px" : "28px 24px 36px", fontFamily: "var(--kuinu-page-font)", color: "#252923"}
                    }))
                },
                introduction: {
                    parent: "page",
                    className: "FabElement",
                    parameters: {tag: "div", innerHTML: ""},
                    style: [{when: {}, style: {display: "block", marginBottom: "18px"}}]
                },
                mainGrid: {
                    parent: "page",
                    className: "FabElement",
                    parameters: {tag: "div", innerHTML: ""},
                    style: [
                        {when: {breakpoint: "screen"}, style: {display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)", gap: "16px", alignItems: "stretch"}},
                        {when: {breakpoint: "laptop"}, style: {display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)", gap: "16px", alignItems: "stretch"}},
                        {when: {breakpoint: "mobile"}, style: {display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "16px", alignItems: "stretch"}}
                    ]
                },
                workspacePanel: {
                    parent: "mainGrid",
                    className: "FabElement",
                    parameters: {tag: "section", innerHTML: '<h2 class="kuinu-page-subtitle" style="margin:0 0 18px">Workspace settings</h2>'},
                    style: [{when: {}, style: {display: "grid", alignContent: "start", gap: "14px", minHeight: "220px", boxSizing: "border-box", border: "1px solid #DED7C8", borderRadius: "12px", background: "#F4EFE4", padding: "22px"}}]
                },
                languageLabel: {
                    parent: "workspacePanel",
                    className: "FabElement",
                    parameters: {tag: "span", innerHTML: "Language"},
                    style: [{when: {}, style: {display: "block", fontSize: "14px", fontWeight: "700", color: "#3F443D"}}]
                },
                languageButtons: {
                    parent: "workspacePanel",
                    className: "FabElement",
                    parameters: {tag: "div", innerHTML: () => {
                        const language = this.#language()
                        const englishBackground = language === "en" ? "#C7F000" : "#F3F4EF"
                        const japaneseBackground = language === "ja" ? "#C7F000" : "#F3F4EF"
                        return `<button type="button" data-language="en" style="min-width:88px;border:0;border-radius:7px;background:${englishBackground};color:#252923;cursor:pointer;font-weight:700;padding:9px 14px">English</button><button type="button" data-language="ja" style="min-width:88px;border:0;border-radius:7px;background:${japaneseBackground};color:#252923;cursor:pointer;font-weight:700;padding:9px 14px">日本語</button>`
                    }},
                    events: [{event: "click", function: async event => {
                        const button = event.target.closest("[data-language]")
                        if (button) await this.#selectLanguage(button.dataset.language)
                    }}],
                    style: [{when: {}, style: {display: "inline-flex", gap: "6px", width: "fit-content", padding: "4px", border: "1px solid #D5D7D0", borderRadius: "10px", background: "#FFFFFF"}}]
                },
                themeRow: {
                    parent: "workspacePanel",
                    className: "FabElement",
                    parameters: {tag: "div", innerHTML: async () => {
                        const color = await this.#color()
                        return `<span style="display:block;font-size:14px;font-weight:700;margin-bottom:8px">Effective theme color</span><span style="display:flex;align-items:center;gap:10px"><span style="display:inline-block;width:28px;height:28px;border:1px solid #BFC4BA;border-radius:7px;background:${this.#escapeStyle(color)}"></span><code style="font-size:14px;color:#252923">${this.#escapeStyle(color)}</code></span>`
                    }},
                    style: [{when: {}, style: {display: "block"}}]
                },
                fontRow: {
                    parent: "workspacePanel",
                    className: "FabElement",
                    parameters: {tag: "div", innerHTML: async () => `<span style="display:block;font-size:14px;font-weight:700;margin-bottom:6px">Effective font size</span><strong style="font-size:20px">${await this.#fontSize()} px</strong>`},
                    style: [{when: {}, style: {display: "block"}}]
                },
                localizedPanel: {
                    parent: "mainGrid",
                    className: "FabElement",
                    parameters: {tag: "section", innerHTML: '<h2 class="kuinu-page-subtitle" style="margin:0 0 18px">Localized component</h2>'},
                    style: [{when: {}, style: {display: "grid", alignContent: "start", gap: "12px", minHeight: "220px", boxSizing: "border-box", border: "1px solid #CDD9E3", borderRadius: "12px", background: "#E7F0F8", padding: "22px"}}]
                },
                languageContent: {
                    parent: "localizedPanel",
                    className: "LanguageContent",
                    domain: "kuinu.demo.proofOfConcepts.settings",
                    subscriptions: {outbound: [{intentType: "languageChanged", sourceLayer: "SettingsDemo", targetLayer: "LanguageContent"}]},
                    contractFulfillment: {value: {}, binding: {}, callback: {}},
                    style: [{when: {}, style: {display: "block"}}]
                },
                enumSection: {
                    parent: "page",
                    className: "FabElement",
                    parameters: {tag: "section", innerHTML: async () => {
                        const options = await this.#interactionComponent.enumOptions({direction: "output", name: "bondType"})
                        await this.#interactionComponent.validateEnum({direction: "output", name: "bondType", value: "parent"})
                        const items = options.map(option => `<span style="display:inline-block;background:#FFFFFF;border:1px solid #D5D9D1;border-radius:7px;padding:7px 12px;font-size:14px;color:#252923">${this.#escapeStyle(option)}</span>`).join("")
                        return `<h2 class="kuinu-page-subtitle" style="margin:0 0 6px">Runtime enum resolution</h2><p class="kuinu-page-flow" style="margin:0 0 14px">Available bond types resolved from the component's declared output contract.</p><div style="display:flex;flex-wrap:wrap;gap:8px">${items}</div>`
                    }},
                    style: [{when: {}, style: {display: "block", boxSizing: "border-box", width: "100%", marginTop: "16px", border: "1px solid #E0E2DC", borderRadius: "12px", background: "#F3F4EF", padding: "20px"}}]
                }
            }
        })
    })
    async #isEmbedded() {
        return await this.#interactionComponent.data("embedded") === true
    }

    #language() {
        return this.#selectedLanguage ?? this.#interactionComponent.setting("language") ?? "en"
    }
    async #color() {
        return this.#interactionComponent.setting("color") ?? "#C7F000"
    }
    async #fontSize() {
        return this.#interactionComponent.setting("fontSize") ?? 24
    }
    #escapeStyle(value) {
        return String(value).replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character])
    }
    async #selectLanguage(language) {
        if (!["en", "ja"].includes(language)) throw new Error("SettingsDemo | unsupported language")
        const response = await this.#interactionComponent.intent2Owner({
            type: "languageSelected",
            intent: {language},
            async: true
        })
        if (response.outcome !== "executed") throw new Error("SettingsDemo | language selection was not executed")
        this.#selectedLanguage = language
        const contentResponse = await this.#interactionComponent.sendIntent({
            recipient: this.#interactionComponent.getInteractionComponent("languageContent"),
            targetLayer: "LanguageContent",
            intentType: "languageChanged",
            intent: {language},
            async: true
        })
        if (contentResponse.outcome !== "executed") throw new Error("SettingsDemo | language content update was not executed")
        await this.#interactionComponent.refreshInteractionComponent("languageButtons")
        await this.#interactionComponent.refreshInteractionComponent("themeRow")
        await this.#interactionComponent.refreshInteractionComponent("fontRow")
        return {outcome: "executed", context: {language}}
    }
}
