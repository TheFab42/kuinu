import { PizzaCardIC, pizzaCardMarkup } from "./PizzaCardIC.js"

export class PremiumPizzaCardIC extends PizzaCardIC {
    static declaration = {
        identity: {id: "PremiumPizzaCardIC", name: "Premium Pizza Card", type: "InteractionComponent"},
        semantics: {purpose: "Extend the base pizza card", description: "Reuses PizzaCardIC declarations and presentation and adds extra-cheese layer data and calculation."},
        relations: {represents: ["kuinu.demo.proofOfConcepts.collections:premiumPizzaCard"]},
        layer: {
            dataContract: {
                input: {
                    value: {},
                    binding: {
                        extraCheese: {dataType: "boolean", defaultValue: false},
                        pizza: {dataType: "object"},
                        quantity: {dataType: "number"}
                    },
                    callback: {}
                },
                output: {value: {}, binding: {}, callback: {}}
            },
            intentContract: {inbound: {}, outbound: {}},
            intentMapping: {inbound: {}},
            dataModel: {
                inheritedTotalPrice: {dataType: "number", resolve: [{method: "derive", source: "totalPrice", layer: "PizzaCardIC", modifier: "inheritedTotalPrice_modifier"}]},
                extraCheese: {dataType: "boolean", resolve: [{method: "binding", source: "extraCheese"}]},
                premiumTotalPrice: {dataType: "number", resolve: [{method: "derive", source: "inheritedTotalPrice", modifier: "premiumTotalPrice_modifier"}]}
            },
            stateMachine: {defaultState: "Available", rules: {Available: {definition: {id: 0, priority: 0}, actions: {}}}}
        }
    }

    #extraCheese = false
    #quantity = 1

    #interactionComponent = this.defineInteractionComponent({
        layer: PremiumPizzaCardIC.declaration.identity.id,
        UIdefinition: () => ({default: {
            inheritedCard: {
                parent: this,
                className: "FabElement",
                parameters: {tag: "div", innerHTML: async () => {
                    const pizza = await this.#interactionComponent.data("pizza", "PizzaCardIC")
                    const quantity = await this.#interactionComponent.data("quantity", "PizzaCardIC")
                    const unitPrice = await this.#interactionComponent.data("unitPrice", "PizzaCardIC")
                    const total = await this.#interactionComponent.data("totalPrice", "PizzaCardIC")
                    return pizzaCardMarkup(pizza, quantity, unitPrice, total)
                }},
                style: [{when: {}, style: {width: "100%", border: "1px solid #E7F0F8", borderRadius: "8px", padding: "12px", boxSizing: "border-box"}}]
            },
            premiumExtension: {
                parent: this,
                className: "FabElement",
                parameters: {tag: "div", innerHTML: async () => await this.#premiumMarkup()},
                style: [{when: {}, style: {
                    display: "grid", gap: "12px", width: "100%", boxSizing: "border-box",
                    padding: "14px", border: "1px solid #C7F000", borderRadius: "8px", background: "#f7faec"
                }}]
            }
        }}),
        actions: {},
        modifiers: {
            inheritedTotalPrice_modifier: input => input,
            premiumTotalPrice_modifier: input => input + (this.#extraCheese ? 2 * this.#quantity : 0)
        }
    })

    async #premiumMarkup() {
        const extra = await this.#interactionComponent.data("extraCheese")
        const quantity = await this.#interactionComponent.data("quantity")
        this.#extraCheese = extra
        this.#quantity = quantity
        const premiumTotal = await this.#interactionComponent.data("premiumTotalPrice")
        return "<div style='display:grid;gap:10px;text-align:left'>" +
            "<strong>Premium customization</strong>" +
            "<span style='display:flex;align-items:center;gap:8px'><span aria-hidden='true' style='width:20px;height:20px;border-radius:4px;border:1px solid #718900;background:" + (extra ? "#C7F000" : "#ffffff") + "'></span>Extra cheese · CHF 2.00 / pizza</span>" +
            "<strong style='font-size:20px'>Extended total: CHF " + premiumTotal.toFixed(2) + "</strong></div>"
    }
}
