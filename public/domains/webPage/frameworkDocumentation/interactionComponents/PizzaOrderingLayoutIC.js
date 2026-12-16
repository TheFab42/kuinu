import { InteractionComponent } from "kuinu/InteractionComponent.js"

const participantClasses = {
    navigation: "WorkflowNavigationIC",
    storeSelection: "StoreSelectionIC",
    pizzaSelection: "PizzaSelectionIC",
    checkout: "CheckoutIC",
    deliveryTracking: "DeliveryTrackingIC"
}

const orderingStyles = `
.kuinu-ordering-header{display:flex;align-items:center;justify-content:space-between;gap:18px;padding-bottom:18px;border-bottom:1px solid #e8ebe3}
.kuinu-ordering-brand{display:flex;align-items:center;gap:12px;min-width:0}
.kuinu-ordering-brand img{display:block;width:40px;height:40px;flex:none}
.kuinu-ordering-brand-copy{display:grid;gap:2px}
.kuinu-ordering-brand-copy .kuinu-page-subtitle{margin:0;font-size:19px}
.kuinu-ordering-tagline{margin:0;color:#62675f;font-size:13px;line-height:1.45;text-align:right}
.kuinu-ordering-nav{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:12px;padding:4px 0 16px;border-bottom:1px solid #e8ebe3}
.kuinu-ordering-steps{display:flex;align-items:flex-start;list-style:none;margin:0;padding:0}
.kuinu-ordering-step{position:relative;display:grid;justify-items:center;gap:6px;flex:1;min-width:0;text-align:center}
.kuinu-ordering-step:not(:last-child)::after{position:absolute;top:13px;left:calc(50% + 17px);width:calc(100% - 34px);height:1px;background:#dfe3da;content:""}
.kuinu-ordering-step[data-state="complete"]:not(:last-child)::after{background:#a7bc39}
.kuinu-ordering-step-marker{position:relative;z-index:1;display:grid;place-items:center;width:28px;height:28px;border:1px solid #dfe3da;border-radius:50%;background:#fff;color:#62675f;font-size:12px;font-weight:700}
.kuinu-ordering-step[data-state="current"] .kuinu-ordering-step-marker{border-color:#C7F000;background:#C7F000;color:#252923}
.kuinu-ordering-step[data-state="complete"] .kuinu-ordering-step-marker{border-color:#e7edcc;background:#e7edcc;color:#526300}
.kuinu-ordering-step-label{color:#777c74;font-size:12px;line-height:1.2}
.kuinu-ordering-step[data-state="current"] .kuinu-ordering-step-label{color:#252923;font-weight:700}
.kuinu-ordering-actions{display:flex;justify-content:flex-end;gap:8px}
.kuinu-ordering-button{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:40px;padding:9px 15px;border:1px solid transparent;border-radius:9px;font:600 14px/1.2 var(--kuinu-page-font);text-decoration:none;cursor:pointer;transition:background-color .16s ease,border-color .16s ease,box-shadow .16s ease,transform .16s ease}
.kuinu-ordering-button:hover:not(:disabled){transform:translateY(-1px)}
.kuinu-ordering-button:focus-visible,.kuinu-ordering-option:focus-visible,.kuinu-quantity-button:focus-visible{outline:3px solid #718900;outline-offset:3px}
.kuinu-ordering-button--primary{background:#C7F000;color:#20251a}
.kuinu-ordering-button--primary:hover:not(:disabled){background:#b6df00}
.kuinu-ordering-button--secondary{border-color:#d8ddd2;background:#fff;color:#30352d}
.kuinu-ordering-button--secondary:hover:not(:disabled){border-color:#aab797;background:#f8faf4}
.kuinu-ordering-button:disabled{background:#edf0e9;color:#888d85;cursor:not-allowed}
.kuinu-ordering-section-heading{display:grid;gap:5px;margin:0 0 14px}
.kuinu-ordering-section-heading .kuinu-page-subtitle{margin:0}
.kuinu-ordering-section-heading .kuinu-page-flow{margin:0;color:#686e65;font-size:14px}
.kuinu-ordering-collection{display:grid;gap:10px;width:100%;min-width:0}
.kuinu-ordering-option{display:grid;grid-template-columns:42px minmax(0,1fr) auto;align-items:center;gap:11px;width:100%;min-height:72px;padding:13px 14px;border:1px solid #e4e8df;border-radius:12px;background:#fff;color:#252923;text-align:left;font-family:var(--kuinu-page-font);cursor:pointer;transition:border-color .16s ease,background-color .16s ease,box-shadow .16s ease,transform .16s ease}
.kuinu-ordering-option:hover{transform:translateY(-1px);border-color:#b9c68a;box-shadow:0 5px 16px rgba(37,41,35,.06)}
.kuinu-ordering-option[aria-pressed="true"]{border-color:#91AD00;background:#f7faec;box-shadow:inset 0 0 0 1px #91AD00}
.kuinu-ordering-symbol{display:grid;place-items:center;width:40px;height:40px;border-radius:11px;background:#f1f3eb;color:#596b12;font-size:15px;font-weight:700}
.kuinu-ordering-option-copy{display:grid;gap:4px;min-width:0}
.kuinu-ordering-option-copy strong{font-size:14px;line-height:1.3}
.kuinu-ordering-option-copy span{color:#686e65;font-size:12px;line-height:1.4}
.kuinu-ordering-option-price{white-space:nowrap;color:#252923;font-size:13px;font-weight:700}
.kuinu-ordering-option-action{display:block;margin-top:3px;color:#596b12;font-size:11px;font-weight:700}
.kuinu-pizza-layout{align-items:start}
.kuinu-pizza-detail{display:grid;grid-template-columns:minmax(0,1fr) 158px;align-items:center;gap:8px 16px;padding:18px;border-radius:14px;background:#f5f7ef}
.kuinu-pizza-detail-copy{display:grid;gap:7px;min-width:0}
.kuinu-pizza-detail-copy .kuinu-page-subtitle{margin:0}
.kuinu-pizza-detail-copy .kuinu-page-flow{margin:0;color:#62675f;font-size:14px}
.kuinu-pizza-detail-price{font-size:18px;font-weight:750;color:#252923}
.kuinu-pizza-art{display:block;width:100%;max-width:158px;height:auto;grid-column:2;grid-row:1 / span 3;object-fit:contain}
.kuinu-ingredient-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;padding:9px 2px;border-bottom:1px solid #e8ebe3;color:#454a42;font-size:13px}
.kuinu-ingredient-row:last-child{border-bottom:0}
.kuinu-pizza-actions{display:grid;justify-items:start;gap:9px}
.kuinu-pizza-added{margin:0;color:#536400;font-size:13px;font-weight:600}
.kuinu-cart-heading{display:grid;gap:5px;margin:0 0 14px}
.kuinu-cart-heading .kuinu-page-subtitle{margin:0}
.kuinu-cart-meta{margin:0;color:#686e65;font-size:13px;line-height:1.5}
.kuinu-cart-list{display:grid;gap:0}
.kuinu-cart-row{display:grid;grid-template-columns:minmax(0,1fr) auto auto;align-items:center;gap:18px;padding:16px 2px;border-bottom:1px solid #e8ebe3}
.kuinu-cart-item-copy{display:grid;gap:4px;min-width:0}
.kuinu-cart-item-copy strong{font-size:15px;line-height:1.35}
.kuinu-cart-unit-price{color:#686e65;font-size:12px}
.kuinu-quantity-control{display:inline-flex;align-items:center;gap:10px}
.kuinu-quantity-button{display:grid;place-items:center;width:32px;height:32px;border:1px solid #d8ddd2;border-radius:8px;background:#fff;color:#30352d;font:600 17px/1 var(--kuinu-page-font);cursor:pointer;transition:background-color .16s ease,border-color .16s ease}
.kuinu-quantity-button:hover{border-color:#aab797;background:#f8faf4}
.kuinu-quantity-value{min-width:16px;text-align:center;font-size:14px;font-weight:600}
.kuinu-cart-subtotal{min-width:72px;text-align:right;font-size:14px;font-weight:700}
.kuinu-cart-summary{display:flex;align-items:center;justify-content:space-between;gap:16px;padding-top:16px}
.kuinu-cart-total{display:grid;gap:3px}
.kuinu-cart-total span{color:#686e65;font-size:12px}
.kuinu-cart-total strong{font-size:22px;line-height:1.2}
.kuinu-cart-empty{margin:12px 0 0;padding:13px 15px;border-radius:10px;background:#f5f7ef;color:#51574e;font-size:13px;line-height:1.5}
.kuinu-delivery-copy{display:grid;gap:5px}
.kuinu-delivery-copy .kuinu-page-subtitle{margin:0}
.kuinu-delivery-copy .kuinu-page-flow{margin:0;color:#62675f;font-size:14px}
.kuinu-delivery-scene{position:relative;isolation:isolate;min-height:224px;overflow:hidden;border:1px solid #e4e8df;border-radius:16px;background-color:#f7f8f2;background-image:linear-gradient(rgba(145,173,0,.055) 1px,transparent 1px),linear-gradient(90deg,rgba(145,173,0,.055) 1px,transparent 1px);background-size:38px 38px}
.kuinu-delivery-route-surface{position:absolute;top:58%;right:0;left:0;height:34px;border-top:1px solid #d6d9d0;border-bottom:1px solid #d6d9d0;background:#eceee8}
.kuinu-delivery-route-dashes{position:absolute;top:calc(58% + 16px);right:10%;left:10%;border-top:2px dashed #a9bd4c}
.kuinu-delivery-marker{position:absolute;top:14px;z-index:2;display:grid;justify-items:center;gap:5px;color:#53594f;font-size:11px;font-weight:600}
.kuinu-delivery-marker--store{left:7%}
.kuinu-delivery-marker--home{right:7%}
.kuinu-delivery-marker-icon{display:grid;place-items:center;width:34px;height:34px;border:1px solid #e2e6da;border-radius:50%;background:#fff;color:#566712}
.kuinu-delivery-marker-icon svg{display:block;width:19px;height:19px}
.kuinu-delivery-bike{position:absolute;top:calc(58% + 16px);left:9%;z-index:4;width:52px;height:34px;transform:translateY(-50%);color:#293126}
.kuinu-delivery-bike svg{display:block;width:100%;height:100%;overflow:visible}
.kuinu-delivery-scene[data-delivery-status="InTransit"] .kuinu-delivery-bike{animation:kuinu-courier-ride 4s linear forwards}
.kuinu-delivery-kuinus{position:absolute;right:0;bottom:7px;left:0;z-index:3;height:116px;pointer-events:none}
.kuinu-delivery-kuinus img{position:absolute;bottom:0;width:108px;height:auto;opacity:0;object-fit:contain}
.kuinu-delivery-kuinus img:first-child{left:54%}
.kuinu-delivery-kuinus img:last-child{left:70%}
.kuinu-delivery-scene[data-delivery-status="InTransit"] .kuinu-delivery-kuinus img:first-child{animation:kuinu-kuinu-reveal .5s 2.15s cubic-bezier(.2,.8,.2,1) forwards}
.kuinu-delivery-scene[data-delivery-status="InTransit"] .kuinu-delivery-kuinus img:last-child{animation:kuinu-kuinu-reveal .5s 2.45s cubic-bezier(.2,.8,.2,1) forwards}
.kuinu-delivery-scene[data-delivery-status="Intercepted"] .kuinu-delivery-kuinus img{opacity:1}
.kuinu-delivery-scene[data-delivery-status="Intercepted"] .kuinu-delivery-bike{left:45%}
.kuinu-delivery-caption{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0;color:#62675f;font-size:12px;line-height:1.45}
.kuinu-delivery-order-id{white-space:nowrap;color:#777c74;font-size:11px}
.kuinu-delivery-apology{display:flex;align-items:flex-start;gap:10px;margin:2px 0 0;padding:13px 15px;border:2px solid #bd3f35;border-radius:10px;background:#fff3f1;color:#762a24;font-size:14px;font-weight:700;line-height:1.55}
.kuinu-delivery-apology svg{display:block;flex:none;width:20px;height:20px;margin-top:1px}
/* Normalize generated Collection shells locally so their inline sizing cannot constrain the app grid. */
[id="[PizzaOrderingLayoutIC]"] [id="[storeRows]"] [id="[collection]"]{display:block!important}
.kuinu-delivery-actions{display:flex;justify-content:flex-start}
[id="[PizzaOrderingLayoutIC]"] [id="[storeRows]"] [id="[innerShell]"]{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:12px;height:auto!important}
[id="[PizzaOrderingLayoutIC]"] [id="[pizzaRows]"] [id="[innerShell]"]{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:8px;height:auto!important}
[id="[PizzaOrderingLayoutIC]"] [id="[ingredientRows]"] [id="[innerShell]"],[id="[PizzaOrderingLayoutIC]"] [id="[cartRows]"] [id="[innerShell]"]{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:0;height:auto!important}
[id="[PizzaOrderingLayoutIC]"] [id="[storeRows]"] [id="[innerShell]"]>[id^="["],[id="[PizzaOrderingLayoutIC]"] [id="[pizzaRows]"] [id="[innerShell]"]>[id^="["],[id="[PizzaOrderingLayoutIC]"] [id="[ingredientRows]"] [id="[innerShell]"]>[id^="["],[id="[PizzaOrderingLayoutIC]"] [id="[cartRows]"] [id="[innerShell]"]>[id^="["]{height:auto!important}
@keyframes kuinu-courier-ride{0%{left:9%}76%{left:45%}100%{left:45%}}
@keyframes kuinu-kuinu-reveal{from{opacity:0;transform:translateY(12px) scale(.94)}to{opacity:1;transform:translateY(0) scale(1)}}
@media(max-width:700px){
 [id="[PizzaOrderingLayoutIC]"] [id="[storeRows]"] [id="[innerShell]"]{grid-template-columns:minmax(0,1fr)!important;gap:8px}
 .kuinu-ordering-header{align-items:flex-start}
 .kuinu-ordering-tagline{max-width:112px;font-size:11px}
 .kuinu-ordering-nav{grid-template-columns:minmax(0,1fr);gap:12px}
 .kuinu-ordering-actions{justify-content:flex-start}
 .kuinu-ordering-step-marker{width:25px;height:25px;font-size:11px}
 .kuinu-ordering-step:not(:last-child)::after{top:12px;left:calc(50% + 15px);width:calc(100% - 30px)}
 .kuinu-ordering-step-label{font-size:11px}
 .kuinu-ordering-option{grid-template-columns:38px minmax(0,1fr) auto;gap:9px;padding:11px 12px}
 .kuinu-ordering-symbol{width:36px;height:36px}
 .kuinu-pizza-detail{grid-template-columns:minmax(0,1fr) 112px;gap:8px 12px;padding:14px}
 .kuinu-pizza-art{max-width:112px}
 .kuinu-cart-row{grid-template-columns:minmax(0,1fr) auto auto;gap:9px;padding:14px 0}
 .kuinu-cart-subtotal{min-width:56px;font-size:13px}
 .kuinu-quantity-control{gap:6px}
 .kuinu-quantity-button{width:30px;height:30px}
 .kuinu-delivery-scene{min-height:210px}
 .kuinu-delivery-kuinus{height:100px}
 .kuinu-delivery-kuinus img{width:64px}
 .kuinu-delivery-kuinus img:first-child{left:50%}
 .kuinu-delivery-kuinus img:last-child{left:74%}
 .kuinu-delivery-scene[data-delivery-status="Intercepted"] .kuinu-delivery-bike{left:29%}
 @keyframes kuinu-courier-ride{0%{left:9%}76%{left:29%}100%{left:29%}}
}
@media(max-width:380px){
 .kuinu-ordering-header{gap:8px}
 .kuinu-ordering-tagline{max-width:85px}
 .kuinu-ordering-step-label{font-size:10px}
 .kuinu-ordering-button{min-height:38px;padding:8px 11px;font-size:13px}
 .kuinu-ordering-option{grid-template-columns:34px minmax(0,1fr) auto;gap:7px;padding:10px}
 .kuinu-ordering-option-price{font-size:12px}
 .kuinu-cart-row{grid-template-columns:minmax(0,1fr) auto;gap:7px}
 .kuinu-cart-item-copy{grid-column:1}
 .kuinu-cart-subtotal{grid-column:2;grid-row:1 / span 2}
 .kuinu-quantity-control{grid-column:1;grid-row:2}
}
@media(prefers-reduced-motion:reduce){
 .kuinu-ordering-button,.kuinu-ordering-option,.kuinu-quantity-button{transition:none}
 .kuinu-delivery-scene[data-delivery-status="InTransit"] .kuinu-delivery-bike{left:45%;animation:none}
 .kuinu-delivery-scene[data-delivery-status="InTransit"] .kuinu-delivery-kuinus img{opacity:1;animation:none}
}
`

