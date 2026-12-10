import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class WorkflowIC extends InteractionComponent {
    static declaration = {
        layer: "WorkflowIC",
        semantics: {purpose: "IC that represents an Orchestrator for visualisation purpose"},
        dataContract: {
            input: {
                value: {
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
            inbound: {}, 
            outbound: {}
        }
    }

    #options = [
        {value: "Margherita", semantics: "Vegetarian, tomato, mozzarella"},
        {value: "Diavola", semantics: "Spicy, salami"},
        {value: "Prosciutto", semantics: "Ham, mild"},
        {value: "Hawaii", semantics: "Ham, pineapple, sweet"}
    ]

    #selected = 0
    #interactionComponent = this.defineInteractionComponent({
        layer: WorkflowIC.declaration.layer,
        intentMapping: () => ({inbound: Object.fromEntries(["getPizzaOptions", "getSelectedPizza", "selectPizza", "toggleFaubiTime", "clicked"].map(action => [action, [{action}]]))}),
        dataModel: () => ({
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
                resolve: [{method: "derive", source: "stateMachine", modifier: stateMachine =>
                    Object.entries(stateMachine?.rules ?? {}).map(([state, rule]) => ({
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
        onInitialize: async () => {},
        stateMachine: () => ({
            defaultState: "Available",
            rules: {
                Available: {definition: {id: 0, priority: 0}, actions: {}},
                FaubiTime: {definition: {id: 1, priority: 0}, actions: {}}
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
                ],    
                contractFulfillment: {
                    binding: {value: async ()=>{return await this.#interactionComponent.data("label")}},
                },    
            },      
            icon: {
                parent: "header", className: "FabElement", 
                parameters: {tag: "span", innerHTML: '<span style="display:inline-block;background:#91ad00;color:white;border-radius:3px;width:25px;height:25px;line-height:25px;text-align:center;margin-right:10px;vertical-align:middle;font-size:16px">▶</span>',}, style: [{when: {}, style: {fontSize: "18px", fontWeight: "bold", gridColumn: "1", gridRow: "1", minWidth: "0", overflowWrap: "anywhere"}}]
            },                         
            orchestratorProtocolCode: {
                parent: "header", className: "FabElement", 
                parameters: {tag: "span", innerHTML: "&lt;/&gt;"}, 
                events: [
                    {event: "click", function: async () => {await inspectProtocol(new URL("../orchestrators/PizzaFactoryOrchestrator.js", import.meta.url))}}
                ],
                style: [{when: {}, style: {gridArea: "1/3", display: "inline-flex", alignItems: "center", justifyContent: "center", width: "25px", height: "25px", boxSizing: "border-box", fontSize: "14px", cursor: "pointer", backgroundColor: "#383b38", color: "#ffffff", fontWeight: "bold", borderRadius: "6px", padding: "6px 10px"}}]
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
                ], 
            },         
            content: {
                parent: "innerShell", className: "BasicInteractionComponent", 
                style: [
                    {
                        when: {breakpoint: 'screen'},  
                        style: { display: "grid", gridArea: "main",  gridTemplateColumns: "fit-content", backgroundColor: "transparent"}
                    },
                    {
                        when: {breakpoint: 'laptop'},  
                        style: { display: "grid", gridArea: "main",  gridTemplateColumns: "fit-content", backgroundColor: "transparent"}
                    },
                ], 
            },      
            separatorContent: {
                parent: "content", className: "BasicInteractionComponent", 
                style: [
                    {
                        when: {breakpoint: 'screen'},  
                        style: { display: "inline-block", gridArea: "2/1 / span 1 / span 3",  backgroundColor: "#b1b1b1", marginTop: "10px", marginBottom: "10px", height: "1px", width: "100%"}
                    },
                    {
                        when: {breakpoint: 'laptop'},  
                        style: { display: "inline-block", gridArea: "2/1 / span 1 / span 3",  backgroundColor: "#b1b1b1", marginTop: "10px", marginBottom: "10px", height: "1px", width: "100%"}
                    },
                ], 
            },           
            footer: {
                parent: "innerShell", className: "BasicInteractionComponent", 
                style: [
                    {
                        when: {breakpoint: 'screen'},  
                        style: { display: "grid", gridArea: "footer", gridTemplateColumns: "auto max-content auto", backgroundColor: "transparent"}
                    },
                    {
                        when: {breakpoint: 'laptop'},  
                        style: { display: "grid", gridArea: "footer", gridTemplateColumns: "36px auto 36px", backgroundColor: "#fcf6ce"}
                    },
                ], 
            },    
            separatorFooter: {
                parent: "footer", className: "BasicInteractionComponent", 
                style: [
                    {
                        when: {breakpoint: 'screen'},  
                        style: { display: "inline-block", gridArea: "1/2",  backgroundColor: "#b1b1b1", marginLeft: "10px", marginRight: "10px", width: "1px", height: "100%"}
                    },
                    {
                        when: {breakpoint: 'laptop'},  
                        style: { display: "inline-block", gridArea: "1/2",  backgroundColor: "#b1b1b1", marginLeft: "10px", marginRight: "10px", width: "1px", height: "100%"}
                    },
                ], 
            },   
            actions: {
                parent: "footer", className: "BasicInteractionComponent", 
                style: [
                    {
                        when: {breakpoint: 'screen'},  
                        style: { display: "grid", gridArea: "1/1 span 1 / span 2", backgroundColor: "transparent"}
                    },
                    {
                        when: {breakpoint: 'laptop'},  
                        style: { display: "grid", gridArea: "1/1 span 1 / span 2", backgroundColor: "transparent"}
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
                ],    
                contractFulfillment: {binding: {value: async ()=>{return "State"}}},    
            },                  
            ...Object.fromEntries(["pause", "resume"].map(id => [id, {
                parent: "actions", className: "FabElement", parameters: {tag: "span", innerHTML: id === "pause" ? "Pause" : "Resume"},
                events: [{event: "click", function: async () => {
                    if (this.#paused !== (id === "resume")) return
                    const response = await this.#interactionComponent.intent2Owner({type: id, intent: {}})
                    const feedback = formatIntentFeedback(id, response)
                    if (feedback) {
                        this.#message = feedback
                        await this.#interactionComponent.refreshInteractionComponent("message")
                    }
                }}],
                style: [{when: {}, style: {padding: "8px 12px", fontSize: "14px", maxWidth: "150px", textAlign: "center", cursor: "pointer", borderRadius: "8px", backgroundColor: () => this.#paused === (id === "resume") ? "#C7F000" : "#dddddd"}}]
            }])),    
            actionItems: {parent: "actions", className: "Collection",
                contractFulfillment: {
                    value: {className: "ActiveInactiveItem", idField: "value"},
                    binding: {
                        items: () => this.#options,
                        contractFulfillment: () => ({value: {}, binding: {
                            label: id => id,
                            backgroundColorActive: () => "#C7F000",
                            backgroundColorInactive: () => "#FFFFFF",
                            initiallyActive: id => id === this.#options[this.#selected].value,
                            clickRecipient: () => ({className: "PizzaSelector", domain: "kuinu.demo"})
                        }, callback: {}})
                    }, callback: {}
                },
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: "grid", width: "100%"}}))
            },

        }})
    })

    #paused = false
    #message = ""    

}
