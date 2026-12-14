import { InteractionComponent } from "kuinu/InteractionComponent.js"
import { inspectProtocol } from "../inspectProtocol.js"

export class ComponentVisualization extends InteractionComponent {
    static declaration = {
        identity: {
            id: "ComponentVisualization",
            name: "Component Visualization",
            type: "InteractionComponent"
        },

        semantics: {description: "Displays component states, available manual actions and protocol feedback.",  purpose: "Visualize a component state machine and its protocol responses"},
        relations: {represents: ["kuinu.webPage.frameworkDocumentation:kuinuProtocol"]},

        layer: {
            dataContract: {
                input: {
                    value: {
                        workflow: {dataType: "string"},
                        componentClass: {dataType: "string"},
                        backgroundColor: {dataType: "string", defaultValue: "#fcf6ce"},
                        icon: {dataType: "string", defaultValue: "▶"},
                        iconColor: {dataType: "string", defaultValue: "#91ad00"},
                        protocolSource: {dataType: "string"},
                        label: {dataType: 'string', defaultValue: null},
                        stateMachine: {dataType: 'object', defaultValue: null},
                    },
                    binding: {},
                    callback: {
                        executeAction: {dataType: "function", defaultValue: null},
                        currentState: {dataType: 'function', defaultValue: null},
                    }
                }
            },

            intentContract: {
                inbound: {clicked: {}, refreshWorkflow: {}},
                outbound: {workflowAction: {result: {dataType: "object"}}, refreshItem: {}, refreshResponse: {}}
            },

            intentMapping: ({
                inbound: {clicked: [{action: "clicked"}], refreshWorkflow: [{action: "refreshWorkflow"}]}
            }),

            dataModel: ({
                componentClass: {dataType: "string", resolve: [{method: "value", source: "componentClass"}]},
                backgroundColor: {dataType: "string", resolve: [{method: "value", source: "backgroundColor"}]},
                icon: {dataType: "string", resolve: [{method: "value", source: "icon"}]},
                iconColor: {dataType: "string", resolve: [{method: "value", source: "iconColor"}]},
                protocolSource: {dataType: "string", resolve: [{method: "value", source: "protocolSource"}]},
                workflow: {dataType: "string", resolve: [{method: "value", source: "workflow"}]},

                label: {
                    dataType: 'string',
                    defaultValue: "no title",
                    resolve: [
                    {method: 'value', source: 'label'}
                    ],
                },

                stateMachine: {
                    dataType: "object",
                    resolve: [{method: "value", source: "stateMachine"}]
                },

                states: {
                    dataType: "array",
                    resolve: [{method: "derive", source: "stateMachine", modifier: "states_modifier"
                    }]
                },

                actions: {
                    dataType: "array",
                    resolve: [{method: "derive", source: "states", modifier: "actions_modifier"
                    }]
                },

                executeAction: {dataType: "function", resolve: [{method: "callback", source: "executeAction"}]},

                currentStateCallback: {
                    dataType: "function",
                    resolve: [{method: "callback", source: "currentState"}]
                },

                currentState: {
                    dataType: "string",
                    resolve: [{method: "derive", source: "currentStateCallback", modifier: "currentState_modifier"}]
                },

                availableActions: {
                    dataType: "array",
                    resolve: [{method: "derive", source: "states", modifier: "availableActions_modifier"}]
                },

                isActionAvailable: {
                    dataType: "function",
                    resolve: [{method: "derive", source: "availableActions", modifier: "isActionAvailable_modifier"}]
                }
            }),

            stateMachine: ({
                defaultState: "Available",

                rules: {
                    Available: {definition: {id: 0, priority: 0}, actions: {
                        clicked: {action: "Available_clicked"},
                        refreshWorkflow: {action: "Available_refreshWorkflow"}
                    }},
                }
            })
        }
    }

    #lastResponse = null