export class PizzaOrderingLayoutIC extends InteractionComponent {
    static declaration = {
        identity: {id: "PizzaOrderingLayoutIC", name: "Pizza Ordering Layout", type: "InteractionComponent"},
        semantics: {
            purpose: "Structurally compose pizza-ordering interaction components",
            description: "Provides transparent layout and explicit participant exposure while PizzaOrderingOrchestrator retains business state and lifecycle responsibility."
        },
        layer: {
            ownership: {children: [
                "kuinu.webPage.frameworkDocumentation.WorkflowNavigationIC",
                "kuinu.webPage.frameworkDocumentation.StoreSelectionIC",
                "kuinu.webPage.frameworkDocumentation.PizzaSelectionIC",
                "kuinu.webPage.frameworkDocumentation.CheckoutIC",
                "kuinu.webPage.frameworkDocumentation.DeliveryTrackingIC"
            ]},
            dataContract: {
                input: {
                    value: {currencyDisplay: {dataType: "string"}},
                    binding: {
                        stage: {dataType: "string"},
                        stores: {dataType: "array"},
                        selectedStoreId: {dataType: "string"},
                        selectedStore: {dataType: "object", optional: true, nullable: true, defaultValue: null},
                        pizzas: {dataType: "array"},
                        selectedPizzaId: {dataType: "string"},
                        selectedPizza: {dataType: "object", optional: true, nullable: true, defaultValue: null},
                        cart: {dataType: "array"},
                        total: {dataType: "number"},
                        deliveryStatus: {dataType: "string"},
                        deliveryEpoch: {dataType: "number"},
                        orderSnapshot: {dataType: "object", optional: true, nullable: true, defaultValue: null}
                    },
                    callback: {}
                },
                output: {
                    value: {},
                    binding: {participants: {dataType: "object"}},
                    callback: {}
                }
            },
            intentContract: {
                inbound: {
                    navigateToStore: {},
                    navigateToPizza: {},
                    navigateToCheckout: {},
                    storeChosen: {parameters: {storeId: {dataType: "string"}}},
                    pizzaSelected: {parameters: {pizzaId: {dataType: "string"}}},
                    pizzaAdded: {parameters: {pizzaId: {dataType: "string"}}},
                    quantityChanged: {parameters: {pizzaId: {dataType: "string"}, quantity: {dataType: "number"}}},
                    orderCompleted: {},
                    orderAgain: {}
                },
                outbound: {
                    navigateToStore: {},
                    navigateToPizza: {},
                    navigateToCheckout: {},
                    storeChosen: {parameters: {storeId: {dataType: "string"}}},
                    pizzaSelected: {parameters: {pizzaId: {dataType: "string"}}},
                    pizzaAdded: {parameters: {pizzaId: {dataType: "string"}}},
                    quantityChanged: {parameters: {pizzaId: {dataType: "string"}, quantity: {dataType: "number"}}},
                    orderCompleted: {},
                    orderAgain: {}
                }
            },
            subscriptions: {
                navigationEvents: {
                    target: {entity: "WorkflowNavigationIC"},
                    scope: "owned",
                    direction: "inbound",
                    intents: ["navigateToStore", "navigateToPizza", "navigateToCheckout"]
                },
                storeEvents: {
                    target: {entity: "StoreSelectionIC"},
                    scope: "owned",
                    direction: "inbound",
                    intents: ["storeChosen"]
                },
                pizzaEvents: {
                    target: {entity: "PizzaSelectionIC"},
                    scope: "owned",
                    direction: "inbound",
                    intents: ["pizzaSelected", "pizzaAdded"]
                },
                checkoutEvents: {
                    target: {entity: "CheckoutIC"},
                    scope: "owned",
                    direction: "inbound",
                    intents: ["quantityChanged", "orderCompleted"]
                },
                deliveryEvents: {
                    target: {entity: "DeliveryTrackingIC"},
                    scope: "owned",
                    direction: "inbound",
                    intents: ["orderAgain"]
                }
            },
            intentMapping: {
                inbound: {
                    navigateToStore: [{action: "forwardNavigateToStore"}],
                    navigateToPizza: [{action: "forwardNavigateToPizza"}],
                    navigateToCheckout: [{action: "forwardNavigateToCheckout"}],
                    storeChosen: [{action: "forwardStoreChosen"}],
                    pizzaSelected: [{action: "forwardPizzaSelected"}],
                    pizzaAdded: [{action: "forwardPizzaAdded"}],
                    quantityChanged: [{action: "forwardQuantityChanged"}],
                    orderCompleted: [{action: "forwardOrderCompleted"}],
                    orderAgain: [{action: "forwardOrderAgain"}]
                }
            },
            dataModel: {
                currencyDisplay: {dataType: "string", resolve: [{method: "value", source: "currencyDisplay"}]},
                stage: {dataType: "string", resolve: [{method: "binding", source: "stage"}]},
                stores: {dataType: "array", resolve: [{method: "binding", source: "stores"}]},
                selectedStoreId: {dataType: "string", resolve: [{method: "binding", source: "selectedStoreId"}]},
                selectedStore: {dataType: "object", optional: true, nullable: true, resolve: [{method: "binding", source: "selectedStore"}]},
                pizzas: {dataType: "array", resolve: [{method: "binding", source: "pizzas"}]},
                selectedPizzaId: {dataType: "string", resolve: [{method: "binding", source: "selectedPizzaId"}]},
                selectedPizza: {dataType: "object", optional: true, nullable: true, resolve: [{method: "binding", source: "selectedPizza"}]},
                cart: {dataType: "array", resolve: [{method: "binding", source: "cart"}]},
                total: {dataType: "number", resolve: [{method: "binding", source: "total"}]},
                deliveryStatus: {dataType: "string", resolve: [{method: "binding", source: "deliveryStatus"}]},
                deliveryEpoch: {dataType: "number", resolve: [{method: "binding", source: "deliveryEpoch"}]},
                orderSnapshot: {dataType: "object", optional: true, nullable: true, resolve: [{method: "binding", source: "orderSnapshot"}]}
            },
            stateMachine: {
                defaultState: "Available",
                rules: {
                    Available: {
                        definition: {id: 0, priority: 0},
                        actions: {
                            forwardNavigateToStore: {action: "forwardNavigateToStore"},
                            forwardNavigateToPizza: {action: "forwardNavigateToPizza"},
                            forwardNavigateToCheckout: {action: "forwardNavigateToCheckout"},
                            forwardStoreChosen: {action: "forwardStoreChosen"},
                            forwardPizzaSelected: {action: "forwardPizzaSelected"},
                            forwardPizzaAdded: {action: "forwardPizzaAdded"},
                            forwardQuantityChanged: {action: "forwardQuantityChanged"},
                            forwardOrderCompleted: {action: "forwardOrderCompleted"},
                            forwardOrderAgain: {action: "forwardOrderAgain"}
                        }
                    }
                }
            }
        }
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: PizzaOrderingLayoutIC.declaration.identity.id,
        outputFulfillment: () => this.#outputFulfillment,
        UIdefinition: () => ({default: {
            shell: {
                parent: this,
                className: "FabElement",
                parameters: {tag: "section"},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint},
                    style: {
                        display: "grid",
                        gridTemplateColumns: "minmax(0,1fr)",
                        gap: breakpoint === "mobile" ? "12px" : "16px",
                        width: "100%",
                        maxWidth: "920px",
                        minWidth: "0",
                        margin: "24px auto 32px",
                        padding: breakpoint === "mobile" ? "18px 15px" : "26px 30px",
                        border: "1px solid #e6e9e1",
                        borderRadius: breakpoint === "mobile" ? "15px" : "19px",
                        background: "#ffffff",
                        boxShadow: "0 16px 48px rgba(37,41,35,.07)",
                        boxSizing: "border-box"
                    }
                }))
            },
            brand: {
                parent: "shell",
                className: "FabElement",
                parameters: {tag: "header", innerHTML: () => `
                    <style>${orderingStyles}</style>
                    <div class="kuinu-ordering-header">
                        <div class="kuinu-ordering-brand">
                            <img src="${new URL("../../../../kuinuCore/resources/kuinuCompactRound.png", import.meta.url).href}" alt="">
                            <div class="kuinu-ordering-brand-copy">
                                <h2 class="kuinu-page-subtitle">kuinu.pizza</h2>
                                <p class="kuinu-page-flow" style="margin:0;color:#62675f;font-size:13px">A little neighborhood pizzeria</p>
                            </div>
                        </div>
                        <p class="kuinu-ordering-tagline">Fictional pies.<br>Real enthusiasm.</p>
                    </div>
                `},
                style: [{when: {}, style: {width: "100%", minWidth: "0"}}]
            },
            navigation: {
                parent: "shell",
                className: "WorkflowNavigationIC",
                contractFulfillment: {binding: {
                    stage: async () => await this.#interactionComponent.data("stage"),
                    hasStore: async () => Boolean(await this.#interactionComponent.data("selectedStoreId")),
                    hasCart: async () => (await this.#interactionComponent.data("cart")).length > 0
                }},
                style: [{when: {}, style: {width: "100%", minWidth: "0"}}]
            },
            storeSelection: {
                parent: "shell",
                className: "StoreSelectionIC",
                contractFulfillment: {binding: {
                    stage: async () => await this.#interactionComponent.data("stage"),
                    stores: async () => await this.#interactionComponent.data("stores"),
                    selectedStoreId: async () => await this.#interactionComponent.data("selectedStoreId")
                }},
                style: [{when: {}, style: {width: "100%", minWidth: "0"}}]
            },
            pizzaSelection: {
                parent: "shell",
                className: "PizzaSelectionIC",
                contractFulfillment: {
                    value: {currencyDisplay: "$"},
                    binding: {
                        stage: async () => await this.#interactionComponent.data("stage"),
                        pizzas: async () => await this.#interactionComponent.data("pizzas"),
                        selectedPizzaId: async () => await this.#interactionComponent.data("selectedPizzaId"),
                        selectedPizza: async () => await this.#interactionComponent.data("selectedPizza"),
                        selectedStore: async () => await this.#interactionComponent.data("selectedStore")
                    }
                },
                style: [{when: {}, style: {width: "100%", minWidth: "0"}}]
            },
            checkout: {
                parent: "shell",
                className: "CheckoutIC",
                contractFulfillment: {
                    value: {currencyDisplay: "$"},
                    binding: {
                        stage: async () => await this.#interactionComponent.data("stage"),
                        cart: async () => await this.#interactionComponent.data("cart"),
                        total: async () => await this.#interactionComponent.data("total"),
                        selectedStore: async () => await this.#interactionComponent.data("selectedStore")
                    }
                },
                style: [{when: {}, style: {width: "100%", minWidth: "0"}}]
            },
            deliveryTracking: {
                parent: "shell",
                className: "DeliveryTrackingIC",
                contractFulfillment: {binding: {
                    stage: async () => await this.#interactionComponent.data("stage"),
                    deliveryStatus: async () => await this.#interactionComponent.data("deliveryStatus"),
                    deliveryEpoch: async () => await this.#interactionComponent.data("deliveryEpoch"),
                    orderSnapshot: async () => await this.#interactionComponent.data("orderSnapshot")
                }},
                style: [{when: {}, style: {width: "100%", minWidth: "0"}}]
            }
        }}),
        actions: {
            forwardNavigateToStore: async () => await this.#forward("navigateToStore", {}),
            forwardNavigateToPizza: async () => await this.#forward("navigateToPizza", {}),
            forwardNavigateToCheckout: async () => await this.#forward("navigateToCheckout", {}),
            forwardStoreChosen: async ({storeId}) => await this.#forward("storeChosen", {storeId}),
            forwardPizzaSelected: async ({pizzaId}) => await this.#forward("pizzaSelected", {pizzaId}),
            forwardPizzaAdded: async ({pizzaId}) => await this.#forward("pizzaAdded", {pizzaId}),
            forwardQuantityChanged: async ({pizzaId, quantity}) => await this.#forward("quantityChanged", {pizzaId, quantity}),
            forwardOrderCompleted: async () => await this.#forward("orderCompleted", {}),
            forwardOrderAgain: async () => await this.#forward("orderAgain", {})
        }
    })

    #outputFulfillment = {
        value: {},
        binding: {
            participants: async () => Object.fromEntries(
                Object.keys(participantClasses).map(name => [name, this.#interactionComponent.getInteractionComponent(
                    name === "deliveryTracking" ? "deliveryTracking" : name
                )])
            )
        },
        callback: {}
    }

    async #forward(type, intent) {
        const response = await this.#interactionComponent.intent2Owner({type, intent, async: true})
        if (response?.outcome !== "executed") throw new Error(`PizzaOrderingLayoutIC | ${type} was not executed`)
        return response
    }
}
