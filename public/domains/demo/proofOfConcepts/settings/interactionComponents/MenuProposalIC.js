import { InteractionComponent } from "kuinu/InteractionComponent.js"
import { escapeSettingsText, renderSettingsSprite, settingOrigin } from "../resources/SettingsPresentation.js"

export class MenuProposalIC extends InteractionComponent {
    static declaration = {
        identity: {id: "MenuProposalIC", name: "Menu Proposal", type: "InteractionComponent"},
        semantics: {purpose: "Consume contextual settings in a localized pizza proposal", description: "Reads declared effective settings from the Tokyo presentation Workspace and displays their authoritative provenance."},
        layer: {
            settingsContract: {
                language: {dataType: "string", enum: ["en", "ja"]},
                foodPreference: {dataType: "string", enum: ["Meat", "Veggie", "Vegan"]},
                favoriteWaitress: {dataType: "string", enum: ["Nadira", "Dania", "Kay", "Mika", "Monique"]}
            },
            intentContract: {
                inbound: {settingsChanged: {}},
                outbound: {waitressSelected: {parameters: {favoriteWaitress: {dataType: "string", enum: ["Nadira", "Dania", "Kay", "Mika", "Monique"]}}}, tokyoLanguageOverride: {parameters: {enabled: {dataType: "boolean"}}}}
            },
            intentMapping: {inbound: {settingsChanged: [{action: "settingsChanged"}]}},
            stateMachine: {defaultState: "Default", rules: {Default: {definition: {id: 0, priority: 0}, actions: {settingsChanged: {action: "settingsChanged"}}}}}
        }
    }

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
                    events: [{event: "click", function: async event => {
                        const button = event.target.closest("[data-waitress]")
                        if (!button || !["Nadira", "Dania", "Kay", "Mika", "Monique"].includes(button.dataset.waitress)) return
                        const response = await this.#interactionComponent.intent2Owner({type: "waitressSelected", intent: {favoriteWaitress: button.dataset.waitress}, async: true})
                        if (response.outcome !== "executed") throw new Error("MenuProposalIC | waitress update was not executed")
                    }}, {event: "change", function: async event => {
                        if (!event.target.matches("[data-tokyo-override]")) return
                        const response = await this.#interactionComponent.intent2Owner({
                            type: "tokyoLanguageOverride",
                            intent: {enabled: event.target.checked},
                            async: true
                        })
                        if (response.outcome !== "executed") throw new Error("MenuProposalIC | override update was not executed")
                    }}],
                    style: [
                        {when: {breakpoint: "screen"}, style: {display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(220px, 0.65fr)", gap: "16px", boxSizing: "border-box", border: "1px solid #CDD9E3", borderRadius: "12px", background: "#E7F0F8", padding: "18px"}},
                        {when: {breakpoint: "laptop"}, style: {display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(220px, 0.65fr)", gap: "16px", boxSizing: "border-box", border: "1px solid #CDD9E3", borderRadius: "12px", background: "#E7F0F8", padding: "18px"}},
                        {when: {breakpoint: "mobile"}, style: {display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "12px", boxSizing: "border-box", border: "1px solid #CDD9E3", borderRadius: "12px", background: "#E7F0F8", padding: "12px"}}
                    ]
                }
            }
        })
    })

    #html() {
        const context = this.#interactionComponent.settingsContext()
        const effective = context.effective
        const language = effective.language
        const preference = effective.foodPreference
        const waitress = effective.favoriteWaitress
        const overrideEnabled = Object.hasOwn(context.local, "language")

        const japanese = language === "ja"
        const menuTitle = japanese ? "ピザメニューの提案" : "Pizza menu proposal"
        const favoriteText = japanese ? "お気に入りのウェイトレス" : "Favorite waitress"
        const recommendations = {
            Meat: japanese
                ? "おすすめ: ディアボラ（スパイシーなサラミ）・プロシュート（ハム）"
                : "Recommended: Diavola (spicy salami) · Prosciutto (ham)",
            Veggie: japanese
                ? "おすすめ: マルゲリータ（ベジタリアン）"
                : "Recommended: Margherita (vegetarian)",
            Vegan: japanese
                ? "おすすめ: ハワイ（ヴィーガンのパイナップルピザ）"
                : "Recommended: Hawaii (vegan pineapple pizza)"
        }
        const recommendation = recommendations[preference]
        const overrideLabel = japanese ? "東京の言語を日本語に固定" : "Use Japanese locally in Tokyo"
        const inheritLabel = japanese ? "言語を外側のWorkspaceから継承" : "Inherit language from the enclosing Workspace"

        return `<div style="position:relative;min-width:0">
            <div style="display:flex;align-items:center;gap:8px;font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.08em;color:#66705F !important">Workspace 3 — Tokyo restaurant</div>
            <h2 style="display:flex;align-items:center;gap:8px;margin:5px 0 10px;font-size:20px;color:#252923 !important;font-weight:700">${escapeSettingsText(menuTitle)}</h2>
            <div style="min-width:0">
            <p style="margin:0 0 10px">${escapeSettingsText(recommendation ?? "")}</p>
            <strong>${escapeSettingsText(favoriteText)}</strong>
            <div role="group" aria-label="${escapeSettingsText(favoriteText)}" style="display:flex;flex-wrap:wrap;gap:5px;margin:8px 0 12px">${["Nadira", "Dania", "Kay", "Mika", "Monique"].map(name => `<button type="button" data-waitress="${name}" aria-pressed="${waitress === name}" style="display:flex;flex-direction:column;align-items:center;gap:4px;padding:5px;border:1px solid #D5D7D0;border-radius:8px;cursor:pointer;color:#252923 !important;background:${waitress === name ? "#C7F000" : "#fff"}">${renderSettingsSprite(name.toLowerCase(), 52)}${name}</button>`).join("")}</div>
            <label style="display:inline-flex;align-items:center;gap:8px;padding:8px 10px;border:1px solid #D5D7D0;border-radius:8px;background:#fff">
                <input type="checkbox" data-tokyo-override aria-label="${escapeSettingsText(overrideEnabled ? overrideLabel : inheritLabel)}" ${overrideEnabled ? "checked" : ""}>
                ${escapeSettingsText(overrideEnabled ? overrideLabel : inheritLabel)}
            </label>
            </div>
        </div>
        <aside aria-label="Effective settings" style="border:1px solid #D8DEDA;border-radius:9px;background:#F7F9F5;padding:12px;color:#252923;line-height:1.4">
            <strong style="display:block;font-size:13px;margin-bottom:8px">Effective settings</strong>
            <div>Language: ${japanese ? "Japanese (ja)" : "English (en)"}</div>
            <small style="display:block;margin:2px 0 7px;color:#66705F !important">${escapeSettingsText(settingOrigin("language", context, language))}</small>
            <div>Food preference: ${escapeSettingsText(preference ?? "—")}</div>
            <small style="display:block;margin:2px 0 7px;color:#66705F !important">${escapeSettingsText(settingOrigin("foodPreference", context, language))}</small>
            <div>Favorite waitress: ${escapeSettingsText(waitress ?? "—")}</div>
            <small style="display:block;margin-top:2px;color:#66705F !important">${escapeSettingsText(settingOrigin("favoriteWaitress", context, language))}</small>
        </aside>`
    }
}
