import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class PizzaItemIC extends InteractionComponent {
    static declaration = {
        identity: {id: "PizzaItemIC", name: "Pizza Item", type: "InteractionComponent"},
        semantics: {purpose: "Render one collection-managed pizza row", description: "Resolves item-specific pizza data and reports selection without owning the menu."},
        relations: {represents: ["kuinu.webPage.frameworkDocumentation:collection"]},
        layer: {
            dataContract: {
                input: {
                    value: {},
                    binding: {
                        pizza: {dataType: "object"},
                        selectedId: {dataType: "string"}
                    },
                    callback: {selectPizza: {dataType: "function"}}
                },
                output: {value: {}, binding: {}, callback: {}}
            },
            intentContract: {inbound: {refreshItem: {}}, outbound: {}},
            intentMapping: {inbound: {refreshItem: [{action: "refreshItem"}]}},
            dataModel: {
                selectPizza: {dataType: "function", resolve: [{method: "callback", source: "selectPizza"}]},
                pizza: {dataType: "object", resolve: [{method: "binding", source: "pizza"}]},
                selectedId: {dataType: "string", resolve: [{method: "binding", source: "selectedId"}]}
            },
            stateMachine: {defaultState: "Available", rules: {Available: {definition: {id: 0, priority: 0}, actions: {refreshItem: {action: "refreshItem"}}}}}
        }
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: PizzaItemIC.declaration.identity.id,
        outerShellStyle: () => ["screen", "laptop", "mobile"].map(breakpoint => ({
            when: {breakpoint},
            style: {display: "block", width: "100%", minWidth: "0"}
        })),
        UIdefinition: () => ({default: {
            row: {
                parent: this,
                className: "FabElement",
                parameters: {tag: "button", innerHTML: async () => {
                    const pizza = await this.#interactionComponent.data("pizza")
                    const selected = await this.#interactionComponent.data("selectedId")
                    const active = pizza.id === selected
                    return "<span style='display:grid;grid-template-columns:34px minmax(0,1fr) 18px;align-items:center;width:100%;text-align:left;gap:10px'>" +
                        "<span aria-hidden='true' style='display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:#F4EFE4;font-size:20px'>🍕</span>" +
                        "<span><strong style='display:block'>" + this.#escape(pizza.name) + "</strong><span style='font-size:12px;color:#6d7168'>" + this.#escape(pizza.description) + "</span></span>" +
                        "<span aria-label='" + (active ? "selected" : "not selected") + "' style='width:14px;height:14px;border:2px solid " + (active ? "#718900" : "#c8cdc2") + ";border-radius:50%;background:" + (active ? "#C7F000" : "#ffffff") + "'></span></span>"
                }},
                events: [{event: "click", function: async () => {
                    const pizza = await this.#interactionComponent.data("pizza")
                    const resolveCallback = await this.#interactionComponent.data("selectPizza")
                    const callback = await resolveCallback()
                    if (typeof callback === "function") await callback()
                }}],
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {
                    display: "block", width: "100%", border: "0", borderRadius: "8px", padding: "10px",
                    margin: "0", cursor: "pointer", background: "#f7f8f5", color: "#252923", fontFamily: "var(--kuinu-page-font)"
                }}))
            }
        }}),
        actions: {
            refreshItem: async () => await this.#interactionComponent.refreshInteractionComponent("row")
        }
    })

    #escape(value) {
        return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")
    }
}
