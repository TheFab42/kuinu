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
        const border = selected ? "#718900" : "#dfe3da"
        const background = selected ? "#f5f8e9" : "#ffffff"
        const name = this.#escape(item.name)
        const description = this.#escape(item.description ?? "")
        const price = Number.isFinite(item.price)
            ? `<span style="font-weight:700;white-space:nowrap">${this.#escape(await this.#interactionComponent.data("currencyDisplay"))} ${item.price.toFixed(2)}</span>`
            : ""

        if (mode === "ingredient") {
            return `<div style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;padding:8px 0;border-bottom:1px solid #e6e9e2;color:#41463e"><span>${name}</span><span>${this.#escape(item.quantity ?? "")}</span></div>`
        }

        if (mode === "cart") {
            const quantity = Number.isSafeInteger(item.quantity) ? item.quantity : 0
            return `<div style="display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:12px;padding:12px;border:1px solid ${border};border-radius:8px;background:${background};color:#252923">
                <span><strong style="display:block">${name}</strong><span style="font-size:13px;color:#62675f">${price}</span></span>
                <span style="display:flex;align-items:center;gap:8px"><button type="button" data-quantity="-1" aria-label="Decrease ${name} quantity" style="border:1px solid #cbd1c4;border-radius:4px;padding:5px 10px;background:#fff;cursor:pointer">−</button><span aria-live="polite">${quantity}</span><button type="button" data-quantity="1" aria-label="Increase ${name} quantity" style="border:1px solid #cbd1c4;border-radius:4px;padding:5px 10px;background:#fff;cursor:pointer">+</button></span>
            </div>`
        }

        const detail = mode === "store"
            ? `<span style="display:block;font-size:13px;color:#62675f">${description}</span>`
            : `<span style="display:block;font-size:13px;color:#62675f">${description}</span>`
        return `<button type="button" data-select-row style="display:grid;grid-template-columns:34px minmax(0,1fr) auto;align-items:center;gap:10px;width:100%;padding:12px;border:1px solid ${border};border-radius:8px;background:${background};color:#252923;text-align:left;font-family:var(--kuinu-page-font);cursor:pointer">
            <span aria-hidden="true" style="display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:#F4EFE4;font-size:20px">${mode === "store" ? "🏠" : "🍕"}</span>
            <span><strong style="display:block">${name}</strong>${detail}</span>${price}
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
