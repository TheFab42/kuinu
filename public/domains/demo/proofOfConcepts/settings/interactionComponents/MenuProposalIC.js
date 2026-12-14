import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class MenuProposalIC extends InteractionComponent {
    static declaration = {
        identity: {id: "MenuProposalIC", name: "Menu Proposal", type: "InteractionComponent"},
        semantics: {purpose: "Consume contextual settings in a localized pizza proposal", description: "Reads effective settings from the Tokyo presentation context."},
        layer: {
            settingsContract: {
                language: {dataType: "string", defaultValue: "en"},
                foodPreference: {dataType: "string", defaultValue: "Meat"},
                favoriteWaitress: {dataType: "string", defaultValue: "Nadira"}
            },
            intentContract: {
                inbound: {settingsChanged: {parameters: {kind: {dataType: "string"}}}},
                outbound: {tokyoLanguageOverride: {parameters: {enabled: {dataType: "boolean"}}}}
            },
            intentMapping: {inbound: {settingsChanged: [{action: "settingsChanged"}]}},
            stateMachine: {defaultState: "Default", rules: {Default: {definition: {id: 0, priority: 0}, actions: {settingsChanged: {action: "settingsChanged"}}}}}
        }
    }

    #overrideEnabled = true
    #interactionComponent = this.defineInteractionComponent({
        layer: MenuProposalIC.declaration.identity.id,
        actions: {
            settingsChanged: async () => await this.#interactionComponent.refreshInteractionComponent("card")
        },
        UIdefinition: () => ({
            default: {
                card: {
                    parent: this,
                    className: "FabElement",
                    parameters: {tag: "section", innerHTML: () => this.#html()},
                    events: [{event: "change", function: async event => {
                        if (!event.target.matches("[data-tokyo-override]")) return
                        this.#overrideEnabled = event.target.checked
                        const response = await this.#interactionComponent.intent2Owner({
                            type: "tokyoLanguageOverride",
                            intent: {enabled: this.#overrideEnabled},
                            async: true
                        })
                        if (response.outcome !== "executed") throw new Error("MenuProposalIC | override update was not executed")
                    }}],
                    style: [{when: {}, style: {display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(180px, 0.42fr)", gap: "16px", boxSizing: "border-box", border: "1px solid #CDD9E3", borderRadius: "12px", background: "#E7F0F8", padding: "18px"}},
                        {when: {breakpoint: "mobile"}, style: {gridTemplateColumns: "minmax(0, 1fr)", padding: "12px"}}]
                }
            }
        })
    })

    #html() {
        const context = this.#interactionComponent.settingsContext()
        const effective = context.effective
        const language = effective.language ?? "ja"
        const preference = effective.foodPreference ?? "Meat"
        const waitress = effective.favoriteWaitress ?? "Nadira"
        const provenance = context.provenance ?? {}
        this.#overrideEnabled = Object.hasOwn(context.local, "language")

        const japanese = language === "ja"
        const menuTitle = japanese ? "ピザメニューの提案" : "Pizza menu proposal"
        const favoriteText = japanese ? "お気に入りウェイトレス" : "Favorite waitress"
        const recommendationText = japanese
            ? (preference === "Meat" ? "おすすめ: マリナーラにプロシュート" : preference === "Veggie" ? "おすすめ: マルゲリータと野菜ピザ" : "おすすめ: ヴィーガン野菜ピザ")
            : (preference === "Meat" ? "Recommended: Margherita with prosciutto" : preference === "Veggie" ? "Recommended: Margherita and vegetable pizza" : "Recommended: Vegan vegetable pizza")

        return `<div>
            <div style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.08em;color:#66705F">Workspace 3 - Tokyo restaurant</div>
            <h2 style="margin:5px 0 10px;font-size:20px">${menuTitle}</h2>
            <p style="margin:0 0 10px">${recommendationText}</p>
            <p style="margin:0 0 12px"><strong>${favoriteText}:</strong> ${waitress}</p>
            <label style="display:inline-flex;align-items:center;gap:8px;padding:8px 10px;border:1px solid #D5D7D0;border-radius:8px;background:#fff">
                <input type="checkbox" data-tokyo-override ${this.#overrideEnabled ? "checked" : ""}>
                ${japanese ? "東京の日本語設定" : "Tokyo Japanese override"}
            </label>
        </div>
        <aside style="border:1px solid #D8DEDA;border-radius:9px;background:#F7F9F5;padding:12px">
            <strong style="display:block;font-size:13px;margin-bottom:8px">Effective settings</strong>
            <div>Language: ${japanese ? "Japanese (ja)" : "English (en)"}${provenance.language ? ` - ${provenance.language}` : ""}</div>
            <div>Food preference: ${preference}${provenance.foodPreference ? ` - ${provenance.foodPreference}` : ""}</div>
            <div>Favorite waitress: ${waitress}${provenance.favoriteWaitress ? ` - ${provenance.favoriteWaitress}` : ""}</div>
        </aside>`
    }
}
