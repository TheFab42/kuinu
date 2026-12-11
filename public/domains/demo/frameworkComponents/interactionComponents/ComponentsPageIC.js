import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class ComponentsPageIC extends InteractionComponent {

    static declaration = {
        layer: "ComponentsPageIC",
        semantics: {
            purpose: "Explain the components and configuration concepts of the Kuinu framework",
            userGoal: "Explore the Kuinu framework and understand its architectural principles"
        },
        dataContract: {
            input: {value: {}, binding: {}, callback: {}},
            output: {value: {}, binding: {}, callback: {}}
        },
        intentContract: {
            inbound: {itemClick: {id: {dataType: "string"}}},
            outbound: {refreshSelection: {}}
        }
    }

    #selectedItemId = "orchestrator"

    #headers = [
        {id: "architecture", label: "Architecture"},
        {id: "composition", label: "Composition"},
        {id: "configuration", label: "Configuration"}
    ]

    #items = [
        {id: "orchestrator", headerId: "architecture", label: "Orchestrator"},
        {id: "interactionComponent", headerId: "architecture", label: "InteractionComponent"},
        {id: "workspace", headerId: "architecture", label: "Workspace"},
        {id: "api", headerId: "architecture", label: "API"},
        {id: "aiAgent", headerId: "architecture", label: "AI Agent"},
        {id: "collection", headerId: "composition", label: "Collection"},
        {id: "fabElement", headerId: "composition", label: "FabElement"},
        {id: "widgets", headerId: "composition", label: "Widgets"},
        {id: "domainModel", headerId: "configuration", label: "Domain Model"},
        {id: "kuinuProtocol", headerId: "configuration", label: "Kuinu Protocol"}
    ]

    #interactionComponent = this.defineInteractionComponent({
        layer: ComponentsPageIC.declaration.layer,
        dataModel: () => ({}),
        intentMapping: () => ({
            inbound: {itemClick: [{action: "selectPage"}]}
        }),
        stateMachine: () => ({
            defaultState: "Available",
            rules: {
                Available: {
                    definition: {id: 0, priority: 0},
                    actions: {
                        selectPage: {
                            action: async ({id}) => {
                                if (!this.#items.some(item => item.id === id)) {
                                    return {outcome: "ignored", context: {reason: "unknownDocumentationPage", id}}
                                }
                                if (this.#selectedItemId === id) {
                                    return {outcome: "ignored", context: {reason: "pageAlreadySelected", id}}
                                }

                                const previousItemId = this.#selectedItemId
                                this.#selectedItemId = id

                                await this.#interactionComponent.refreshInteractionComponent(previousItemId)
                                await this.#interactionComponent.refreshInteractionComponent(id)

                                const response = await this.#interactionComponent.sendIntent({
                                    recipient: this.#interactionComponent.getInteractionComponent("sidebar"),
                                    targetLayer: "SidebarIC",
                                    intentType: "refreshSelection",
                                    intent: {}
                                })

                                if (response.outcome !== "executed") {
                                    throw new Error("ComponentsPageIC | sidebar refresh failed")
                                }
                            }
                        }
                    }
                }
            }
        }),
        UIdefinition: () => ({
            default: {
                innerShell: {
                    parent: this,
                    className: "BasicInteractionComponent",
                    style: [
                        {
                            when: {breakpoint: "screen"},
                            style: {
                                display: "grid",
                                gridTemplateColumns: "240px minmax(0, 1fr)",
                                alignItems: "start",
                                gap: "24px",
                                padding: "24px",
                                width: "100%",
                                boxSizing: "border-box"
                            }
                        },
                        {
                            when: {breakpoint: "laptop"},
                            style: {
                                display: "grid",
                                gridTemplateColumns: "200px minmax(0, 1fr)",
                                alignItems: "start",
                                gap: "16px",
                                padding: "16px",
                                width: "100%",
                                boxSizing: "border-box"
                            }
                        },
                        {
                            when: {breakpoint: "mobile"},
                            style: {
                                display: "grid",
                                gridTemplateColumns: "minmax(0, 1fr)",
                                alignItems: "start",
                                gap: "12px",
                                padding: "8px",
                                width: "100%",
                                boxSizing: "border-box"
                            }
                        }
                    ]
                },
                sidebar: {
                    parent: "innerShell",
                    className: "SidebarIC",
                    subscriptions: {
                        outbound: [{
                            intentType: "refreshSelection",
                            sourceLayer: "ComponentsPageIC",
                            targetLayer: "SidebarIC"
                        }]
                    },
                    contractFulfillment: {
                        layerContracts: {
                            SidebarIC: {
                                value: {headers: this.#headers, items: this.#items},
                                binding: {selectedItemId: () => this.#selectedItemId},
                                callback: {}
                            }
                        }
                    },
                    style: [{when: {}, style: {width: "100%", minWidth: "0"}}]
                },
                content: {
                    parent: "innerShell",
                    className: "BasicInteractionComponent",
                    style: [{
                        when: {},
                        style: {
                            display: "grid",
                            gridTemplateColumns: "minmax(0, 1fr)",
                            width: "100%",
                            minWidth: "0",
                            boxSizing: "border-box"
                        }
                    }]
                },

                // Architecture

                orchestrator: {
                    parent: "content",
                    className: "BasicInteractionComponent",
                    style: this.#pageStyle("orchestrator")
                },
                orchestratorTitle: {
                    parent: "orchestrator",
                    className: "FabElement",
                    parameters: {tag: "h1", innerHTML: "Orchestrator"}
                },
                orchestratorDescription: {
                    parent: "orchestrator",
                    className: "FabElement",
                    parameters: {tag: "p", innerHTML: "Coordinate application lifecycles, business workflows and the dynamic presentation of InteractionComponents."}
                },

                interactionComponent: {
                    parent: "content",
                    className: "BasicInteractionComponent",
                    style: this.#pageStyle("interactionComponent")
                },
                interactionComponentTitle: {
                    parent: "interactionComponent",
                    className: "FabElement",
                    parameters: {tag: "h1", innerHTML: "InteractionComponent"}
                },
                interactionComponentDescription: {
                    parent: "interactionComponent",
                    className: "FabElement",
                    parameters: {tag: "p", innerHTML: "Encapsulate user interaction, internal state and declarative UI composition within a defined responsibility boundary."}
                },

                workspace: {
                    parent: "content",
                    className: "BasicInteractionComponent",
                    style: this.#pageStyle("workspace")
                },
                workspaceTitle: {
                    parent: "workspace",
                    className: "FabElement",
                    parameters: {tag: "h1", innerHTML: "Workspace"}
                },
                workspaceDescription: {
                    parent: "workspace",
                    className: "FabElement",
                    parameters: {tag: "p", innerHTML: "Provide the presentation environment in which InteractionComponents are arranged according to slots and presentation policies."}
                },

                api: {
                    parent: "content",
                    className: "BasicInteractionComponent",
                    style: this.#pageStyle("api")
                },
                apiTitle: {
                    parent: "api",
                    className: "FabElement",
                    parameters: {tag: "h1", innerHTML: "API"}
                },
                apiDescription: {
                    parent: "api",
                    className: "FabElement",
                    parameters: {tag: "p", innerHTML: "Encapsulate access to external services and backend functionality through explicitly defined service contracts."}
                },

                aiAgent: {
                    parent: "content",
                    className: "BasicInteractionComponent",
                    style: this.#pageStyle("aiAgent")
                },
                aiAgentTitle: {
                    parent: "aiAgent",
                    className: "FabElement",
                    parameters: {tag: "h1", innerHTML: "AI Agent"}
                },
                aiAgentDescription: {
                    parent: "aiAgent",
                    className: "FabElement",
                    parameters: {tag: "p", innerHTML: "Enable agentic interaction with application capabilities through explicit semantics, contracts and authorized intents."}
                },

                // Composition

                collection: {
                    parent: "content",
                    className: "BasicInteractionComponent",
                    style: this.#pageStyle("collection")
                },
                collectionTitle: {
                    parent: "collection",
                    className: "FabElement",
                    parameters: {tag: "h1", innerHTML: "Collection"}
                },
                collectionDescription: {
                    parent: "collection",
                    className: "FabElement",
                    parameters: {tag: "p", innerHTML: "Represent data-driven sets of InteractionComponents through declarative item definitions and individual contract fulfillment."}
                },

                fabElement: {
                    parent: "content",
                    className: "BasicInteractionComponent",
                    style: this.#pageStyle("fabElement")
                },
                fabElementTitle: {
                    parent: "fabElement",
                    className: "FabElement",
                    parameters: {tag: "h1", innerHTML: "FabElement"}
                },
                fabElementDescription: {
                    parent: "fabElement",
                    className: "FabElement",
                    parameters: {tag: "p", innerHTML: "Provide declarative access to native visual elements, including their properties, styles and events."}
                },

                widgets: {
                    parent: "content",
                    className: "BasicInteractionComponent",
                    style: this.#pageStyle("widgets")
                },
                widgetsTitle: {
                    parent: "widgets",
                    className: "FabElement",
                    parameters: {tag: "h1", innerHTML: "Widgets"}
                },
                widgetsDescription: {
                    parent: "widgets",
                    className: "FabElement",
                    parameters: {tag: "p", innerHTML: "Provide reusable InteractionComponents that encapsulate common user interaction patterns."}
                },

                // Configuration

                domainModel: {
                    parent: "content",
                    className: "BasicInteractionComponent",
                    style: this.#pageStyle("domainModel")
                },
                domainModelTitle: {
                    parent: "domainModel",
                    className: "FabElement",
                    parameters: {tag: "h1", innerHTML: "Domain Model"}
                },
                domainModelDescription: {
                    parent: "domainModel",
                    className: "FabElement",
                    parameters: {tag: "p", innerHTML: "Define the application structure, component availability and authorization boundaries between domains."}
                },

                kuinuProtocol: {
                    parent: "content",
                    className: "BasicInteractionComponent",
                    style: this.#pageStyle("kuinuProtocol")
                },
                kuinuProtocolTitle: {
                    parent: "kuinuProtocol",
                    className: "FabElement",
                    parameters: {tag: "h1", innerHTML: "Kuinu Protocol"}
                },
                kuinuProtocolDescription: {
                    parent: "kuinuProtocol",
                    className: "FabElement",
                    parameters: {tag: "p", innerHTML: "Establish a common declarative language for component semantics, contracts, communication, state and behavior."}
                }
            }
        })
    })

    #pageStyle(pageId) {
        return [{
            when: {},
            style: {
                display: () => this.#selectedItemId === pageId ? "grid" : "none",
                gridTemplateColumns: "minmax(0, 1fr)",
                alignContent: "start",
                gap: "12px",
                padding: "16px",
                width: "100%",
                minWidth: "0",
                boxSizing: "border-box"
            }
        }]
    }
}
