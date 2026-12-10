import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class MainOrchIC extends InteractionComponent {
    static declaration = {
        layer: "MainOrchIC",
        semantics: {purpose: "Main orchestrator for pizza factory interactions"},
        intentContract: {
            inbound: {}, 
            outbound: {}
        }
    }

    #selected = 0
    #interactionComponent = this.defineInteractionComponent({
        layer: MainOrchIC.declaration.layer,
        intentMapping: () => ({inbound: Object.fromEntries(["getPizzaOptions", "getSelectedPizza", "selectPizza", "toggleFaubiTime", "clicked"].map(action => [action, [{action}]]))}),
        dataModel: () => ({}),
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
                        style: { display: "grid", gridTemplateAreas: '"header header header" "main main main" "footer footer footer"', backgroundColor: "#fcf6ce"}
                    },
                    {
                        when: {breakpoint: 'laptop'},  
                        style: { display: "grid", gridTemplateAreas: '"header header header" "main main main" "footer footer footer"'}
                    },
                ], 
            },
            header: {
                parent: "innerShell", className: "BasicInteractionComponent", 
                style: [
                    {
                        when: {breakpoint: 'screen'},  
                        style: { display: "grid", gridArea: "header",  gridTemplateColumns: "36px auto 36px", backgroundColor: "#ded7ad", padding: "10px"}
                    },
                    {
                        when: {breakpoint: 'laptop'},  
                        style: { display: "grid", gridArea: "header",  gridTemplateColumns: "36px auto 36px", backgroundColor: "#ded7ad", padding: "10px"}
                    },
                ], 
            },                
            title: {
                parent: 'header', className: 'TextElement',   
                style: [
                    {
                        when: {breakpoint: 'screen'},  
                        style: { display: "inline-block", gridArea: "1/2",  fontSize: "20px", marginLeft: "17px", placeSelf: "center left"}
                    },
                    {
                        when: {breakpoint: 'laptop'},  
                        style: { display: "inline-block", gridArea: "1/2", fontSize: "20px", marginLeft: "17px", placeSelf: "center left"}
                    },
                ],    
                contractFulfillment: {
                    binding: {value: async ()=>{return "Main Orchestrator"}}
                },    
            },      
            icon: {
                parent: "header", className: "FabElement", 
                parameters: {tag: "span", innerHTML: '<span style="display:inline-block;background:#91ad00;color:white;border-radius:6px;width:36px;height:36px;line-height:36px;text-align:center;margin-right:10px;vertical-align:middle;font-size:16px">▶</span>',}, style: [{when: {}, style: {fontSize: "18px", fontWeight: "bold", gridColumn: "1", gridRow: "1", minWidth: "0", overflowWrap: "anywhere"}}]
            },                         
            orchestratorProtocolCode: {
                parent: "header", className: "FabElement", 
                parameters: {tag: "span", innerHTML: "&lt;/&gt;"}, 
                events: [
                    {event: "click", function: async () => {await inspectProtocol(new URL("../orchestrators/PizzaFactoryOrchestrator.js", import.meta.url))}}
                ],
                style: [{when: {}, style: {gridArea: "1/3", display: "inline-flex", alignItems: "center", justifyContent: "center", width: "36px", height: "36px", boxSizing: "border-box", fontSize: "14px", cursor: "pointer", backgroundColor: "#383b38", color: "#ffffff", fontWeight: "bold", borderRadius: "6px", padding: "6px 10px"}}]
            },            
            footer: {
                parent: "innerShell", className: "BasicInteractionComponent", 
                style: [
                    {
                        when: {breakpoint: 'screen'},  
                        style: { display: "grid", gridArea: "footer", gridTemplateColumns: "auto fit-content", backgroundColor: "#fcf6ce", padding: "10px"}
                    },
                    {
                        when: {breakpoint: 'laptop'},  
                        style: { display: "grid", gridArea: "footer", gridTemplateColumns: "auto fit-content", backgroundColor: "#fcf6ce", padding: "10px"}
                    },
                ], 
            },    
            actions: {
                parent: "footer", className: "BasicInteractionComponent", 
                style: [
                    {
                        when: {breakpoint: 'screen'},  
                        style: { display: "grid", gridArea: "1/1 span 2", backgroundColor: "transparent"}
                    },
                    {
                        when: {breakpoint: 'laptop'},  
                        style: { display: "grid", gridArea: "1/1 span 2", backgroundColor: "transparent"}
                    },
                ], 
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
            lifecycle: {parent: "footer", gridArea: "1/2", className: "FabElement", parameters: {tag: "span", innerHTML: () => this.#paused ? "State · Paused" : "State · Started"}, style: [{when: {}, style: {gridColumn: "2", gridRow: "1", justifySelf: "end", fontSize: "14px", textAlign: "right", backgroundColor: "#dce3d0", padding: "8px 12px", borderRadius: "4px", fontWeight: "bold"}}]},        


        }})
    })

    #paused = false
    #message = ""    

}
