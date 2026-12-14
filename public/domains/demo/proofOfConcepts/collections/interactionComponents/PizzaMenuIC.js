import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class PizzaMenuIC extends InteractionComponent {
    static declaration = {
        identity: {id: "PizzaMenuIC", name: "Pizza Menu", type: "InteractionComponent"},
        semantics: {purpose: "Coordinate a composed reactive pizza menu", description: "Owns selection and collection membership while fulfilling independent child contracts."},
        relations: {represents: ["kuinu.webPage.frameworkDocumentation:collection"]},
        layer: {
            dataContract: {
                input: {value: {embedded: {dataType: "boolean", defaultValue: true}}, binding: {}, callback: {}},
                output: {value: {}, binding: {}, callback: {}}
            },
            intentContract: {inbound: {}, outbound: {refreshItems: {}, refreshDetail: {}}},
            subscriptions: {refreshChildren: {target: {entity: "PizzaListIC"}, scope: "owned", outbound: ["refreshItems"]}, refreshDetail: {target: {entity: "PizzaDetailIC"}, scope: "owned", outbound: ["refreshDetail"]}},
            intentMapping: {inbound: {}},
            dataModel: {
                embedded: {dataType: "boolean", resolve: [{method: "value", source: "embedded"}]}
            },
            stateMachine: {defaultState: "Available", rules: {Available: {definition: {id: 0, priority: 0}, actions: {}}}}
        }
    }

    #pizzas = [
        {id: "margherita", name: "Margherita", description: "Vegetarian", price: 12},
        {id: "diavola", name: "Diavola", description: "Spicy salami", price: 16},
        {id: "prosciutto", name: "Prosciutto", description: "Ham", price: 15},
        {id: "hawaii", name: "Hawaii", description: "Vegan pineapple pizza", price: 14}
    ]
    #selectedId = "margherita"
    #currency = "CHF"
    #showFunghi = false
    #architecture = false

    #interactionComponent = this.defineInteractionComponent({
        layer: PizzaMenuIC.declaration.identity.id,
        outerShellStyle: () => ["screen", "laptop", "mobile"].map(breakpoint => ({
            when: {breakpoint},
            style: {display: "block", width: "100%", maxWidth: "1000px", margin: "0", minWidth: "0", boxSizing: "border-box"}
        })),
        UIdefinition: () => ({default: {
            menu: {
                parent: this,
                className: "FabElement",
                parameters: {tag: "div"},
                style: [
                    {when: {breakpoint: "screen"}, style: {display: "grid", gridTemplateColumns: "minmax(0,2fr) minmax(0,3fr)", gap: "16px", width: "100%", maxWidth: "1000px", margin: "0", minWidth: "0", color: "#252923", fontFamily: "var(--kuinu-page-font)", boxSizing: "border-box"}},
                    {when: {breakpoint: "laptop"}, style: {display: "grid", gridTemplateColumns: "minmax(0,2fr) minmax(0,3fr)", gap: "16px", width: "100%", maxWidth: "1000px", margin: "0", minWidth: "0", color: "#252923", fontFamily: "var(--kuinu-page-font)", boxSizing: "border-box"}},
                    {when: {breakpoint: "mobile"}, style: {display: "grid", gridTemplateColumns: "minmax(0,1fr)", gap: "16px", width: "100%", maxWidth: "1000px", margin: "0", minWidth: "0", color: "#252923", fontFamily: "var(--kuinu-page-font)", boxSizing: "border-box"}}
                ]
            },
            controls: {
                parent: "menu",
                className: "FabElement",
                parameters: {tag: "div", innerHTML: () => this.#menuMarkup()},
                events: [{event: "click", function: async event => {
                    const action = event.target.closest("[data-pizza-action]")
                    if (!action) return
                    if (action.dataset.pizzaAction === "currency") {
                        this.#currency = action.dataset.currency
                        await this.#refreshMenu()
                    } else if (action.dataset.pizzaAction === "funghi") {
                        this.#showFunghi = !this.#showFunghi
                        if (this.#showFunghi) this.#pizzas = [...this.#pizzas, {id: "funghi", name: "Funghi", description: "Mushrooms", price: 13}]
                        else {
                            this.#pizzas = this.#pizzas.filter(pizza => pizza.id !== "funghi")
                            if (this.#selectedId === "funghi") this.#selectedId = "margherita"
                        }
                        await this.#refreshMenu()
                    } else if (action.dataset.pizzaAction === "architecture") {
                        this.#architecture = !this.#architecture
                        await this.#refreshMenu()
                    }
                }}],
                style: [{when: {}, style: {gridColumn: "1 / -1", gridRow: "1", minWidth: "0"}}]
            },
            pizzaList: {
                parent: "menu",
                className: "PizzaListIC",
                domain: "kuinu.demo.proofOfConcepts.collections",
                contractFulfillment: {
                    value: {listLayout: "menu"},
                    binding: {
                        currencyDisplay: async () => this.#currency,
                        pizzas: async () => this.#pizzas.map(pizza => ({...pizza})),
                        selectedId: async () => this.#selectedId
                    },
                    callback: {pizzaSelected: async id => await this.#selectPizza(id)}
                },
                style: [
                    {when: {breakpoint: "screen"}, style: {gridColumn: "1", gridRow: "2", minWidth: "0"}},
                    {when: {breakpoint: "laptop"}, style: {gridColumn: "1", gridRow: "2", minWidth: "0"}},
                    {when: {breakpoint: "mobile"}, style: {gridColumn: "1", gridRow: "2", minWidth: "0"}}
                ]
            },
            pizzaDetail: {
                parent: "menu",
                className: "PizzaDetailIC",
                domain: "kuinu.demo.proofOfConcepts.collections",
                contractFulfillment: {
                    value: {},
                    binding: {
                        currencyDisplay: async () => this.#currency,
                        selectedPizza: async () => this.#pizzas.find(pizza => pizza.id === this.#selectedId) ?? null
                    },
                    callback: {}
                },
                style: [
                    {when: {breakpoint: "screen"}, style: {gridColumn: "2", gridRow: "2", minWidth: "0"}},
                    {when: {breakpoint: "laptop"}, style: {gridColumn: "2", gridRow: "2", minWidth: "0"}},
                    {when: {breakpoint: "mobile"}, style: {gridColumn: "1", gridRow: "3", minWidth: "0"}}
                ]
            },
            inspector: {
                parent: "menu",
                className: "FabElement",
                parameters: {tag: "div", innerHTML: () => this.#inspectorMarkup()},
                style: [
                    {when: {breakpoint: "screen"}, style: {gridColumn: "1 / span 2", gridRow: "3", width: "100%"}},
                    {when: {breakpoint: "laptop"}, style: {gridColumn: "1 / span 2", gridRow: "3", width: "100%"}},
                    {when: {breakpoint: "mobile"}, style: {gridColumn: "1", gridRow: "4", width: "100%"}}
                ]
            }
        }}),
        actions: {}
    })

    async #selectPizza(id) {
        if (this.#pizzas.some(pizza => pizza.id === id)) {
            this.#selectedId = id
            await this.#refreshMenu()
        }
    }

    async #refreshMenu() {
        await this.#interactionComponent.refreshInteractionComponent("controls")
        const detail = this.#interactionComponent.getInteractionComponent("pizzaDetail")
        await this.#interactionComponent.sendIntent({recipient: detail, intentType: "refreshDetail", intent: {}, async: true})
        await this.#interactionComponent.refreshInteractionComponent("inspector")
        const list = this.#interactionComponent.getInteractionComponent("pizzaList")
        if (list) await this.#interactionComponent.sendIntent({
            recipient: list, intentType: "refreshItems", intent: {}, async: true
        })
    }

    #menuMarkup() {
        const arch = this.#architecture
        const border = arch ? "border:1px solid #E7F0F8;" : ""
        return "<div style='display:grid;gap:14px;width:100%;box-sizing:border-box'>" +
            "<div style='display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;padding-bottom:12px;border-bottom:1px solid #e2e5de'>" +
            "<div style='display:flex;gap:6px'><button type='button' data-pizza-action='currency' data-currency='CHF' style='border:0;border-radius:6px;padding:8px 12px;background:" + (this.#currency === "CHF" ? "#C7F000" : "#eef0ea") + "'>CHF</button><button type='button' data-pizza-action='currency' data-currency='EUR' style='border:0;border-radius:6px;padding:8px 12px;background:" + (this.#currency === "EUR" ? "#C7F000" : "#eef0ea") + "'>EUR</button></div>" +
            "<button type='button' data-pizza-action='funghi' style='border:1px solid #d2d6cc;border-radius:6px;padding:8px 12px;background:#fff'>" + (this.#showFunghi ? "Remove Funghi" : "Add Funghi") + "</button>" +
            "<button type='button' data-pizza-action='architecture' aria-pressed='" + arch + "' style='border:1px solid #d2d6cc;border-radius:6px;padding:8px 12px;background:" + (arch ? "#E7F0F8" : "#fff") + "'>Show Architecture</button></div>" +
            "<div style='display:grid;grid-template-columns:minmax(0,40%) minmax(0,60%);gap:16px;" + border + "'>" +
            (arch ? "<div style='grid-column:1;padding:8px;border:1px solid #E7F0F8'><strong>PizzaListIC</strong><div style='font-size:12px;color:#777'>collection owner · PizzaItemIC instances</div></div>" : "") +
            (arch ? "<div style='grid-column:2;padding:8px;border:1px solid #E7F0F8'><strong>PizzaDetailIC</strong><div style='font-size:12px;color:#777'>independent composed child</div></div>" : "") +
            "</div><div style='font-size:12px;color:#777'>Numerical prices are unchanged; the selector only changes the displayed currency.</div></div>"
    }

    #inspectorMarkup() {
        if (!this.#architecture) return ""
        const pizza = this.#pizzas.find(item => item.id === this.#selectedId)
        return "<div style='background:#111111;color:#d9ddd4 !important;padding:16px;border-radius:8px;font-family:ui-monospace,Menlo,monospace;font-size:12px;line-height:1.7'>" +
            "<div style='color:#d9ddd4 !important'><span style='color:#C7F000 !important'>PizzaMenuIC</span> parent · selected: " + this.#escape(pizza?.name ?? "") + "</div>" +
            "<div style='color:#d9ddd4 !important'><span style='color:#C7F000 !important'>binding.currencyDisplay</span> = " + this.#escape(this.#currency) + "</div>" +
            "<div style='color:#d9ddd4 !important'><span style='color:#C7F000 !important'>binding.pizzas</span> = [" + this.#pizzas.map(item => item.name).join(", ") + "]</div>" +
            "<div style='color:#d9ddd4 !important'><span style='color:#C7F000 !important'>binding.selectedPizza</span> = " + this.#escape(pizza?.name ?? "") + "</div>" +
            "<div style='color:#d9ddd4 !important'><span style='color:#C7F000 !important'>callback.pizzaSelected</span> latest id = " + this.#escape(this.#selectedId) + "</div></div>"
    }

    #escape(value) {
        return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")
    }
}
