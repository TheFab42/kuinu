import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class StoreSelectionIC extends InteractionComponent {
    static declaration = {
        identity: {id: "StoreSelectionIC", name: "Store Selection", type: "InteractionComponent"},
        semantics: {
            purpose: "Present fictional pizza stores",
            description: "Displays store choices through a scoped Collection and reports the selected store."
        },
        layer: {
            dataContract: {
                input: {
                    value: {},
                    binding: {
                        stage: {dataType: "string"},
                        stores: {dataType: "array"},
                        selectedStoreId: {dataType: "string"}
                    },
                    callback: {}
                },
                output: {value: {}, binding: {}, callback: {}}
            },
            intentContract: {inbound: {refreshStage: {}}, outbound: {
                refreshList: {},
                storeChosen: {parameters: {storeId: {dataType: "string"}}}
            }},
            subscriptions: {
                refreshStoreRows: {
                    target: {entity: "PizzaOrderingListIC"},
                    scope: "owned",
                    direction: "outbound",
                    intents: ["refreshList"]
                }
            },
            intentMapping: {inbound: {refreshStage: [{action: "refreshStage"}]}},
            dataModel: {
                stage: {dataType: "string", resolve: [{method: "binding", source: "stage"}]},
                stores: {dataType: "array", resolve: [{method: "binding", source: "stores"}]},
                selectedStoreId: {dataType: "string", resolve: [{method: "binding", source: "selectedStoreId"}]}
            },
            stateMachine: {
                defaultState: "Available",
                rules: {Available: {definition: {id: 0, priority: 0}, actions: {refreshStage: {action: "refreshStage"}}}}
            }
        }
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: StoreSelectionIC.declaration.identity.id,
        UIdefinition: () => ({default: {
            panel: {
                parent: this,
                className: "FabElement",
                parameters: {tag: "section", innerHTML: async () => {
                    if (await this.#interactionComponent.data("stage") !== "StoreSelection") return ""
                    return '<h2 class="kuinu-page-subtitle" style="margin:0">Choose your fictional pizza store</h2><p class="kuinu-page-flow" style="margin:0 0 12px">Pick a local store to see its menu.</p>'
                }},
                style: [{when: {}, style: {display: "grid", gap: "8px", width: "100%", minWidth: "0", padding: "18px", border: "1px solid #dfe3da", borderRadius: "10px", background: "#ffffff"}}]
            },
            storeRows: {
                parent: this,
                className: "PizzaOrderingListIC",
                contractFulfillment: {
                    value: {mode: "store", currencyDisplay: ""},
                    binding: {
                        items: async () => await this.#interactionComponent.data("stores"),
                        active: async () => await this.#interactionComponent.data("stage") === "StoreSelection",
                        selectedId: async () => await this.#interactionComponent.data("selectedStoreId")
                    },
                    callback: {rowAction: id => this.#storeChosen(id)}
                },
                style: [{when: {}, style: {width: "100%", minWidth: "0"}}]
            }
        }}),
        actions: {
            refreshStage: async () => {
                await this.#interactionComponent.refreshInteractionComponent("panel")
                await this.#refreshList()
            }
        }
    })

    async #refreshList() {
        const response = await this.#interactionComponent.sendIntent({
            recipient: this.#interactionComponent.getInteractionComponent("storeRows"),
            intentType: "refreshList",
            intent: {},
            async: true
        })
        if (response?.outcome !== "executed") throw new Error("StoreSelectionIC | store list refresh was not executed")
    }

    async #storeChosen(storeId) {
        const response = await this.#interactionComponent.intent2Owner({
            type: "storeChosen",
            intent: {storeId},
            async: true
        })
        if (response?.outcome !== "executed") throw new Error("StoreSelectionIC | store selection was not executed")
    }
}
