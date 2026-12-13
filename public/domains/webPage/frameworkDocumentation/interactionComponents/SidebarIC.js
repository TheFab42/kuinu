import { InteractionComponent } from "../../../../kuinuCore/InteractionComponent.js"
import { componentAppearance, componentIcon } from "./componentAppearance.js"

export class SidebarIC extends InteractionComponent {

    static declaration = {
        identity: {
            id: "SidebarIC",
            name: "Sidebar IC",
            type: "InteractionComponent"
        },

        semantics: {description: "Displays grouped contract-supplied navigation items and relays valid selections to its owner.",  
            purpose: "Display grouped navigation items and communicate selection intents"
        },
        relations: {represents: ["kuinu.webPage:navigation"]},

        layer: {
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
                        parameters: {
                            id: {dataType: "string"}
                        }
                    }
                }
            },

            intentMapping: ({
                inbound: {
                    refreshSelection: [
                        {action: "refreshSelection"}
                    ]
                }
            }),

            dataModel: ({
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

            stateMachine: ({
                defaultState: "Available",

                rules: {
                    Available: {
                        definition: {
                            id: 0,
                            priority: 0
                        },
                        actions: {

                            itemClick: {
                                action: "Available_itemClick"
                            },

                            refreshSelection: {
                                action: "Available_refreshSelection"
                            }
                        }
                    }
                }
            })
        }
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: SidebarIC.declaration.identity.id,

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
                },
                navigation: {
                    parent: "sidebar",
                    className: "FabElement",
                    parameters: {tag: "span", innerHTML: async () => await this.#navigationMarkup()},
                    events: [{event: "click", function: async (event) => {
                        const item = event.target.closest("[data-sidebar-item]")
                        if (item) await this.#interactionComponent.stateChange({action: "itemClick", args: {id: item.dataset.sidebarItem}})
                    }}]
                }
            }
        }),

        actions: {
            Available_itemClick: async ({id}) => {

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
            },

            Available_refreshSelection: async () => {
                await this.#interactionComponent.refreshInteractionComponent("navigation")
            }
        }
    })

    async #navigationMarkup() {
        const headers = await this.#interactionComponent.data("headers")
        const items = await this.#interactionComponent.data("items")
        const selected = await this.#interactionComponent.data("selectedItemId")
        return headers.map(header => {
            const buttons = items.filter(item => item.headerId === header.id).map(item => {
                const active = item.id === selected
                const appearance = componentAppearance[item.id]
                const icon = appearance ? '<span style="display:grid;place-items:center;flex:0 0 28px;width:28px;height:28px;border-radius:5px;background:' + appearance.color + ';color:#414141">' + componentIcon(item.id) + '</span>' : ''
                return '<button type="button" data-sidebar-item="' + this.#escape(item.id) + '" aria-pressed="' + active + '" style="display:flex;align-items:center;gap:7px;width:100%;text-align:left;border:0;border-radius:5px;padding:5px;margin:3px 0;cursor:pointer;color:#252923;background:' + (active ? "#C7F000" : "#F3F4EF") + '">' + icon + '<span style="min-width:0;overflow-wrap:anywhere">' + this.#escape(item.label) + '</span></button>'
            }).join("")
            return '<div style="margin-bottom:14px"><strong>' + this.#escape(header.label) + '</strong>' + buttons + '</div>'
        }).join("")
    }

    #escape(value) {
        return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")
    }
}
