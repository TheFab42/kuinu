import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class ComponentsPageIC extends InteractionComponent {

    static declaration = {
        identity: {
            id: "ComponentsPageIC",
            name: "Components Page IC",
            type: "InteractionComponent"
        },

        semantics: {description: "Coordinates sidebar selection and refreshes the selected documentation content.",  
            purpose: "Explain the components and configuration concepts of the Kuinu framework",
            userGoal: "Explore the Kuinu framework and understand its architectural principles"
        },
        relations: {represents: ["kuinu.webPage.frameworkDocumentation:frameworkDocumentation"]},

        layer: {
            ownership: {children: ["kuinu.webPage.frameworkDocumentation.SidebarIC","kuinu.webPage.frameworkDocumentation.DocumentationPageIC"]},

            dataContract: {
                input: {value: {}, binding: {}, callback: {}},
                output: {value: {}, binding: {}, callback: {}}
            },

            intentContract: {
                inbound: {
                    itemClick: {parameters: {id: {dataType: "string"}}},
                    documentationNavigate: {parameters: {id: {dataType: "string"}}}
                },
                outbound: {
                    refreshSelection: {},
                    documentationNavigate: {parameters: {id: {dataType: "string"}}}
                }
            },

            intentMapping: ({
                inbound: {
                    itemClick: [{action: "selectPage"}],
                    documentationNavigate: [{action: "navigateDocumentation"}]
                }
            }),

            dataModel: ({}),

            stateMachine: ({
                defaultState: "Available",

                rules: {
                    Available: {
                        definition: {id: 0, priority: 0},
                        actions: {
                            selectPage: {
                                action: "Available_selectPage"
                            },
                            navigateDocumentation: {
                                action: "Available_navigateDocumentation"
                            }
                        }
                    }
                }
            })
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
        layer: ComponentsPageIC.declaration.identity.id,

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

                orchestrator: {
                    parent: "content",
                    className: "DocumentationPageIC",
                    contractFulfillment: {value: {topic: "Orchestrator", title: "Orchestrator", description: "Coordinate application lifecycles, business workflows and the dynamic presentation of InteractionComponents.", responsibilities: ["Coordinate business workflows and application lifecycle","Own API access and dynamic presentation"]}, binding: {}, callback: {}},
                    style: this.#pageStyle("orchestrator")
                },
                interactionComponent: {
                    parent: "content",
                    className: "DocumentationPageIC",
                    contractFulfillment: {value: {topic: "InteractionComponent", title: "InteractionComponent", description: "Encapsulate user interaction, internal state and declarative UI composition within a defined responsibility boundary.", responsibilities: ["Encapsulate local interaction and state","Compose child components and declare contracts"]}, binding: {}, callback: {}},
                    style: this.#pageStyle("interactionComponent")
                },
                workspace: {
                    parent: "content",
                    className: "DocumentationPageIC",
                    contractFulfillment: {value: {topic: "Workspace", title: "Workspace", description: "Provide the presentation environment in which InteractionComponents are arranged according to slots and presentation policies.", responsibilities: ["Arrange components in presentation slots","Apply presentation policies"]}, binding: {}, callback: {}},
                    style: this.#pageStyle("workspace")
                },
                api: {
                    parent: "content",
                    className: "DocumentationPageIC",
                    contractFulfillment: {value: {topic: "API", title: "API", description: "Encapsulate access to external services and backend functionality through explicitly defined service contracts.", responsibilities: ["Encapsulate external service access","Expose explicit service contracts"]}, binding: {}, callback: {}},
                    style: this.#pageStyle("api")
                },
                aiAgent: {
                    parent: "content",
                    className: "DocumentationPageIC",
                    contractFulfillment: {value: {topic: "AI Agent", title: "AI Agent", description: "Enable agentic interaction with application capabilities through explicit semantics, contracts and authorized intents.", responsibilities: ["Interpret user goals using declared semantics","Interact through authorized intents"]}, binding: {}, callback: {}},
                    style: this.#pageStyle("aiAgent")
                },
                collection: {
                    parent: "content",
                    className: "DocumentationPageIC",
                    contractFulfillment: {value: {topic: "Collection", title: "Collection", description: "Represent data-driven sets of InteractionComponents through declarative item definitions and individual contract fulfillment.", responsibilities: ["Manage data-driven component instances","Fulfill item-specific contracts"]}, binding: {}, callback: {}},
                    style: this.#pageStyle("collection")
                },
                fabElement: {
                    parent: "content",
                    className: "DocumentationPageIC",
                    contractFulfillment: {value: {topic: "FabElement", title: "FabElement", description: "Provide declarative access to native visual elements, including their properties, styles and events.", responsibilities: ["Render native visual elements","Apply declarative styles and events"]}, binding: {}, callback: {}},
                    style: this.#pageStyle("fabElement")
                },
                widgets: {
                    parent: "content",
                    className: "DocumentationPageIC",
                    contractFulfillment: {value: {topic: "Widgets", title: "Widgets", description: "Provide reusable InteractionComponents that encapsulate common user interaction patterns.", responsibilities: ["Encapsulate reusable interaction patterns","Expose consistent contracts"]}, binding: {}, callback: {}},
                    style: this.#pageStyle("widgets")
                },
                domainModel: {
                    parent: "content",
                    className: "DocumentationPageIC",
                    contractFulfillment: {value: {topic: "Domain Model", title: "Domain Model", description: "Define the application structure, component availability and authorization boundaries between domains.", responsibilities: ["Register available components","Define authorization boundaries"]}, binding: {}, callback: {}},
                    style: this.#pageStyle("domainModel")
                },
                kuinuProtocol: {
                    parent: "content",
                    className: "DocumentationPageIC",
                    contractFulfillment: {value: {topic: "Kuinu Protocol", title: "Kuinu Protocol", description: "Establish a common declarative language for component semantics, contracts, communication, state and behavior.", responsibilities: ["Declare semantics and contracts","Describe communication, state and behavior"]}, binding: {}, callback: {}},
                    style: this.#pageStyle("kuinuProtocol")
                }
            }
        }),

        actions: {
            Available_navigateDocumentation: async ({id}) => {
                if (id !== "protocol") {
                    return {outcome: "ignored", context: {reason: "unknownDocumentationDestination", id}}
                }
                const response = await this.#interactionComponent.intent2Owner({
                    type: "documentationNavigate",
                    intent: {id}
                })
                if (response.outcome !== "executed") {
                    throw new Error("ComponentsPageIC | protocol navigation failed")
                }
            },
            Available_selectPage: async ({id}) => {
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
