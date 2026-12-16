import { InteractionComponent } from "kuinu/InteractionComponent.js"

const resourceURL = new URL("../../../../kuinuCore/resources/", import.meta.url)
const kuinuImage = new URL("kuinuBlackMunching.gif", resourceURL).href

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
                style: [{when: {}, style: {display: "grid", gap: "16px", width: "100%", minWidth: "0", padding: "18px", border: "1px solid #dfe3da", borderRadius: "10px", background: "#ffffff"}}]
            }
        }}),
        actions: {refreshStage: async () => await this.#interactionComponent.refreshInteractionComponent("panel")}
    })

    async #markup() {
        if (await this.#interactionComponent.data("stage") !== "Delivery") return ""
        const status = await this.#interactionComponent.data("deliveryStatus")
        const order = await this.#interactionComponent.data("orderSnapshot")
        if (status === "Intercepted") {
            return `<h2 class="kuinu-page-subtitle" style="margin:0">Delivery intercepted</h2>
                <p class="kuinu-page-flow" style="margin:0">Your bicycle delivery has stopped.</p>
                <div style="display:flex;flex-wrap:wrap;align-items:center;gap:18px"><img src="${kuinuImage}" alt="Kuinu eating pizza" style="width:100px;height:auto"><img src="${kuinuImage}" alt="A second Kuinu eating pizza" style="width:100px;height:auto"></div>
                <p role="status" class="kuinu-page-flow" style="margin:0;padding:14px;border-left:4px solid #91AD00;background:#F4EFE4">We apologize for the inconvenience. The pizza will not arrive at its intended destination. Please order again.</p>
                <button type="button" data-order-again style="justify-self:start;border:0;border-radius:6px;padding:11px 16px;background:#718900;color:#fff;font-weight:700;cursor:pointer">Order again</button>`
        }
        if (status === "Paused") {
            return `<h2 class="kuinu-page-subtitle" style="margin:0">Delivery paused</h2><p class="kuinu-page-flow" style="margin:0">The fictional delivery timer was cancelled while this experience was hidden. Return to Implement &amp; Verify to restart it.</p>`
        }
        const orderName = this.#escape(order?.store?.name ?? "the selected store")
        const epoch = await this.#interactionComponent.data("deliveryEpoch")
        return `<h2 class="kuinu-page-subtitle" style="margin:0">Your pizza is on its way</h2>
            <p class="kuinu-page-flow" style="margin:0">A local bicycle courier is travelling from ${orderName}. This is a fictional route; no map or delivery service is used.</p>
            <div style="position:relative;overflow:hidden;height:155px;border:1px solid #dfe3da;border-radius:10px;background:linear-gradient(180deg,#edf2e8 0 58%,#e1e8dc 58% 100%)">
                <span aria-hidden="true" style="position:absolute;left:8%;top:70px;font-size:28px">🏠</span><span aria-hidden="true" style="position:absolute;right:8%;top:70px;font-size:28px">📍</span>
                <span key="${epoch}" aria-label="Bicycle delivery in progress" style="position:absolute;left:8%;top:65px;font-size:34px;animation:pizza-bike-${epoch} 4s linear forwards">🚲</span>
                <style>@keyframes pizza-bike-${epoch}{from{left:8%}to{left:82%}}</style>
            </div><p class="kuinu-page-flow" style="margin:0">Order reference: ${this.#escape(order?.id ?? "pending")}</p>`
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
