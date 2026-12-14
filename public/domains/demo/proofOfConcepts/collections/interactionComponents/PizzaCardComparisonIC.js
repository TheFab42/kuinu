import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class PizzaCardComparisonIC extends InteractionComponent {
    static declaration = {
        identity: {id: "PizzaCardComparisonIC", name: "Pizza Card Comparison", type: "InteractionComponent"},
        semantics: {purpose: "Compare base and derived pizza cards", description: "Coordinates a shared pizza and quantity across independently composed and inherited card layers."},
        relations: {represents: ["kuinu.demo.proofOfConcepts.collections:layerContracts"]},
        layer: {
            dataContract: {
                input: {value: {embedded: {dataType: "boolean", defaultValue: true}}, binding: {}, callback: {}},
                output: {value: {}, binding: {}, callback: {}}
            },
            intentContract: {inbound: {}, outbound: {refreshBase: {}, refreshPremium: {}}},
            subscriptions: {baseRefresh: {target: {entity: "PizzaCardIC"}, scope: "owned", outbound: ["refreshBase"]}, premiumRefresh: {target: {entity: "PremiumPizzaCardIC"}, scope: "owned", outbound: ["refreshBase", "refreshPremium"]}},
            intentMapping: {inbound: {}},
            dataModel: {
                embedded: {dataType: "boolean", resolve: [{method: "value", source: "embedded"}]}
            },
            stateMachine: {defaultState: "Available", rules: {Available: {definition: {id: 0, priority: 0}, actions: {}}}}
        }
    }

    #pizzas = [
        {id: "margherita", name: "Margherita", price: 12},
        {id: "diavola", name: "Diavola", price: 16},
        {id: "prosciutto", name: "Prosciutto", price: 15},
        {id: "hawaii", name: "Hawaii", price: 14}
    ]
    #selectedId = "margherita"
    #quantity = 1
    #extraCheese = false
    #architecture = false

    #interactionComponent = this.defineInteractionComponent({
        layer: PizzaCardComparisonIC.declaration.identity.id,
        outerShellStyle: () => ["screen", "laptop", "mobile"].map(breakpoint => ({
            when: {breakpoint},
            style: {display: "block", width: "100%", minWidth: "0", boxSizing: "border-box"}
        })),
        UIdefinition: () => ({default: {
            comparison: {
                parent: this,
                className: "FabElement",
                parameters: {tag: "div"},
                events: [{event: "click", function: async event => {
                    if (event.target.closest("[data-card-action=extra]")) {
                        this.#extraCheese = !this.#extraCheese
                        await this.#refreshCards()
                    }
                }}],
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: "grid", gridTemplateColumns: breakpoint === "mobile" ? "minmax(0,1fr)" : "repeat(2,minmax(0,1fr))", alignItems: "start", gap: "16px", width: "100%", maxWidth: "1000px", margin: "0", boxSizing: "border-box"}}))
            },
            controls: {
                parent: "comparison",
                className: "FabElement",
                parameters: {tag: "div", innerHTML: () => this.#controlsMarkup()},
                events: [{event: "change", function: async event => {
                    if (event.target.dataset.pizzaSelector) {
                        this.#selectedId = event.target.value
                        await this.#refreshCards()
                    }
                }}, {event: "click", function: async event => {
                    const action = event.target.closest("[data-card-action]")
                    if (!action) return
                    if (action.dataset.cardAction === "quantity") {
                        this.#quantity = Math.max(1, Math.min(9, this.#quantity + Number(action.dataset.delta)))
                        await this.#refreshCards()
                    } else if (action.dataset.cardAction === "architecture") {
                        this.#architecture = !this.#architecture
                        await this.#refreshCards()
                    }
                }}],
                style: [{when: {}, style: {gridColumn: "1 / -1", width: "100%"}}]
            },
            baseCard: {
                parent: "comparison",
                className: "PizzaCardIC",
                domain: "kuinu.demo.proofOfConcepts.collections",
                contractFulfillment: {
                    binding: {
                        pizza: async () => this.#selectedPizza(),
                        quantity: async () => this.#quantity
                    },
                    callback: {}
                },
                style: [
                    {when: {breakpoint: "screen"}, style: {gridColumn: "1", gridRow: "2", width: "100%", minWidth: "0"}},
                    {when: {breakpoint: "laptop"}, style: {gridColumn: "1", gridRow: "2", width: "100%", minWidth: "0"}},
                    {when: {breakpoint: "mobile"}, style: {gridColumn: "1", gridRow: "2", width: "100%", minWidth: "0"}}
                ]
            },
            premiumCard: {
                parent: "comparison",
                className: "PremiumPizzaCardIC",
                domain: "kuinu.demo.proofOfConcepts.collections",
                contractFulfillment: {
                    layerContracts: {
                        PizzaCardIC: {
                            binding: {
                                pizza: async () => this.#selectedPizza(),
                                quantity: async () => this.#quantity
                            }
                        },
                        PremiumPizzaCardIC: {
                            binding: {extraCheese: async () => this.#extraCheese}
                        }
                    }
                },
                style: [
                    {when: {breakpoint: "screen"}, style: {gridColumn: "2", gridRow: "2", width: "100%", minWidth: "0"}},
                    {when: {breakpoint: "laptop"}, style: {gridColumn: "2", gridRow: "2", width: "100%", minWidth: "0"}},
                    {when: {breakpoint: "mobile"}, style: {gridColumn: "1", gridRow: "3", width: "100%", minWidth: "0"}}
                ]
            },
            inspector: {
                parent: "comparison",
                className: "FabElement",
                parameters: {tag: "div", innerHTML: () => this.#inspectorMarkup()},
                style: [
                    {when: {breakpoint: "screen"}, style: {gridColumn: "1 / span 2", gridRow: "4", width: "100%"}},
                    {when: {breakpoint: "laptop"}, style: {gridColumn: "1 / span 2", gridRow: "4", width: "100%"}},
                    {when: {breakpoint: "mobile"}, style: {gridColumn: "1", gridRow: "4", width: "100%"}}
                ]
            }
        }}),
        actions: {}
    })

    #selectedPizza() {
        return this.#pizzas.find(pizza => pizza.id === this.#selectedId) ?? this.#pizzas[0]
    }

    async #refreshCards() {
        await this.#interactionComponent.refreshInteractionComponent("controls")
        const base = this.#interactionComponent.getInteractionComponent("baseCard")
        const premium = this.#interactionComponent.getInteractionComponent("premiumCard")
        await this.#interactionComponent.sendIntent({recipient: base, intentType: "refreshBase", targetLayer: "PizzaCardIC", intent: {}, async: true})
        await this.#interactionComponent.sendIntent({recipient: premium, intentType: "refreshBase", targetLayer: "PizzaCardIC", intent: {}, async: true})
        await this.#interactionComponent.sendIntent({recipient: premium, intentType: "refreshPremium", targetLayer: "PremiumPizzaCardIC", intent: {}, async: true})
        await this.#interactionComponent.refreshInteractionComponent("inspector")
    }

    #controlsMarkup() {
        const pizza = this.#selectedPizza()
        const standard = pizza.price * this.#quantity
        const premium = standard + (this.#extraCheese ? 2 * this.#quantity : 0)
        return "<div style='display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;width:100%;padding-bottom:12px;border-bottom:1px solid #e2e5de'>" +
            "<label>Pizza <select data-pizza-selector='true' style='margin-left:6px;padding:7px;border-radius:6px;border:1px solid #ccd1c7'>" +
            this.#pizzas.map(item => "<option value='" + item.id + "'" + (item.id === this.#selectedId ? " selected" : "") + ">" + item.name + "</option>").join("") +
            "</select></label>" +
            "<div style='display:flex;align-items:center;gap:6px'><span>Quantity</span><button type='button' data-card-action='quantity' data-delta='-1' style='width:32px;height:32px;border:1px solid #ccd1c7;border-radius:6px;background:#fff'>−</button><strong>" + this.#quantity + "</strong><button type='button' data-card-action='quantity' data-delta='1' style='width:32px;height:32px;border:1px solid #ccd1c7;border-radius:6px;background:#fff'>+</button></div>" +
            "<button type='button' data-card-action='architecture' aria-pressed='" + this.#architecture + "' style='border:1px solid #ccd1c7;border-radius:6px;padding:8px 12px;background:" + (this.#architecture ? "#E7F0F8" : "#fff") + "'>Show Architecture</button>" +
            "</div>"
    }

    #inspectorMarkup() {
        if (!this.#architecture) return ""
        const pizza = this.#selectedPizza()
        const standard = pizza.price * this.#quantity
        const premium = standard + (this.#extraCheese ? 2 * this.#quantity : 0)
        return "<div style='background:#111111;color:#d9ddd4 !important;padding:16px;border-radius:8px;font-family:ui-monospace,Menlo,monospace;font-size:12px;line-height:1.7'>" +
            "<div style='color:#d9ddd4 !important'><span style='color:#C7F000 !important'>PizzaCardIC</span> component class · 1 component instance</div>" +
            "<div style='color:#d9ddd4 !important'><span style='color:#C7F000 !important'>PremiumPizzaCardIC</span> derived class · 1 derived instance · inherited PizzaCardIC layer</div>" +
            "<div style='color:#d9ddd4 !important'>Binding pizza = " + this.#escape(pizza.name) + " · quantity = " + this.#quantity + "</div>" +
            "<div style='color:#d9ddd4 !important'>Inherited data: unitPrice=" + pizza.price.toFixed(2) + " · totalPrice=" + standard.toFixed(2) + "</div>" +
            "<div style='color:#d9ddd4 !important'>Derived data: extraCheese=" + this.#extraCheese + " · surcharge=" + (this.#extraCheese ? (2 * this.#quantity).toFixed(2) : "0.00") + " · premiumTotal=" + premium.toFixed(2) + "</div></div>"
    }

    #escape(value) {
        return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")
    }
}