    // Demo presentation policy, independent of state-machine availability.
    #actionModes = {
        main: {manual: ["start", "pause", "resume"], automatic: ["foodRequest", "pizzaAvailable", "deliveryAttempt", "deliveryCompleted", "deliveryCancelled"]},
        supplier: {manual: ["activate", "start", "createPizza", "bakePizza", "initializeDelivery"], automatic: ["orderPizza", "deliveryAccepted", "deliveryRejected"]},
        consumer: {manual: ["activate", "start", "requestFood", "eatingCompleted"], automatic: ["receivePizza"]},
        Bakery: {manual: [], automatic: ["showRawPizza", "showBakedPizza", "flyPizza", "flightCompleted"]},
        HungryKuinu: {manual: [], automatic: ["startEating", "showIdle"]}
    }

    async #actionMode(action) {
        const workflow = await this.#interactionComponent.data("workflow")
        const componentClass = await this.#interactionComponent.data("componentClass")
        const policy = this.#actionModes[workflow === "visual" ? componentClass : workflow]
        if (policy?.manual.includes(action)) return "manual"
        if (policy?.automatic.includes(action)) return "automatic"
        return "internal"
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: ComponentVisualization.declaration.identity.id,

        onRender: async () => {
            const workflowClass = {domain: "kuinu.demo.pizzaFactory", className: await this.#interactionComponent.data("componentClass")}
            await this.#interactionComponent.subscribe({
                sender: {domain: "kuinu.demo.pizzaFactory", className: "ActiveInactiveItem2"},
                recipient: workflowClass,
                intents: [{intentType: "clicked", targetLayer: "ComponentVisualization"}]
            })
            await this.#interactionComponent.subscribe({
                sender: workflowClass,
                recipient: {domain: "kuinu.demo.pizzaFactory", className: "ActiveInactiveItem2"},
                intents: [{intentType: "refreshItem", sourceLayer: "ComponentVisualization"}]
            })
        },

        UIdefinition: () => ({default: {
            innerShell: {
                parent: this, className: "BasicInteractionComponent", 
                style: [
                    {
                        when: {breakpoint: 'screen'},  
                        style: { display: "grid", gridTemplateAreas: '"header header" "sidebar main"', gridTemplateColumns: "minmax(130px, max-content) max-content", width: "fit-content", boxSizing: "border-box", gap: "8px", alignItems: "start", backgroundColor: async () => await this.#interactionComponent.data("backgroundColor"), border: "2px solid #212121", borderRadius: "7px", padding: "5px"}
                    },
                    {
                        when: {breakpoint: 'laptop'},  
                        style: { display: "grid", gridTemplateAreas: '"header header" "sidebar main"', gridTemplateColumns: "minmax(130px, max-content) max-content", width: "fit-content", boxSizing: "border-box", gap: "8px", alignItems: "start", backgroundColor: async () => await this.#interactionComponent.data("backgroundColor"), border: "2px solid #212121", borderRadius: "7px", padding: "5px"}
                    },
                    {
                        when: {breakpoint: 'mobile'},  
                        style: { display: "grid", gridTemplateAreas: '"header" "sidebar" "main"', gridTemplateColumns: "minmax(0, 1fr)", gap: "8px", backgroundColor: async () => await this.#interactionComponent.data("backgroundColor"), border: "2px solid #212121", borderRadius: "7px", padding: "5px"}
                    },
                ], 
            },
            header: {
                parent: "innerShell", className: "BasicInteractionComponent", 
                style: [
                    {
                        when: {breakpoint: 'screen'},  
                        style: { display: "grid", gridArea: "header",  gridTemplateColumns: "25px minmax(min-content, 1fr) 25px", columnGap: "8px", minWidth: "0", backgroundColor: "transparent"}
                    },
                    {
                        when: {breakpoint: 'laptop'},  
                        style: { display: "grid", gridArea: "header",  gridTemplateColumns: "25px minmax(min-content, 1fr) 25px", columnGap: "8px", minWidth: "0", backgroundColor: "transparent"}
                    },
                    {
                        when: {breakpoint: 'mobile'},  
                        style: { display: "grid", gridArea: "header",  gridTemplateColumns: "25px minmax(min-content, 1fr) 25px", columnGap: "8px", minWidth: "0", backgroundColor: "transparent"}
                    },
                ], 
            },                
            title: {
                parent: 'header', className: 'TextElement',   
                style: [
                    {
                        when: {breakpoint: 'screen'},  
                        style: { display: "inline-block", gridArea: "1/2",  fontSize: "16px", fontWeight: "bold", marginLeft: "0px", placeSelf: "center left"}
                    },
                    {
                        when: {breakpoint: 'laptop'},  
                        style: { display: "inline-block", gridArea: "1/2", fontSize: "16px", fontWeight: "bold", marginLeft: "0px", placeSelf: "center left"}
                    },
                    {
                        when: {breakpoint: 'mobile'},  
                        style: { display: "inline-block", gridArea: "1/2", fontSize: "16px", fontWeight: "bold", marginLeft: "0px", placeSelf: "center left"}
                    },
                ],    
                contractFulfillment: {
                    binding: {value: async ()=>{return await this.#interactionComponent.data("label")}},
                },    
            },      
            icon: {
                parent: "header", className: "FabElement", 
                parameters: {tag: "span", innerHTML: async () => '<span style="display:inline-block;background:' + (await this.#interactionComponent.data("iconColor")) + ';color:white;border-radius:3px;width:25px;height:25px;line-height:25px;text-align:center;font-size:12px">' + (await this.#interactionComponent.data("icon")) + '</span>',}, style: [
                    {
                        when: {breakpoint: 'screen'},
                        style: {fontSize: "18px", fontWeight: "bold", gridColumn: "1", gridRow: "1", minWidth: "0", overflowWrap: "anywhere"}
                    },
                    {
                        when: {breakpoint: 'laptop'},
                        style: {fontSize: "18px", fontWeight: "bold", gridColumn: "1", gridRow: "1", minWidth: "0", overflowWrap: "anywhere"}
                    },
                    {
                        when: {breakpoint: 'mobile'},
                        style: {fontSize: "18px", fontWeight: "bold", gridColumn: "1", gridRow: "1", minWidth: "0", overflowWrap: "anywhere"}
                    }
                ]
            },                         
            protocolCode: {
                parent: "header", className: "FabElement",
                parameters: {tag: "span", innerHTML: "&lt;/&gt;"},
                events: [{event: "click", function: async () => {
                    const source = await this.#interactionComponent.data("protocolSource")
                    if (source) await inspectProtocol(new URL(source, import.meta.url))
                }}],
                style: [
                    {when: {breakpoint: "screen"}, style: {gridArea: "1/3", display: "grid", placeItems: "center", width: "25px", height: "25px", fontSize: "11px", cursor: "pointer", backgroundColor: "#383b38", color: "#ffffff", borderRadius: "3px"}},
                    {when: {breakpoint: "laptop"}, style: {gridArea: "1/3", display: "grid", placeItems: "center", width: "25px", height: "25px", fontSize: "11px", cursor: "pointer", backgroundColor: "#383b38", color: "#ffffff", borderRadius: "3px"}},
                    {when: {breakpoint: "mobile"}, style: {gridArea: "1/3", display: "grid", placeItems: "center", width: "25px", height: "25px", fontSize: "11px", cursor: "pointer", backgroundColor: "#383b38", color: "#ffffff", borderRadius: "3px"}}
                ]
            },
            separatorHeader: {
                parent: "header", className: "BasicInteractionComponent", 
                style: [
                    {
                        when: {breakpoint: 'screen'},  
                        style: { display: "inline-block", gridArea: "2/1 / span 1 / span 3",  backgroundColor: "#b1b1b1", marginTop: "5px", marginBottom: "5px", height: "1px", width: "100%"}
                    },
                    {
                        when: {breakpoint: 'laptop'},  
                        style: { display: "inline-block", gridArea: "2/1 / span 1 / span 3",  backgroundColor: "#b1b1b1", marginTop: "5px", marginBottom: "5px", height: "1px", width: "100%"}
                    },
                    {
                        when: {breakpoint: 'mobile'},  
                        style: { display: "inline-block", gridArea: "2/1 / span 1 / span 3",  backgroundColor: "#b1b1b1", marginTop: "5px", marginBottom: "5px", height: "1px", width: "100%"}
                    },
                ], 
            },         
            content: {
                parent: "innerShell", className: "BasicInteractionComponent", 
                style: [
                    {
                        when: {breakpoint: 'screen'},  
                        style: { display: "grid", gridArea: "main", gridTemplateColumns: "auto", minWidth: "0", alignContent: "start", backgroundColor: "transparent"}
                    },
                    {
                        when: {breakpoint: 'laptop'},  
                        style: { display: "grid", gridArea: "main", gridTemplateColumns: "auto", minWidth: "0", alignContent: "start", backgroundColor: "transparent"}
                    },
                    {
                        when: {breakpoint: 'mobile'},  
                        style: { display: "grid", gridArea: "main", gridTemplateColumns: "auto", minWidth: "0", alignContent: "start", backgroundColor: "transparent"}
                    },
                ], 
            },      
            sidebar: {
                parent: "innerShell", className: "BasicInteractionComponent", 
                style: [
                    {
                        when: {breakpoint: 'screen'},  
                        style: { display: "grid", gridArea: "sidebar", gridTemplateColumns: "minmax(0, 180px)", gridTemplateRows: "auto auto auto auto 1fr auto auto", alignSelf: "stretch", alignContent: "start", gap: "4px", paddingRight: "6px", backgroundColor: "transparent"}
                    },
                    {
                        when: {breakpoint: 'laptop'},  
                        style: { display: "grid", gridArea: "sidebar", gridTemplateColumns: "minmax(0, 180px)", gridTemplateRows: "auto auto auto auto 1fr auto auto", alignSelf: "stretch", alignContent: "start", gap: "4px", paddingRight: "6px", backgroundColor: async () => await this.#interactionComponent.data("backgroundColor")}
                    },
                    {
                        when: {breakpoint: 'mobile'},  
                        style: { display: "grid", gridArea: "sidebar", gridTemplateColumns: "minmax(0, 180px)", gridTemplateRows: "auto auto auto auto 1fr auto auto", alignSelf: "stretch", alignContent: "start", gap: "4px", paddingRight: "6px", backgroundColor: async () => await this.#interactionComponent.data("backgroundColor")}
                    },
                ], 
            },    
            actions: {
                parent: "sidebar", className: "BasicInteractionComponent", 
                style: [
                    {
                        when: {breakpoint: 'screen'},  
                        style: { display: "grid", gridArea: "4/1", backgroundColor: "transparent"}
                    },
                    {
                        when: {breakpoint: 'laptop'},  
                        style: { display: "grid", gridArea: "4/1", backgroundColor: "transparent"}
                    },
                    {
                        when: {breakpoint: 'mobile'},  
                        style: { display: "grid", gridArea: "4/1", backgroundColor: "transparent"}
                    },
                ], 
            }, 
            titleActions: {
                parent: 'sidebar', className: 'TextElement',   
                style: [
                    {
                        when: {breakpoint: 'screen'},  
                        style: { display: "inline-block", gridArea: "3/1",  fontSize: "15px", marginLeft: "0px", placeSelf: "start left"}
                    },
                    {
                        when: {breakpoint: 'laptop'},  
                        style: { display: "inline-block", gridArea: "3/1", fontSize: "15px", marginLeft: "0px", placeSelf: "start left"}
                    },
                    {
                        when: {breakpoint: 'mobile'},  
                        style: { display: "inline-block", gridArea: "3/1", fontSize: "15px", marginLeft: "0px", placeSelf: "start left"}
                    },
                ],    
                contractFulfillment: {binding: {value: async ()=>{return "Actions"}}},    
            },    
            titleState: {
                parent: 'sidebar', className: 'TextElement',   
                style: [
                    {
                        when: {breakpoint: 'screen'},  
                        style: { display: "inline-block", gridArea: "1/1",  fontSize: "15px", marginLeft: "0px", placeSelf: "start left"}
                    },
                    {
                        when: {breakpoint: 'laptop'},  
                        style: { display: "inline-block", gridArea: "1/1", fontSize: "15px", marginLeft: "0px", placeSelf: "start left"}
                    },
                    {
                        when: {breakpoint: 'mobile'},  
                        style: { display: "inline-block", gridArea: "1/1", fontSize: "15px", marginLeft: "0px", placeSelf: "start left"}
                    },
                ],    
                contractFulfillment: {binding: {value: async ()=>{return "State"}}},    
            },                  
            actionItems: {parent: "actions", className: "Collection",
                contractFulfillment: {
                    value: {className: "ActiveInactiveItem2", compositionMember: "", idField: "value"},
                    binding: {
                        items: async () => await this.#interactionComponent.data("actions"),
                        contractFulfillment: () => ({value: {}, binding: {
                            label: id => id,
                            backgroundColorActive: () => "#A8CC00",
                            backgroundColorInactive: async id => (await this.#actionMode(id)) === "automatic" ? "#dddddd" : "#eeeeee",
                            initiallyActive: async id => {
                                const isActionAvailable = await this.#interactionComponent.data("isActionAvailable")
                                return (await this.#actionMode(id)) === "manual" && isActionAvailable(id);
                            },
                            clickRecipient: async () => ({domain: "kuinu.demo.pizzaFactory", className: await this.#interactionComponent.data("componentClass"), targetLayer: "ComponentVisualization"})
                        }, callback: {}})
                    }, callback: {}
                },
                style: [
                    {
                        when: {breakpoint: 'screen'},
                        style: {display: "grid", width: "100%"}
                    },
                    {
                        when: {breakpoint: 'laptop'},
                        style: {display: "grid", width: "100%"}
                    },
                    {
                        when: {breakpoint: 'mobile'},
                        style: {display: "grid", width: "100%"}
                    }
                ]
            },
            titleResponse: {
                parent: "sidebar", className: "TextElement",
                contractFulfillment: {binding: {value: () => "Response"}},
                style: [
                    {when: {breakpoint: "screen"}, style: {gridArea: "6/1", fontSize: "15px", marginTop: "8px"}},
                    {when: {breakpoint: "laptop"}, style: {gridArea: "6/1", fontSize: "15px", marginTop: "8px"}},
                    {when: {breakpoint: "mobile"}, style: {gridArea: "6/1", fontSize: "15px", marginTop: "8px"}}
                ]
            },
            responseItem: {
                parent: "sidebar", className: "ResponseInspector", subscriptions: {outbound: ["refreshResponse"]},
                contractFulfillment: {
                    value: {},
                    binding: {response: () => this.#lastResponse ?? {}},
                    callback: {}
                },
                style: [
                    {when: {breakpoint: "screen"}, style: {gridArea: "7/1", display: "grid", minWidth: "0"}},
                    {when: {breakpoint: "laptop"}, style: {gridArea: "7/1", display: "grid", minWidth: "0"}},
                    {when: {breakpoint: "mobile"}, style: {gridArea: "7/1", display: "grid", minWidth: "0"}}
                ]
            },
            stateItem: {
                parent: "sidebar", className: "ActiveInactiveItem2", subscriptions: {outbound: ["refreshItem"]},
                contractFulfillment: {
                    value: {},
                    binding: {
                        label: async () => await this.#interactionComponent.data("currentState"),
                        backgroundColorActive: () => "#ffffff",
                        backgroundColorInactive: () => "#ffffff",
                        initiallyActive: () => true,
                        clickRecipient: () => null
                    },
                    callback: {}
                },
                style: [
                    {
                        when: {breakpoint: 'screen'},
                        style: {gridArea: "2/1", display: "grid"}
                    },
                    {
                        when: {breakpoint: 'laptop'},
                        style: {gridArea: "2/1", display: "grid"}
                    },
                    {
                        when: {breakpoint: 'mobile'},
                        style: {gridArea: "2/1", display: "grid"}
                    }
                ]
            },

        }}),

        actions: {
            Available_clicked: async ({id}) => {
                const available = await this.#interactionComponent.data("isActionAvailable")
                let response
                if ((await this.#actionMode(id)) !== "manual") {
                    response = {outcome: "ignored", context: {reason: "actionNotExposed"}}
                } else if (!available(id)) {
                    response = {outcome: "ignored", context: {reason: "actionNotAvailable"}}
                } else {
                    const workflow = await this.#interactionComponent.data("workflow")
                    if (workflow === "visual") {
                        response = await this.#interactionComponent.stateChange({layer: await this.#interactionComponent.data("componentClass"), action: id, args: {}, response: true})
                    } else {
                        response = await this.#interactionComponent.intent2Owner({type: "workflowAction", targetLayer: workflow === "main" ? undefined : "MainWorkflowIC", intent: {action: id, workflow}})
                    }
                }
                // Relay actions return the downstream protocol response as their result.
                let actionResponse = response
                while (actionResponse?.outcome === "executed" && actionResponse.result && typeof actionResponse.result === "object" && ["executed", "ignored", "failed"].includes(actionResponse.result.outcome)) {
                    actionResponse = actionResponse.result
                }
                this.#lastResponse = {action: id, response: actionResponse}
                await this.#interactionComponent.sendIntent({recipient: this.#interactionComponent.getInteractionComponent("responseItem"), intentType: "refreshResponse", intent: {}})
                await this.#refreshState()
                return response
            },

            Available_refreshWorkflow: async () => await this.#refreshState()
        },

        modifiers: {
            states_modifier: async stateMachine =>
                Object.entries(((await this.#interactionComponent.data("workflow")) === "visual" ? this.#interactionComponent.getStateMachine(await this.#interactionComponent.data("componentClass")) : await stateMachine)?.rules ?? {}).map(([state, rule]) => ({
                    value: state,
                    actions: Object.keys(rule.actions ?? {})
                })),

            actions_modifier: states =>
                [...new Set(states.flatMap(state => state.actions))].map(action => ({value: action})),

            currentState_modifier: async resolveCallback => {
                if ((await this.#interactionComponent.data("workflow")) === "visual") return this.#interactionComponent.getCurrentState(await this.#interactionComponent.data("componentClass"))
                const callback = await resolveCallback()
                return typeof callback === "function" ? await callback() : null
            },

            availableActions_modifier: async states => {
                const currentState = await this.#interactionComponent.data("currentState")
                return states.find(state => state.value === currentState)?.actions ?? []
            },

            isActionAvailable_modifier: async availableActions => {
                const actions = await availableActions
                return action => actions.includes(action)
            }
        }
    })

    async #refreshState() {
        const collection = this.#interactionComponent.getInteractionComponent("actionItems")
        const items = await this.#interactionComponent.callContract({fulfiller: collection, type: "binding", name: "collectionItems"})
        for (const item of items) await this.#interactionComponent.sendIntent({recipient: item, intentType: "refreshItem", intent: {}})
        await this.#interactionComponent.sendIntent({recipient: this.#interactionComponent.getInteractionComponent("stateItem"), intentType: "refreshItem", intent: {}})
    }
}
