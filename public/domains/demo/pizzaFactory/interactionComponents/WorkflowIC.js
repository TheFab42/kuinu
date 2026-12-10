import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class WorkflowIC extends InteractionComponent {
    static declaration = {
        layer: "WorkflowIC",
        semantics: {purpose: "IC that represents an Orchestrator for visualisation purpose"},
        dataContract: {
            input: {
                value: {
                    workflow: {dataType: "string"},
                    label: {dataType: 'string', defaultValue: null},
                    stateMachine: {dataType: 'object', defaultValue: null},  
                },
                binding: {},
                callback: {
                    currentState: {dataType: 'function', defaultValue: null},
                }
            }
        },
        intentContract: {
            inbound: {clicked: {}, refreshWorkflow: {}}, 
            outbound: {workflowAction: {result: {dataType: "object"}}, refreshItem: {}}
        }
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: WorkflowIC.declaration.layer,
        intentMapping: () => ({inbound: {clicked: [{action: "clicked"}], refreshWorkflow: [{action: "refreshWorkflow"}]}}),
        dataModel: () => ({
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
                dataType: "object",
                resolve: [{method: "derive", source: "stateMachine", modifier: async stateMachine =>
                    Object.entries((await stateMachine)?.rules ?? {}).map(([state, rule]) => ({
                        value: state,
                        actions: Object.keys(rule.actions ?? {})
                    }))
                }]
            },
            actions: {
                dataType: "object",
                resolve: [{method: "derive", source: "states", modifier: states =>
                    [...new Set(states.flatMap(state => state.actions))].map(action => ({value: action}))
                }]
            },
            currentStateCallback: {
                dataType: "function",
                resolve: [{method: "callback", source: "currentState"}]
            },
            currentState: {
                dataType: "string",
                resolve: [{method: "derive", source: "currentStateCallback", modifier: async resolveCallback => {
                    const callback = await resolveCallback()
                    return typeof callback === "function" ? await callback() : null
                }}]
            },
            availableActions: {
                dataType: "object",
                resolve: [{method: "derive", source: "states", modifier: async states => {
                    const currentState = await this.#interactionComponent.data("currentState")
                    return states.find(state => state.value === currentState)?.actions ?? []
                }}]
            },
            isActionAvailable: {
                dataType: "function",
                resolve: [{method: "derive", source: "availableActions", modifier: async availableActions => {
                    const actions = await availableActions
                    return action => actions.includes(action)
                }}]
            },
        }),
        onInitialize: async () => {
            await this.#interactionComponent.subscribe({sender: {domain: "kuinu.demo", className: "ActiveInactiveItem2"}, recipient: {domain: "kuinu.demo", className: "WorkflowIC"}, intents: [{intentType: "clicked", targetLayer: "WorkflowIC"}]})
            await this.#interactionComponent.subscribe({sender: {domain: "kuinu.demo", className: "WorkflowIC"}, recipient: {domain: "kuinu.demo", className: "ActiveInactiveItem2"}, intents: ["refreshItem"]})
            await this.#interactionComponent.subscribe({sender: {domain: "kuinu.demo", className: "ActiveInactiveItem2"}, recipient: {domain: "kuinu.demo", className: "MainWorkflowIC"}, intents: [{intentType: "clicked", targetLayer: "WorkflowIC"}]})
            await this.#interactionComponent.subscribe({sender: {domain: "kuinu.demo", className: "MainWorkflowIC"}, recipient: {domain: "kuinu.demo", className: "ActiveInactiveItem2"}, intents: [{intentType: "refreshItem", sourceLayer: "WorkflowIC"}]})
        },
        stateMachine: () => ({
            defaultState: "Available",
            rules: {
                Available: {definition: {id: 0, priority: 0}, actions: {
                    clicked: {action: async ({id}) => {
                        const available = await this.#interactionComponent.data("isActionAvailable")
                        if (!available(id)) return {outcome: "ignored", context: {reason: "actionNotAvailable"}}
                        return await this.#interactionComponent.intent2Owner({type: "workflowAction", intent: {action: id, workflow: await this.#interactionComponent.data("workflow")}})
                    }},
                    refreshWorkflow: {action: async () => {
                        const collection = this.#interactionComponent.getInteractionComponent("actionItems")
                        const items = await this.#interactionComponent.callContract({fulfiller: collection, type: "binding", name: "collectionItems"})
                        for (const item of items) {
                            await this.#interactionComponent.sendIntent({recipient: item, intentType: "refreshItem", intent: {}})
                        }
                        await this.#interactionComponent.sendIntent({recipient: this.#interactionComponent.getInteractionComponent("stateItem"), intentType: "refreshItem", intent: {}})
                    }}
                }},
            }
        }),
        
        UIdefinition: () => ({default: {
            innerShell: {
                parent: this, className: "BasicInteractionComponent", 
                style: [
                    {
                        when: {breakpoint: 'screen'},  
                        style: { display: "grid", gridTemplateAreas: '"header header header" "footer footer footer" "main main main"', backgroundColor: "#fcf6ce", border: "1px solid #b1b1b1", borderRadius: "7px", padding: "5px"}
                    },
                    {
                        when: {breakpoint: 'laptop'},  
                        style: { display: "grid", gridTemplateAreas: '"header header header" "footer footer footer" "main main main"', backgroundColor: "#fcf6ce", border: "1px solid #b1b1b1", borderRadius: "7px", padding: "5px"}
                    },
                    {
                        when: {breakpoint: 'mobile'},  
                        style: { display: "grid", gridTemplateAreas: '"header header header" "footer footer footer" "main main main"', backgroundColor: "#fcf6ce", border: "1px solid #b1b1b1", borderRadius: "7px", padding: "5px"}
                    },
                ], 
            },
            header: {
                parent: "innerShell", className: "BasicInteractionComponent", 
                style: [
                    {
                        when: {breakpoint: 'screen'},  
                        style: { display: "grid", gridArea: "header",  gridTemplateColumns: "25px auto 25px", backgroundColor: "transparent"}
                    },
                    {
                        when: {breakpoint: 'laptop'},  
                        style: { display: "grid", gridArea: "header",  gridTemplateColumns: "25px auto 25px", backgroundColor: "transparent"}
                    },
                    {
                        when: {breakpoint: 'mobile'},  
                        style: { display: "grid", gridArea: "header",  gridTemplateColumns: "25px auto 25px", backgroundColor: "transparent"}
                    },
                ], 
            },                
            title: {
                parent: 'header', className: 'TextElement',   
                style: [
                    {
                        when: {breakpoint: 'screen'},  
                        style: { display: "inline-block", gridArea: "1/2",  fontSize: "16px", fontWeight: "bold", marginLeft: "17px", placeSelf: "center left"}
                    },
                    {
                        when: {breakpoint: 'laptop'},  
                        style: { display: "inline-block", gridArea: "1/2", fontSize: "16px", fontWeight: "bold", marginLeft: "17px", placeSelf: "center left"}
                    },
                    {
                        when: {breakpoint: 'mobile'},  
                        style: { display: "inline-block", gridArea: "1/2", fontSize: "16px", fontWeight: "bold", marginLeft: "17px", placeSelf: "center left"}
                    },
                ],    
                contractFulfillment: {
                    binding: {value: async ()=>{return await this.#interactionComponent.data("label")}},
                },    
            },      
            icon: {
                parent: "header", className: "FabElement", 
                parameters: {tag: "span", innerHTML: '<span style="display:inline-block;background:#91ad00;color:white;border-radius:3px;width:25px;height:25px;line-height:25px;text-align:center;margin-right:10px;vertical-align:middle;font-size:16px">▶</span>',}, style: [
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
                        style: { display: "grid", gridArea: "main",  gridTemplateColumns: "minmax(0, 1fr)", backgroundColor: "transparent"}
                    },
                    {
                        when: {breakpoint: 'laptop'},  
                        style: { display: "grid", gridArea: "main",  gridTemplateColumns: "minmax(0, 1fr)", backgroundColor: "transparent"}
                    },
                    {
                        when: {breakpoint: 'mobile'},  
                        style: { display: "grid", gridArea: "main",  gridTemplateColumns: "minmax(0, 1fr)", backgroundColor: "transparent"}
                    },
                ], 
            },      
            separatorContent: {
                parent: "content", className: "BasicInteractionComponent", 
                style: [
                    {
                        when: {breakpoint: 'screen'},  
                        style: { display: "inline-block", gridArea: "1/1",  backgroundColor: "#b1b1b1", marginTop: "10px", marginBottom: "10px", height: "1px", width: "100%"}
                    },
                    {
                        when: {breakpoint: 'laptop'},  
                        style: { display: "inline-block", gridArea: "1/1",  backgroundColor: "#b1b1b1", marginTop: "10px", marginBottom: "10px", height: "1px", width: "100%"}
                    },
                    {
                        when: {breakpoint: 'mobile'},  
                        style: { display: "inline-block", gridArea: "1/1",  backgroundColor: "#b1b1b1", marginTop: "10px", marginBottom: "10px", height: "1px", width: "100%"}
                    },
                ], 
            },           
            footer: {
                parent: "innerShell", className: "BasicInteractionComponent", 
                style: [
                    {
                        when: {breakpoint: 'screen'},  
                        style: { display: "grid", gridArea: "footer", gridTemplateColumns: "minmax(0, 1fr) max-content minmax(0, 1fr)", backgroundColor: "transparent"}
                    },
                    {
                        when: {breakpoint: 'laptop'},  
                        style: { display: "grid", gridArea: "footer", gridTemplateColumns: "minmax(0, 1fr) max-content minmax(0, 1fr)", backgroundColor: "#fcf6ce"}
                    },
                    {
                        when: {breakpoint: 'mobile'},  
                        style: { display: "grid", gridArea: "footer", gridTemplateColumns: "minmax(0, 1fr) max-content minmax(0, 1fr)", backgroundColor: "#fcf6ce"}
                    },
                ], 
            },    
            separatorFooter: {
                parent: "footer", className: "BasicInteractionComponent", 
                style: [
                    {
                        when: {breakpoint: 'screen'},  
                        style: { display: "inline-block", gridArea: "1/2 / span 2 / span 1",  backgroundColor: "#b1b1b1", marginLeft: "10px", marginRight: "10px", width: "1px", height: "100%"}
                    },
                    {
                        when: {breakpoint: 'laptop'},  
                        style: { display: "inline-block", gridArea: "1/2 / span 2 / span 1",  backgroundColor: "#b1b1b1", marginLeft: "10px", marginRight: "10px", width: "1px", height: "100%"}
                    },
                    {
                        when: {breakpoint: 'mobile'},  
                        style: { display: "inline-block", gridArea: "1/2 / span 2 / span 1",  backgroundColor: "#b1b1b1", marginLeft: "10px", marginRight: "10px", width: "1px", height: "100%"}
                    },
                ], 
            },   
            actions: {
                parent: "footer", className: "BasicInteractionComponent", 
                style: [
                    {
                        when: {breakpoint: 'screen'},  
                        style: { display: "grid", gridArea: "2/1", backgroundColor: "transparent"}
                    },
                    {
                        when: {breakpoint: 'laptop'},  
                        style: { display: "grid", gridArea: "2/1", backgroundColor: "transparent"}
                    },
                    {
                        when: {breakpoint: 'mobile'},  
                        style: { display: "grid", gridArea: "2/1", backgroundColor: "transparent"}
                    },
                ], 
            }, 
            titleActions: {
                parent: 'footer', className: 'TextElement',   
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
                contractFulfillment: {binding: {value: async ()=>{return "Actions"}}},    
            },    
            titleState: {
                parent: 'footer', className: 'TextElement',   
                style: [
                    {
                        when: {breakpoint: 'screen'},  
                        style: { display: "inline-block", gridArea: "1/3",  fontSize: "15px", marginLeft: "0px", placeSelf: "start left"}
                    },
                    {
                        when: {breakpoint: 'laptop'},  
                        style: { display: "inline-block", gridArea: "1/3", fontSize: "15px", marginLeft: "0px", placeSelf: "start left"}
                    },
                    {
                        when: {breakpoint: 'mobile'},  
                        style: { display: "inline-block", gridArea: "1/3", fontSize: "15px", marginLeft: "0px", placeSelf: "start left"}
                    },
                ],    
                contractFulfillment: {binding: {value: async ()=>{return "State"}}},    
            },                  
            actionItems: {parent: "actions", className: "Collection",
                contractFulfillment: {
                    value: {className: "ActiveInactiveItem2", idField: "value"},
                    binding: {
                        items: async () => await this.#interactionComponent.data("actions"),
                        contractFulfillment: () => ({value: {}, binding: {
                            label: id => id,
                            backgroundColorActive: () => "#C7F000",
                            backgroundColorInactive: () => "#dddddd",
                            initiallyActive: async id => {
                                const isActionAvailable = await this.#interactionComponent.data("isActionAvailable")
                                return isActionAvailable(id)
                            },
                            clickRecipient: async () => ({domain: "kuinu.demo", className: (await this.#interactionComponent.data("workflow")) === "main" ? "MainWorkflowIC" : "WorkflowIC"})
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
            stateItem: {
                parent: "footer", className: "ActiveInactiveItem2", subscriptions: {outbound: ["refreshItem"]},
                contractFulfillment: {
                    value: {},
                    binding: {
                        label: async () => await this.#interactionComponent.data("currentState"),
                        backgroundColorActive: () => "#C7F000",
                        backgroundColorInactive: () => "#dddddd",
                        initiallyActive: () => true,
                        clickRecipient: () => null
                    },
                    callback: {}
                },
                style: [
                    {
                        when: {breakpoint: 'screen'},
                        style: {gridArea: "2/3", display: "grid"}
                    },
                    {
                        when: {breakpoint: 'laptop'},
                        style: {gridArea: "2/3", display: "grid"}
                    },
                    {
                        when: {breakpoint: 'mobile'},
                        style: {gridArea: "2/3", display: "grid"}
                    }
                ]
            },

        }})
    })


}
