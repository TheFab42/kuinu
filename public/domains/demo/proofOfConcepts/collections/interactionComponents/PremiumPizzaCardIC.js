import { PizzaCardIC } from "./PizzaCardIC.js"

export class PremiumPizzaCardIC extends PizzaCardIC {
    static declaration = {
        identity: {id: "PremiumPizzaCardIC", name: "Premium Pizza Card", type: "InteractionComponent"},
        semantics: {purpose: "Extend the base pizza card", description: "Reuses PizzaCardIC declarations and presentation and adds extra-cheese layer data and calculation."},
        relations: {represents: ["kuinu.demo.proofOfConcepts.collections:layerContracts"]},
        layer: {
            dataContract: {
                input: {
                    value: {},
                    binding: {
                        extraCheese: {dataType: "boolean", defaultValue: false}
                    },
                    callback: {}
                },
                output: {value: {}, binding: {}, callback: {}}
            },
            intentContract: {inbound: {refreshPremium: {}}, outbound: {}},
            intentMapping: {inbound: {refreshPremium: [{action: "refreshPremium"}]}},
            dataModel: {
                inheritedTotalPrice: {dataType: "number", resolve: [{method: "derive", source: "totalPrice", layer: "PizzaCardIC", modifier: "inheritedTotalPrice_modifier"}]},
                extraCheese: {dataType: "boolean", resolve: [{method: "binding", source: "extraCheese"}]},
                premiumTotalPrice: {dataType: "number", resolve: [{method: "derive", source: "inheritedTotalPrice", modifier: "premiumTotalPrice_modifier"}]}
            },
            stateMachine: {defaultState: "Available", rules: {Available: {definition: {id: 0, priority: 0}, actions: {refreshPremium: {action: "refreshPremium"}}}}}
        }
    }

    #extraCheese = false
    #quantity = 1

    #interactionComponent = this.defineInteractionComponent({
        layer: PremiumPizzaCardIC.declaration.identity.id,
        UIdefinition: () => ({default: {
            premiumExtension: {
                parent: this,
                className: "FabElement",
                parameters: {tag: "div", innerHTML: async () => await this.#premiumMarkup()},
                style: [{when: {}, style: {
                    display: "grid", gap: "12px", width: "100%", boxSizing: "border-box",
                    marginTop: "8px", padding: "14px", border: "1px solid #C7F000", borderRadius: "8px", background: "#f7faec"
                }}]
            }
        }}),
        actions: {refreshPremium: async () => await this.#interactionComponent.refreshInteractionComponent("premiumExtension")},
        modifiers: {
            inheritedTotalPrice_modifier: input => input,
            premiumTotalPrice_modifier: input => input + (this.#extraCheese ? 2 * this.#quantity : 0)
        }
    })

    async #premiumMarkup() {
        const extra = await this.#interactionComponent.data("extraCheese")
        const quantity = await this.#interactionComponent.data("quantity", "PizzaCardIC")
        this.#extraCheese = extra
        this.#quantity = quantity
        const premiumTotal = await this.#interactionComponent.data("premiumTotalPrice")
        return "<div style='display:grid;gap:10px;text-align:left'>" +
            "<strong>Premium customization</strong>" +
            "<button type='button' data-card-action='extra' aria-pressed='" + extra + "' style='cursor:pointer;text-align:left;padding:10px;border:1px solid #718900;border-radius:6px;background:" + (extra ? "#C7F000" : "#ffffff") + "'>Extra cheese · CHF 2.00 / pizza</button>" +
            "<strong style='font-size:20px'>Extended total: CHF " + premiumTotal.toFixed(2) + "</strong></div>"
    }
}
