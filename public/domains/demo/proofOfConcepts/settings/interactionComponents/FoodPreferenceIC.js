import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class FoodPreferenceIC extends InteractionComponent {
    static declaration = {
        identity: {id: "FoodPreferenceIC", name: "Food Preference", type: "InteractionComponent"},
        semantics: {purpose: "Change the restaurant food preference", description: "Publishes the selected preference to its owning orchestrator."},
        layer: {
            settingsContract: {
                language: {dataType: "string", defaultValue: "en"},
                foodPreference: {dataType: "string", defaultValue: "Meat"}
            },
            intentContract: {
                inbound: {settingsChanged: {parameters: {kind: {dataType: "string"}}}},
                outbound: {foodPreferenceSelected: {parameters: {foodPreference: {dataType: "string", enum: ["Meat", "Veggie", "Vegan"]}}}}
            },
            intentMapping: {inbound: {settingsChanged: [{action: "settingsChanged"}]}},
            stateMachine: {defaultState: "Default", rules: {Default: {definition: {id: 0, priority: 0}, actions: {settingsChanged: {action: "settingsChanged"}}}}}
        }
    }

    #selectedPreference = "Meat"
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
                        this.#selectedPreference = button.dataset.preference
                        await this.#interactionComponent.refreshInteractionComponent("card")
                        const response = await this.#interactionComponent.intent2Owner({
                            type: "foodPreferenceSelected",
                            intent: {foodPreference: this.#selectedPreference},
                            async: true
                        })
                        if (response.outcome !== "executed") throw new Error("FoodPreferenceIC | preference update was not executed")
                    }}],
                    style: [{when: {}, style: {display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(180px, 0.42fr)", gap: "16px", boxSizing: "border-box", border: "1px solid #CDD9E3", borderRadius: "12px", background: "#E7F0F8", padding: "18px"}},
                        {when: {breakpoint: "mobile"}, style: {gridTemplateColumns: "minmax(0, 1fr)", padding: "12px"}}]
                }
            }
        })
    })

    #html() {
        const context = this.#interactionComponent.settingsContext()
        const preference = context.effective.foodPreference ?? this.#selectedPreference
        this.#selectedPreference = preference
        const buttons = ["Meat", "Veggie", "Vegan"].map(value =>
            `<button type="button" data-preference="${value}" style="border:0;border-radius:7px;padding:9px 12px;font-weight:700;cursor:pointer;background:${preference === value ? "#C7F000" : "#F3F4EF"}">${value}</button>`
        ).join("")
        return `<div>
            <div style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.08em;color:#66705F">Workspace 2 - Restaurant</div>
            <h2 style="margin:5px 0 14px;font-size:20px">Food preference</h2>
            <div style="display:flex;flex-wrap:wrap;gap:6px;padding:4px;border:1px solid #D5D7D0;border-radius:10px;background:#fff;width:fit-content">${buttons}</div>
        </div>
        <aside style="border:1px solid #D8DEDA;border-radius:9px;background:#F7F9F5;padding:12px">
            <strong style="display:block;font-size:13px;margin-bottom:8px">Effective settings</strong>
            <div>Language: ${context.effective.language === "ja" ? "Japanese" : "English"}</div>
            <div>Food preference: ${preference}</div>
        </aside>`
    }
}
