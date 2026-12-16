import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class PizzaOrderingItemIC extends InteractionComponent {
    static declaration = {
        identity: {id: "PizzaOrderingItemIC", name: "Pizza Ordering Item", type: "InteractionComponent"},
        semantics: {
            purpose: "Render one scoped pizza-ordering collection item",
            description: "Presents a store, pizza, ingredient or cart item using Collection-scoped fulfillment."
        },
        layer: {
            dataContract: {
                input: {
                    value: {
                        mode: {dataType: "string"},
                        currencyDisplay: {dataType: "string"}
                    },
                    binding: {
                        item: {dataType: "object"},
                        selectedId: {dataType: "string"}
                    },
                    callback: {rowAction: {dataType: "function"}}
                },
                output: {value: {}, binding: {}, callback: {}}
            },
            intentContract: {inbound: {refreshItem: {}}, outbound: {}},
            intentMapping: {inbound: {refreshItem: [{action: "refreshItem"}]}},
            dataModel: {
                mode: {dataType: "string", resolve: [{method: "value", source: "mode"}]},
                currencyDisplay: {dataType: "string", resolve: [{method: "value", source: "currencyDisplay"}]},
                item: {dataType: "object", resolve: [{method: "binding", source: "item"}]},
                selectedId: {dataType: "string", resolve: [{method: "binding", source: "selectedId"}]},
                rowAction: {dataType: "function", resolve: [{method: "callback", source: "rowAction"}]}
            },
            stateMachine: {
                defaultState: "Available",
                rules: {Available: {definition: {id: 0, priority: 0}, actions: {refreshItem: {action: "refreshItem"}}}}
            }
        }
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: PizzaOrderingItemIC.declaration.identity.id,
        outerShellStyle: () => ["screen", "laptop", "mobile"].map(breakpoint => ({
            when: {breakpoint},
            style: {display: "block", width: "100%", minWidth: "0"}
        })),
        UIdefinition: () => ({default: {
            row: {
                parent: this,
                className: "FabElement",
                parameters: {
                    tag: "div",
                    innerHTML: async () => this.#markup()
                },
                events: [{event: "click", function: async event => await this.#handleClick(event)}],
                style: [{when: {}, style: {width: "100%", minWidth: "0"}}]
            }
        }}),
        actions: {
            refreshItem: async () => await this.#interactionComponent.refreshInteractionComponent("row")
        }
    })

    async #markup() {
        const mode = await this.#interactionComponent.data("mode")
        const item = await this.#interactionComponent.data("item")
        const selectedId = await this.#interactionComponent.data("selectedId")
        const selected = String(item.id) === String(selectedId)
        const name = this.#escape(item.name)
        const description = this.#escape(item.description ?? "")
        const price = Number.isFinite(item.price)
            ? `<span style="font-weight:700;white-space:nowrap">${this.#escape(await this.#interactionComponent.data("currencyDisplay"))} ${item.price.toFixed(2)}</span>`
            : ""

        if (mode === "ingredient") {
            return `<div class="kuinu-ingredient-row"><span>${name}</span><span>${this.#escape(item.quantity ?? "")}</span></div>`
        }

        if (mode === "cart") {
            const quantity = Number.isSafeInteger(item.quantity) ? item.quantity : 0
            const subtotal = `${this.#escape(await this.#interactionComponent.data("currencyDisplay"))} ${(item.price * quantity).toFixed(2)}`
            return `<div class="kuinu-cart-row">
                <span class="kuinu-cart-item-copy"><strong>${name}</strong><span class="kuinu-cart-unit-price">${price} each</span></span>
                <span class="kuinu-quantity-control">
                    <button class="kuinu-quantity-button" type="button" data-quantity="-1" aria-label="Decrease ${name} quantity">−</button>
                    <span class="kuinu-quantity-value" aria-live="polite">${quantity}</span>
                    <button class="kuinu-quantity-button" type="button" data-quantity="1" aria-label="Increase ${name} quantity">+</button>
                </span>
                <strong class="kuinu-cart-subtotal">${subtotal}</strong>
            </div>`
        }

        const detail = `<span>${description}</span>`
        const action = mode === "store" ? "Choose store" : selected ? "Selected" : "View details"
        const symbol = this.#escape(String(item.name).trim().charAt(0).toUpperCase())
        return `<button class="kuinu-ordering-option" type="button" data-select-row aria-pressed="${selected}">
            <span class="kuinu-ordering-symbol" aria-hidden="true">${symbol}</span>
            <span class="kuinu-ordering-option-copy"><strong>${name}</strong>${detail}<span class="kuinu-ordering-option-action">${action}</span></span>${price}
        </button>`
    }

    async #handleClick(event) {
        const quantityButton = event.target.closest("[data-quantity]")
        if (quantityButton) {
            const delta = Number(quantityButton.dataset.quantity)
            if (delta !== 1 && delta !== -1) throw new Error("PizzaOrderingItemIC | invalid quantity action")
            return await this.#callRowAction(delta > 0 ? "increase" : "decrease")
        }
        if (event.target.closest("[data-select-row]")) {
            return await this.#callRowAction("select")
        }
    }

    async #callRowAction(action) {
        const resolveCallback = await this.#interactionComponent.data("rowAction")
        const callback = await resolveCallback()
        if (typeof callback !== "function") throw new TypeError("PizzaOrderingItemIC | rowAction callback is required")
        return await callback(action)
    }

    #escape(value) {
        return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")
    }
}
