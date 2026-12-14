import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class PizzaDetailIC extends InteractionComponent {
    static declaration = {
        identity: {id: "PizzaDetailIC", name: "Pizza Detail", type: "InteractionComponent"},
        semantics: {purpose: "Present the currently selected pizza", description: "Resolves the selected pizza and currency display through independent binding contracts."},
        layer: {
            dataContract: {
                input: {
                    value: {},
                    binding: {
                        currencyDisplay: {dataType: "string"},
                        selectedPizza: {dataType: "object", defaultValue: null}
                    },
                    callback: {}
                },
                output: {value: {}, binding: {}, callback: {}}
            },
            intentContract: {inbound: {refreshDetail: {}}, outbound: {}},
            intentMapping: {inbound: {refreshDetail: [{action: "refreshDetail"}]}},
            dataModel: {
                currencyDisplay: {dataType: "string", resolve: [{method: "binding", source: "currencyDisplay"}]},
                selectedPizza: {dataType: "object", resolve: [{method: "binding", source: "selectedPizza"}]}
            },
            stateMachine: {defaultState: "Available", rules: {Available: {definition: {id: 0, priority: 0}, actions: {refreshDetail: {action: "refreshDetail"}}}}}
        }
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: PizzaDetailIC.declaration.identity.id,
        outerShellStyle: () => ["screen", "laptop", "mobile"].map(breakpoint => ({
            when: {breakpoint},
            style: {display: "block", width: "100%", minWidth: "0"}
        })),
        UIdefinition: () => ({default: {
            detail: {
                parent: this,
                className: "FabElement",
                parameters: {tag: "div", innerHTML: async () => {
                    const pizza = await this.#interactionComponent.data("selectedPizza")
                    const currency = await this.#interactionComponent.data("currencyDisplay")
                    if (!pizza) return "<div style='color:#777'>Select a pizza</div>"
                    return "<div style='display:grid;justify-items:start;gap:12px'>" +
                        "<div aria-hidden='true' style='display:grid;place-items:center;width:140px;height:140px;border-radius:50%;background:#F4EFE4;font-size:78px'>🍕</div>" +
                        "<strong style='font-size:28px'>" + this.#escape(pizza.name) + "</strong>" +
                        "<span style='color:#62675e'>" + this.#escape(pizza.description) + "</span>" +
                        "<strong style='font-size:22px'>" + currency + " " + pizza.price.toFixed(2) + "</strong></div>"
                }},
                style: [{when: {}, style: {
                    display: "grid", minHeight: "260px", alignContent: "center", boxSizing: "border-box",
                    padding: "28px", border: "1px solid #dfe3da", borderRadius: "12px", background: "#ffffff", color: "#252923"
                }}]
            }
        }}),
        actions: {refreshDetail: async () => await this.#interactionComponent.refreshInteractionComponent("detail")}
    })

    #escape(value) {
        return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")
    }
}
