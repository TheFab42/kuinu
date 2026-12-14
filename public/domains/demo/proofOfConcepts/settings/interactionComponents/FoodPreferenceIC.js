import { InteractionComponent } from "kuinu/InteractionComponent.js"
import { escapeSettingsText, renderSettingsSprite, settingOrigin } from "../resources/SettingsPresentation.js"

export class FoodPreferenceIC extends InteractionComponent {
    static declaration = {
        identity: {id: "FoodPreferenceIC", name: "Food Preference", type: "InteractionComponent"},
        semantics: {purpose: "Change the restaurant food preference", description: "Publishes a food preference to its owner and displays effective settings for the Restaurant Workspace."},
        layer: {
            settingsContract: {
                language: {dataType: "string", enum: ["en", "ja"]},
                foodPreference: {dataType: "string", enum: ["Meat", "Veggie", "Vegan"]}
            },
            intentContract: {
                inbound: {settingsChanged: {}},
                outbound: {foodPreferenceSelected: {parameters: {foodPreference: {dataType: "string", enum: ["Meat", "Veggie", "Vegan"]}}}}
            },
            intentMapping: {inbound: {settingsChanged: [{action: "settingsChanged"}]}},
            stateMachine: {defaultState: "Default", rules: {Default: {definition: {id: 0, priority: 0}, actions: {settingsChanged: {action: "settingsChanged"}}}}}
        }
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: FoodPreferenceIC.declaration.identity.id,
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
                        const button = event.target.closest("[data-preference]")
                        if (!button) return
                        if (!["Meat", "Veggie", "Vegan"].includes(button.dataset.preference)) return
                        const response = await this.#interactionComponent.intent2Owner({
                            type: "foodPreferenceSelected",
                            intent: {foodPreference: button.dataset.preference},
                            async: true
                        })
                        if (response.outcome !== "executed") throw new Error("FoodPreferenceIC | preference update was not executed")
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
        const language = context.effective.language
        const preference = context.effective.foodPreference
        const languageName = language === "ja" ? "Japanese" : "English"
        const originLanguage = escapeSettingsText(settingOrigin("language", context))
        const originPreference = escapeSettingsText(settingOrigin("foodPreference", context))
        const icons = {Meat: "meat", Veggie: "veggie", Vegan: "vegan"}
        const buttons = ["Meat", "Veggie", "Vegan"].map(value =>
            `<button type="button" data-preference="${value}" aria-pressed="${preference === value}" style="display:inline-flex;flex-direction:column;align-items:center;gap:5px;min-width:72px;border:0;border-radius:7px;padding:7px 11px;font-weight:700;color:#252923 !important;cursor:pointer;background:${preference === value ? "#C7F000" : "#F3F4EF"}">${renderSettingsSprite(icons[value], 64)}${value}</button>`
        ).join("")
        return `<div style="position:relative;min-width:0">
            <div style="display:flex;align-items:center;gap:8px;font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.08em;color:#66705F !important">Workspace 2 — Restaurant</div>
            <h2 style="margin:5px 0 14px;font-size:20px;color:#252923 !important;font-weight:700">Food preference</h2>
            <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap"><div style="flex:0 1 112px">${renderSettingsSprite("kuinu2", 112)}</div><div style="flex:1 1 230px;min-width:0">
            <div role="group" aria-label="Choose food preference" style="display:flex;flex-wrap:wrap;gap:6px;padding:4px;border:1px solid #D5D7D0;border-radius:10px;background:#fff;width:fit-content">${buttons}</div>
            </div></div>
        </div>
        <aside aria-label="Effective settings" style="border:1px solid #D8DEDA;border-radius:9px;background:#F7F9F5;padding:12px;color:#252923;line-height:1.4">
            <strong style="display:block;font-size:13px;margin-bottom:8px">Effective settings</strong>
            <div>Language: ${escapeSettingsText(languageName)} (${escapeSettingsText(language)})</div>
            <small style="display:block;margin:2px 0 7px;color:#66705F !important">${originLanguage}</small>
            <div>Food preference: ${escapeSettingsText(preference)}</div>
            <small style="display:block;margin-top:2px;color:#66705F !important">${originPreference}</small>
        </aside>`
    }
}
