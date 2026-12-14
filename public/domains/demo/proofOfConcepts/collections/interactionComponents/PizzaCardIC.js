import { InteractionComponent } from "kuinu/InteractionComponent.js"

export function pizzaCardMarkup(pizza, quantity, unitPrice, total) {
    return "<div style='display:grid;justify-items:center;gap:10px;text-align:center'>" +
        "<span aria-hidden='true' style='display:grid;place-items:center;width:88px;height:88px;border-radius:50%;background:#F4EFE4;font-size:46px'>🍕</span>" +
        "<strong style='font-size:22px'>" + String(pizza?.name ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;") + "</strong>" +
        "<span style='color:#62675e'>Quantity: " + quantity + "</span>" +
        "<span>Base unit price: CHF " + unitPrice.toFixed(2) + "</span>" +
        "<strong style='font-size:20px'>Total: CHF " + total.toFixed(2) + "</strong></div>"
}

export class PizzaCardIC extends InteractionComponent {
    static declaration = {
        identity: {id: "PizzaCardIC", name: "Pizza Card", type: "InteractionComponent"},
        semantics: {purpose: "Provide reusable pizza card foundation", description: "Resolves pizza and quantity bindings and calculates the standard card total."},
        relations: {represents: ["kuinu.demo.proofOfConcepts.collections:layerContracts"]},
        layer: {
            dataContract: {
                input: {
                    value: {},
                    binding: {
                        pizza: {dataType: "object"},
                        quantity: {dataType: "number"}
                    },
                    callback: {}
                },
                output: {value: {}, binding: {}, callback: {}}
            },
            intentContract: {inbound: {refreshBase: {}}, outbound: {}},
            intentMapping: {inbound: {refreshBase: [{action: "refreshBase"}]}},
            dataModel: {
                pizza: {dataType: "object", resolve: [{method: "binding", source: "pizza"}]},
                quantity: {dataType: "number", resolve: [{method: "binding", source: "quantity"}]},
                unitPrice: {dataType: "number", resolve: [{method: "derive", source: "pizza", modifier: "unitPrice_modifier"}]},
                totalPrice: {dataType: "number", resolve: [{method: "derive", source: "pizza", modifier: "totalPrice_modifier"}]}
            },
            stateMachine: {defaultState: "Available", rules: {Available: {definition: {id: 0, priority: 0}, actions: {refreshBase: {action: "refreshBase"}}}}}
        }
    }

    #quantity = 1

    #interactionComponent = this.defineInteractionComponent({
        layer: PizzaCardIC.declaration.identity.id,
        outerShellStyle: () => ["screen", "laptop", "mobile"].map(breakpoint => ({
            when: {breakpoint},
            style: {display: "block", width: "100%", minWidth: "0", height: "auto", boxSizing: "border-box"}
        })),
        UIdefinition: () => ({default: {
            card: {
                parent: this,
                className: "FabElement",
                parameters: {tag: "div", innerHTML: async () => await this.#cardMarkup()},
                style: [{when: {}, style: {
                    display: "grid", alignContent: "start", gap: "14px", minHeight: "0", height: "auto",
                    boxSizing: "border-box", padding: "24px", border: "1px solid #dfe3da", borderRadius: "12px", background: "#ffffff", color: "#252923"
                }}]
            }
        }}),
        actions: {refreshBase: async () => await this.#interactionComponent.refreshInteractionComponent("card")},
        modifiers: {
            unitPrice_modifier: pizza => pizza?.price ?? 0,
            totalPrice_modifier: pizza => (pizza?.price ?? 0) * this.#quantity
        }
    })

    async #cardMarkup() {
        const pizza = await this.#interactionComponent.data("pizza")
        const quantity = await this.#interactionComponent.data("quantity")
        this.#quantity = quantity
        const unitPrice = await this.#interactionComponent.data("unitPrice")
        const total = await this.#interactionComponent.data("totalPrice")
        return pizzaCardMarkup(pizza, quantity, unitPrice, total)
    }

    #escape(value) {
        return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")
    }
}
