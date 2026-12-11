import { InteractionComponent } from "../../../../kuinuCore/InteractionComponent.js"

export class SidebarIC extends InteractionComponent {

    static declaration = {
        layer: "SidebarIC",

        semantics: {
            purpose: "Display grouped navigation items and communicate selection intents"
        },

        dataContract: {
            input: {
                value: {
                    headers: {dataType: "array"},
                    items: {dataType: "array"}
                },
                binding: {
                    selectedItemId: {dataType: "string"}
                },
                callback: {}
            },
            output: {
                value: {},
                binding: {},
                callback: {}
            }
        },

        intentContract: {
            inbound: {
                refreshSelection: {}
            },
            outbound: {
                itemClick: {
                    id: {dataType: "string"}
                }
            }
        }
    }

    #interactionComponent = this.defineInteractionComponent({

        layer: SidebarIC.declaration.layer,

        dataModel: () => ({
            headers: {
                dataType: "array",
                resolve: [
                    {method: "value", source: "headers"}
                ]
            },
            items: {
                dataType: "array",
                resolve: [
                    {method: "value", source: "items"}
                ]
            },
            selectedItemId: {
                dataType: "string",
                resolve: [
                    {method: "binding", source: "selectedItemId"}
                ]
            }
        }),

        intentMapping: () => ({
            inbound: {
                refreshSelection: [
                    {action: "refreshSelection"}
                ]
            }
        }),

        stateMachine: () => ({
            defaultState: "Available",
            rules: {
                Available: {
                    definition: {
                        id: 0,
                        priority: 0
                    },
                    actions: {

                        itemClick: {
                            action: async ({id}) => {

                                const items =
                                    await this.#interactionComponent.data("items")

                                if (!items.some(item => item.id === id)) {
                                    return {
                                        outcome: "ignored",
                                        context: {
                                            reason: "unknownSidebarItem",
                                            id
                                        }
                                    }
                                }

                                return await this.#interactionComponent.intent2Owner({
                                    type: "itemClick",
                                    intent: {id}
                                })
                            }
                        },

                        refreshSelection: {
                            action: async () => {
                                // Targeted UI refresh goes here.
                            }
                        }
                    }
                }
            }
        }),

        UIdefinition: () => ({
            default: {
                sidebar: {
                    parent: this,
                    className: "BasicInteractionComponent",
                    style: [{when: {}, style: {
                        display: "flex",
                        flexDirection: "column",
                        gap: "12px",
                        width: "100%",
                        boxSizing: "border-box",
                        padding: "12px"
                    }}]
                }
            }
        })
    })
}