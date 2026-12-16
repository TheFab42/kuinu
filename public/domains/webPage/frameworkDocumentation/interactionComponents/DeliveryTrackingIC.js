import { InteractionComponent } from "kuinu/InteractionComponent.js"

const resourceURL = new URL("../../../../kuinuCore/resources/", import.meta.url)
const blackKuinuImage = new URL("kuinuBlackMunching.gif", resourceURL).href
const whiteKuinuImage = new URL("kuinuWhiteMunching.gif", resourceURL).href

export class DeliveryTrackingIC extends InteractionComponent {
    static declaration = {
        identity: {id: "DeliveryTrackingIC", name: "Delivery Tracking", type: "InteractionComponent"},
        semantics: {
            purpose: "Present the fictional delivery route and interception outcome",
            description: "Shows a four-second animated bicycle route and the approved apology after interception."
        },
        layer: {
            dataContract: {
                input: {
                    value: {},
                    binding: {
                        stage: {dataType: "string"},
                        deliveryStatus: {dataType: "string"},
                        deliveryEpoch: {dataType: "number"},
                        orderSnapshot: {dataType: "object", optional: true, nullable: true, defaultValue: null}
                    },
                    callback: {}
                },
                output: {value: {}, binding: {}, callback: {}}
            },
            intentContract: {inbound: {refreshStage: {}}, outbound: {orderAgain: {}}},
            intentMapping: {inbound: {refreshStage: [{action: "refreshStage"}]}},
            dataModel: {
                stage: {dataType: "string", resolve: [{method: "binding", source: "stage"}]},
                deliveryStatus: {dataType: "string", resolve: [{method: "binding", source: "deliveryStatus"}]},
                deliveryEpoch: {dataType: "number", resolve: [{method: "binding", source: "deliveryEpoch"}]},
                orderSnapshot: {dataType: "object", optional: true, nullable: true, resolve: [{method: "binding", source: "orderSnapshot"}]}
            },
            stateMachine: {
                defaultState: "Available",
                rules: {Available: {definition: {id: 0, priority: 0}, actions: {refreshStage: {action: "refreshStage"}}}}
            }
        }
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: DeliveryTrackingIC.declaration.identity.id,
        UIdefinition: () => ({default: {
            panel: {
                parent: this,
                className: "FabElement",
                parameters: {tag: "section", innerHTML: async () => this.#markup()},
                events: [
                    {event: "click", function: async event => {
                        if (event.target.closest("[data-order-again]")) await this.#orderAgain()
                    }}
                ],
                style: [{when: {}, style: {display: "grid", gap: "16px", width: "100%", minWidth: "0", padding: "18px 0 8px", background: "transparent"}}]
            }
        }}),
        actions: {refreshStage: async () => await this.#interactionComponent.refreshInteractionComponent("panel")}
    })

    async #markup() {
        if (await this.#interactionComponent.data("stage") !== "Delivery") return ""
        const status = await this.#interactionComponent.data("deliveryStatus")
        const order = await this.#interactionComponent.data("orderSnapshot")
        if (status === "Intercepted") {
            return `<div class="kuinu-delivery-copy">
                <h2 class="kuinu-page-subtitle">A surprise interruption</h2>
                <p class="kuinu-page-flow">Two Kuinus intercepted the courier and happily finished the pizza.</p>
            </div>
            <p role="status" class="kuinu-delivery-apology">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 2 21h20L12 3Z"/><path d="M12 9v5m0 3h.01"/></svg>
                <span>We apologize for the inconvenience. The pizza will not arrive at its intended destination. Please order again.</span>
            </p>
            ${await this.#sceneMarkup("Intercepted", order)}
            <div class="kuinu-delivery-actions"><button class="kuinu-ordering-button kuinu-ordering-button--primary" type="button" data-order-again>Order again</button></div>`
        }
        if (status === "Paused") {
            return `<div class="kuinu-delivery-copy">
                <h2 class="kuinu-page-subtitle">Delivery paused</h2>
                <p class="kuinu-page-flow">The delivery timer was cancelled while this experience was hidden. Return to Implement &amp; Verify to restart it.</p>
            </div>`
        }
        const orderName = order?.store?.name ?? "the selected store"
        return `<div class="kuinu-delivery-copy">
                <h2 class="kuinu-page-subtitle">Your pizza is on its way</h2>
                <p class="kuinu-page-flow">A bicycle courier is making the local trip from ${this.#escape(orderName)}.</p>
            </div>
            ${await this.#sceneMarkup("InTransit", order)}
            <p class="kuinu-delivery-caption"><span>A fictional, local route</span><span class="kuinu-delivery-order-id">Order ${this.#escape(order?.id ?? "pending")}</span></p>`
    }

    async #sceneMarkup(status, order) {
        const orderName = this.#escape(order?.store?.name ?? "the selected store")
        const epoch = await this.#interactionComponent.data("deliveryEpoch")
        const sceneDescription = status === "Intercepted"
            ? "The bicycle courier has been stopped on the route; two Kuinus are eating the pizza."
            : `A bicycle courier is travelling from ${orderName} towards the delivery destination.`
        return `<div class="kuinu-delivery-scene" data-delivery-status="${status}" data-delivery-epoch="${epoch}" role="group" aria-label="${sceneDescription}">
            <div class="kuinu-delivery-route-surface" aria-hidden="true"></div>
            <div class="kuinu-delivery-route-dashes" aria-hidden="true"></div>
            <div class="kuinu-delivery-marker kuinu-delivery-marker--store" aria-hidden="true">
                <span class="kuinu-delivery-marker-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10h18l-2-6H5l-2 6Z"/><path d="M5 10v10h14V10M9 20v-6h6v6M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/></svg></span>
                <span>Store</span>
            </div>
            <div class="kuinu-delivery-marker kuinu-delivery-marker--home" aria-hidden="true">
                <span class="kuinu-delivery-marker-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-6h6v6"/></svg></span>
                <span>Destination</span>
            </div>
            <div class="kuinu-delivery-bike" aria-hidden="true">
                <svg viewBox="0 0 62 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="13" cy="35" r="9"/><circle cx="49" cy="35" r="9"/>
                    <path d="m13 35 12-18 11 18H13m11-18h9l5 8m-14-8h-6m17 18 9-18 5 18"/>
                    <circle cx="34" cy="8" r="4" fill="currentColor" stroke="none"/>
                    <path d="m32 13-7 7 8 4 5-7m-13 3-5-3"/>
                </svg>
            </div>
            <div class="kuinu-delivery-kuinus" aria-hidden="true">
                <img src="${blackKuinuImage}" alt="Black Kuinu happily munching pizza">
                <img src="${whiteKuinuImage}" alt="White Kuinu happily munching pizza">
            </div>
        </div>`
    }

    async #orderAgain() {
        if (await this.#interactionComponent.data("deliveryStatus") !== "Intercepted") {
            throw new Error("DeliveryTrackingIC | order-again is available only after interception")
        }
        const response = await this.#interactionComponent.intent2Owner({type: "orderAgain", intent: {}, async: true})
        if (response?.outcome !== "executed") throw new Error("DeliveryTrackingIC | order-again was not executed")
    }

    #escape(value) {
        return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")
    }
}
