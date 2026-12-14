import { PizzaFactoryOrchestrator } from "../orchestrators/PizzaFactoryOrchestrator.js"
import { SupplierOrchestrator } from "../orchestrators/SupplierOrchestrator.js"
import { ConsumerOrchestrator } from "../orchestrators/ConsumerOrchestrator.js"
import { InteractionComponent } from "kuinu/InteractionComponent.js"
import { inspectProtocol } from "../inspectProtocol.js"
import { formatIntentFeedback } from "../formatIntentFeedback.js"

export class PizzaFactoryPage extends InteractionComponent {

    static declaration = {

        
        identity: {id: "PizzaFactoryPage", name: "PizzaFactoryPage", type: "InteractionComponent"},
        
        semantics: {description: "Presents manual and agentic workflow controls and relays workflow actions.",  purpose: "Start independent pizza factory workflows"},
        relations: {represents: ["kuinu.demo.pizzaFactory:pizzaFactory"]},

        layer: {
            dataContract: {
    
                input: {
                    value: {
                        embedded: {dataType: "boolean", defaultValue: false},
                        stateMachineMain: {dataType: 'object', defaultValue: null},
                        stateMachineSupplier: {dataType: 'object', defaultValue: null},
                        stateMachineConsumer: {dataType: 'object', defaultValue: null},
                    }, 
                    binding: {}, 
                    callback: {
                        stateMain: {dataType: 'function', defaultValue: null},
                        stateSupplier: {dataType: 'function', defaultValue: null},
                        stateConsumer: {dataType: 'function', defaultValue: null},
                    }},
    
                output: {
                    value: {}, 
                    binding: {}, 
                    callback: {}
                }
            },
    
            settingsContract: {},
            
            intentContract: {
                inbound: {
                    workflowAction: {result: {dataType: "object"}},
                    promptSubmitted: {}, 
                    showFactoryStatus: {},
                    setEmbedded: {parameters: {embedded: {dataType: "boolean"}}}
                }, 
                outbound: {
                    workflowAction: {result: {dataType: "object"}},
                    refreshWorkflow: {}, refreshChildren: {}, visualAction: {result: {dataType: "object"}}, deliveryCompleted: {result: {dataType: "object"}}, deliveryCancelled: {},
                    start: {}, deliveryAttempt: {result: {dataType: "boolean"}},
                    showAgentResponse: {}, 
                    getFactoryState: {result: {dataType: "object"}}, getCurrentPizza: {result: {dataType: "object"}}, 
                    createPizza: {result: {dataType: "object"}}, 
                    bakePizza: {result: {dataType: "object"}}, 
                    feedConsumer: {result: {dataType: "object"}},
                    startSupplier: {}, 
                    startConsumer: {}, 
                    pause: {}, 
                    resume: {}
                }},
            intentMapping: {inbound: {workflowAction: [{action: "workflowAction"}], promptSubmitted: [{action: "promptSubmitted"}], showFactoryStatus: [{action: "showFactoryStatus"}], setEmbedded: [{action: "setEmbedded"}]}},
            dataModel: {
                stateMachineMain: {
                    dataType: 'object',defaultValue: null,
                    resolve: [{method: 'value', source: 'stateMachineMain'}],            
                },  
                stateMachineSupplier: {
                    dataType: 'object',defaultValue: null,
                    resolve: [{method: 'value', source: 'stateMachineSupplier'}],            
                }, 
                stateMachineConsumer: {
                    dataType: 'object',defaultValue: null,
                    resolve: [{method: 'value', source: 'stateMachineConsumer'}],            
                },    
                stateMain: {
                    dataType: 'function',defaultValue: null,
                    resolve: [{method: 'callback', source: 'stateMain'}],            
                },  
                stateSupplier: {
                    dataType: 'function',defaultValue: null,
                    resolve: [{method: 'callback', source: 'stateSupplier'}],            
                }, 
                stateConsumer: {
                    dataType: 'function',defaultValue: null,
                    resolve: [{method: 'callback', source: 'stateConsumer'}],            
                },                             
            },
            stateMachine: {defaultState: "Default", rules: {Default: {definition: {id: 0, priority: 0}, actions: {
                workflowAction: {action: "workflowAction"},
                promptSubmitted: {action: "promptSubmitted"},
                showFactoryStatus: {action: "showFactoryStatus"},
                setEmbedded: {action: "setEmbedded"}
            }}}},
            ownership: {children: ["kuinu.demo.agent.PromptComponent","kuinu.demo.agent.AgentResponseComponent","kuinu.demo.pizzaFactory.MainWorkflowIC"]}
        }
    }
    async #visualAction(workflow, action, args = {}) {
        const response = await this.#interactionComponent.sendIntent({recipient: this.#interactionComponent.getInteractionComponent("mainWorkflow"), targetLayer: "MainWorkflowIC", intentType: "visualAction", intent: {workflow, action, args}})
        let result = response
        while (result?.outcome === "executed" && result.result?.outcome) result = result.result
        if (result?.outcome !== "executed") throw new Error("PizzaFactory | visual action failed: " + action)
        return result
    }
    async #executeWorkflow(workflow, action, requestedArgs = {}) {
                const mainWorkflow = this.#interactionComponent.getInteractionComponent("mainWorkflow")
                const args = requestedArgs.variety ? requestedArgs : workflow === "supplier" && action === "createPizza" ? {variety: await this.#interactionComponent.callContract({fulfiller: mainWorkflow, type: "binding", name: "selectedPizza", layer: "MainWorkflowIC"})} : {}
                let response
                if (workflow === "main" && ["start", "pause", "resume", "deliveryAttempt"].includes(action)) {
                    response = await this.#interactionComponent.intent2Owner({type: action, intent: {}})
                } else {
                    response = await this.#interactionComponent.intent2Owner({type: "workflowAction", intent: {workflow, action, args}})
                }
                if (response?.outcome === "executed" && response.result?.outcome === "executed") {
                    if (workflow === "supplier" && action === "createPizza") await this.#visualAction("supplier", "showRawPizza")
                    if (workflow === "supplier" && action === "bakePizza") await this.#visualAction("supplier", "showBakedPizza")
                    if (workflow === "consumer" && action === "eatingCompleted") await this.#visualAction("consumer", "showIdle")
                    if (workflow === "supplier" && action === "initializeDelivery" && response.result.result === true) {
                        try {
                            const anchors = await this.#interactionComponent.callContract({fulfiller: mainWorkflow, type: "binding", name: "flightAnchors", layer: "MainWorkflowIC"})
                            await this.#visualAction("supplier", "flyPizza", {...anchors, duration: 1200})
                            const completion = await this.#interactionComponent.intent2Owner({type: "deliveryCompleted", intent: {}})
                            if (completion.outcome !== "executed" || completion.result?.accepted !== true) throw new Error("PizzaFactory | delivery completion rejected")
                            await this.#visualAction("supplier", "flightCompleted")
                            await this.#visualAction("consumer", "startEating", {pizza: completion.result.pizza})
                        } catch (error) {
                            await this.#interactionComponent.intent2Owner({type: "deliveryCancelled", intent: {}})
                            throw error
                        }
                    }
                }
                await this.#interactionComponent.sendIntent({recipient: mainWorkflow, targetLayer: "ComponentVisualization", intentType: "refreshWorkflow", intent: {}})
                await this.#interactionComponent.sendIntent({recipient: mainWorkflow, targetLayer: "MainWorkflowIC", intentType: "refreshChildren", intent: {}})
                return response
            }
    #paused = false
    #embedded = false
    #message = ""
    #interactionComponent = this.defineInteractionComponent({
        layer: PizzaFactoryPage.declaration.identity.id,
        actions: {
            workflowAction: async ({workflow, action}) => await this.#executeWorkflow(workflow, action),
            promptSubmitted: async ({prompt}) => await this.#interpret(prompt),
            setEmbedded: async ({embedded}) => {
                this.#embedded = embedded
                for (const id of ["shell", "eyebrow", "title", "intro"]) {
                    await this.#interactionComponent.refreshInteractionComponent(id)
                }
            },
            showFactoryStatus: async ({state, message, supplierStarted, consumerStarted}) => {
                this.#paused = state === "Paused"
                this.#message = message
                if (message === "Pizza delivered!") this.#animateDelivery()
                for (const id of ["lifecycle", "pause", "resume", "message"]) await this.#interactionComponent.refreshInteractionComponent(id)
            }
        },
        UIdefinition: () => ({
            default: this.id === "FactoryFooter" ? this.#footerPanel() : this.id === "AgentPanel" ? this.#agentPanel() : this.id === "SupplierPreview" || this.id === "ConsumerPreview" ? this.#preview() : {
            shell: {
                parent: this, className: "BasicInteractionComponent", 
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                    when: {breakpoint}, style: {display: "grid", gridTemplateColumns: breakpoint === "mobile" ? "minmax(0, 1fr)" : "minmax(0, 1fr) minmax(0, 1fr)", gap: "12px", padding: this.#embedded ? "0" : breakpoint === "mobile" ? "12px" : "40px", width: "100%", maxWidth: "100%", minWidth: "0", boxSizing: "border-box", margin: "auto", alignItems: "start",
                    gridTemplateAreas: this.#embedded
                        ? breakpoint === "mobile" ? '"prompt" "response" "mainOrchIC"' : '"prompt response" "mainOrchIC mainOrchIC"'
                        : breakpoint === "mobile" ? '"eyebrow" "title" "intro" "prompt" "response" "mainOrchIC"' : '"eyebrow eyebrow" "title title" "intro intro" "prompt response" "mainOrchIC mainOrchIC"'}}))
            },
            eyebrow: {
                parent: "shell", className: "FabElement", 
                parameters: {tag: "span", innerHTML: "DEMO 01 - AGENTIC VS UI INTERACTION"},
                    style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: () => this.#embedded ? "none" : "block", gridArea: "eyebrow", color: "#68724c", fontSize: "12px", letterSpacing: "2px", margin: "6px"}}))
                },
            title: {
                parent: "shell", className: "FabElement",
                parameters: {tag: "span", innerHTML: 'One protocol. Multiple ways to interact.<span class="kuinu-title-accent" aria-hidden="true"></span>'}, 
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: () => this.#embedded ? "none" : "block", gridArea: "title", fontFamily: "var(--kuinu-page-font)", fontSize: "var(--kuinu-page-title-size)", fontWeight: "700", margin: "6px", color: "var(--kuinu-page-heading-color)"}}))
            },
            intro: {
                parent: "shell", className: "FabElement", 
                parameters: {tag: "span", innerHTML: "Explore how humans and AI agents interact with the same deterministic components."}, 
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: () => this.#embedded ? "none" : "block", gridArea: "intro", fontFamily: "var(--kuinu-page-font)", fontSize: "var(--kuinu-page-flow-size)", color: "var(--kuinu-page-flow-color)", margin: "0 6px 18px"}}))
            },      
            prompt: {
                parent: "shell", className: "PromptComponent", domain: "kuinu.demo.agent", contractFulfillment: {value: {heading: "Ask the factory agent", compact: true, fillHeight: false, guidance: "Ask about factory state or request a workflow action."}, binding: {}, callback: {}},
                style: [{when: {}, style: {gridArea: "prompt", minWidth: "0"}}]
            },
            agentResponse: {
                parent: "shell", className: "AgentResponseComponent", domain: "kuinu.demo.agent", contractFulfillment: {value: {compact: true, fillHeight: false, heading: "Factory agent response", initialMessage: "Ask me about the factory state or how to produce a pizza."}},
                subscriptions: {outbound: ["showAgentResponse"]},
                style: [{when: {}, style: {gridArea: "response", minWidth: "0"}}]
            },
            mainWorkflow: {
                parent: "shell", className: "MainWorkflowIC", subscriptions: {outbound: [{intentType: "refreshWorkflow", targetLayer: "ComponentVisualization"}, {intentType: "refreshChildren", targetLayer: "MainWorkflowIC"}, {intentType: "visualAction", targetLayer: "MainWorkflowIC"}]},
                style: [
                    {
                        when: {breakpoint: 'screen'},
                        style: {display: "grid", gridArea: "mainOrchIC", width: "fit-content", maxWidth: "100%", justifySelf: "start"}
                    },
                    {
                        when: {breakpoint: 'laptop'},
                        style: {display: "grid", gridArea: "mainOrchIC", width: "fit-content", maxWidth: "100%", justifySelf: "start"}
                    },
                    {
                        when: {breakpoint: 'mobile'},
                        style: {display: "grid", gridArea: "mainOrchIC", width: "fit-content", maxWidth: "100%", justifySelf: "start"}
                    }
                ],
                contractFulfillment: {
                    layerContracts: {
                        ComponentVisualization: {
                            value: {
                                workflow: "main", componentClass: "MainWorkflowIC", backgroundColor: "#fcf6ce", icon: "▶", iconColor: "#91ad00", protocolSource: "../orchestrators/PizzaFactoryOrchestrator.js", label: "Main Orchestrator",
                                stateMachine: this.#interactionComponent.data("stateMachineMain")
                            },
                            binding: {},
                            callback: {
                                executeAction: () => null,
                                currentState: async () => {
                                    const resolveCallback = await this.#interactionComponent.data("stateMain")
                                    const callback = await resolveCallback()
                                    return await callback()
                                }
                            }
                        },
                        MainWorkflowIC: {
                            value: {
                                stateMachineSupplier: this.#interactionComponent.data("stateMachineSupplier"),
                                stateMachineConsumer: this.#interactionComponent.data("stateMachineConsumer")
                            },
                            binding: {},
                            callback: {
                                stateSupplier: async () => {
                                    const resolveCallback = await this.#interactionComponent.data("stateSupplier")
                                    const callback = await resolveCallback()
                                    return await callback()
                                },
                                stateConsumer: async () => {
                                    const resolveCallback = await this.#interactionComponent.data("stateConsumer")
                                    const callback = await resolveCallback()
                                    return await callback()
                                }
                            }
                        }
                    }
                }
            },
/*             sectionLabel: {
                parent: "shell", className: "FabElement", 
                parameters: {tag: "span", innerHTML: "01 / VISUAL WORKFLOW CONTROL"}, 
                style: [{when: {}, style: {fontSize: "12px", letterSpacing: "1.5px", color: "#68724c"}}]
            }, */
/*             title2: {
                parent: "orchestratorHeader", className: "FabElement", 
                parameters: {tag: "span", innerHTML: '<span style="display:inline-block;background:#91ad00;color:white;border-radius:6px;width:30px;height:30px;line-height:30px;text-align:center;margin-right:10px;vertical-align:middle;font-size:16px">▶</span> Main Orchestrator',}, style: [{when: {}, style: {fontSize: "18px", fontWeight: "bold", gridColumn: "1", gridRow: "1", minWidth: "0", overflowWrap: "anywhere"}}]
            },
            intro2: {
                parent: "shell", className: "FabElement", 
                parameters: {tag: "span", innerHTML: "An unnecessarily sophisticated architecture for a very simple appetite."}
            }, */

        }})
    })
    #animateDelivery() {
        const source = document.querySelector('[data-pizza-flight-source]')
        const target = document.querySelector('[data-pizza-flight-target]')
        if (!source || !target) return
        const from = source.getBoundingClientRect()
        const to = target.getBoundingClientRect()
        const pizza = document.createElement("span")
        pizza.innerHTML = '<svg viewBox="0 0 140 140" width="66" height="66" aria-hidden="true"><circle cx="70" cy="70" r="65" fill="#c78b42" stroke="#292923" stroke-width="3"/><circle cx="70" cy="70" r="55" fill="#efb94c" stroke="#292923" stroke-width="1.5"/><g fill="#b84b38" stroke="#292923" stroke-width="1.5"><circle cx="43" cy="42" r="10"/><circle cx="92" cy="39" r="9"/><circle cx="70" cy="70" r="10"/><circle cx="39" cy="88" r="9"/><circle cx="98" cy="91" r="10"/><circle cx="70" cy="111" r="8"/></g></svg>'
        pizza.style.cssText = "position:fixed;pointer-events:none;z-index:9999;width:66px;height:66px;line-height:1;left:" + (from.left + from.width / 2 - 33) + "px;top:" + (from.top + from.height / 2 - 33) + "px"
        document.body.append(pizza)
        const dx = to.left + to.width / 2 - from.left - from.width / 2
        const dy = to.top + to.height / 2 - from.top - from.height / 2
        const animation = pizza.animate([
            {transform: "translate(0,0) rotate(0deg)"},
            {transform: "translate(" + dx / 2 + "px," + (dy / 2 - 100) + "px) rotate(180deg)"},
            {transform: "translate(" + dx + "px," + dy + "px) rotate(360deg) scale(.25)"}
        ], {duration: 1500, easing: "ease-in-out"})
        animation.finished.then(() => pizza.remove(), () => pizza.remove())
    }
    #footerPanel() {
        return {
            shell: {parent: this, className: "BasicInteractionComponent", style: [{when: {}, style: {display: "grid", gap: "8px", minWidth: "0"}}]},
            footer: {parent: "shell", className: "BasicInteractionComponent", style: [{when: {}, style: {display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", alignItems: "start", gap: "10px", borderTop: "1px solid #d4cbb9", paddingTop: "12px"}}]},
            actions: {parent: "footer", className: "BasicInteractionComponent", style: [{when: {}, style: {display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px", gridColumn: "1", gridRow: "1", minWidth: "0"}}]},
            lifecycle: {parent: "footer", className: "FabElement", parameters: {tag: "span", innerHTML: () => this.#paused ? "State · Paused" : "State · Started"}, style: [{when: {}, style: {gridColumn: "2", gridRow: "1", justifySelf: "end", fontSize: "14px", textAlign: "right", backgroundColor: "#dce3d0", padding: "8px 12px", borderRadius: "4px", fontWeight: "bold"}}]},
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
            message: {parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: () => this.#message}, style: [{when: {}, style: {color: "#59452c", fontWeight: "bold"}}]},
        }
    }
    #agentPanel() {
        return {
            shell: {parent: this, className: "BasicInteractionComponent", style: [{when: {}, style: {display: "grid", gap: "12px", padding: "16px", borderRadius: "18px", backgroundColor: "#F4EFE4", minWidth: "0"}}]},
            sectionLabel: {parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: "02 / AGENTIC WORKFLOW CONTROL"}, style: [{when: {}, style: {fontSize: "12px", letterSpacing: "1.5px", color: "#68724c"}}]},
            prompt: {parent: "shell", className: "PromptComponent", domain: "kuinu.demo.agent", contractFulfillment: {value: {heading: "Ask the factory agent", compact: true, fillHeight: false, guidance: "Ask about factory state or request a workflow action."}, binding: {}, callback: {}}},
            agentResponse: {parent: "shell", className: "AgentResponseComponent", domain: "kuinu.demo.agent", contractFulfillment: {value: {compact: true, fillHeight: false, heading: "Factory agent response", initialMessage: "Ask me about the factory state or how to produce a pizza."}}, subscriptions: {outbound: ["showAgentResponse"]}},
        }
    }
    #preview() {
        const supplier = this.id === "SupplierPreview"
        const action = supplier ? "startSupplier" : "startConsumer"
        const name = supplier ? "SupplierOrchestrator" : "ConsumerOrchestrator"
        return {
            shell: {parent: this, className: "BasicInteractionComponent", style: [{when: {}, style: {display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", alignItems: "center", gap: "10px", padding: "14px", border: "1px solid #d4cbb9", borderRadius: "12px", backgroundColor: "#F4EFE4"}}]},
            title: {parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: '<span style="display:inline-block;background:#91ad00;color:white;border-radius:6px;width:30px;height:30px;line-height:30px;text-align:center;margin-right:10px;vertical-align:middle;font-size:16px">▶</span> ' + (supplier ? "Supplier Orchestrator" : "Consumer Orchestrator")}, style: [{when: {}, style: {flex: "1", fontWeight: "bold", fontSize: "18px", gridColumn: "1", gridRow: "1", minWidth: "0", overflowWrap: "anywhere"}}]},
            protocol: {parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: "&lt;/&gt;"}, events: [{event: "click", function: async () => await inspectProtocol(new URL("../orchestrators/" + name + ".js", import.meta.url))}], style: [{when: {}, style: {cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", gridColumn: "2", gridRow: "1", width: "36px", height: "30px", boxSizing: "border-box", fontSize: "14px", borderRadius: "6px", backgroundColor: "#383b38", color: "#ffffff", fontWeight: "bold"}}]},
            previewFeedback: {parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: () => this.#message}, style: [{when: {}, style: {gridColumn: "1 / -1", fontSize: "14px", color: "#59452c"}}]},
            start: {parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: "Start"}, events: [{event: "click", function: async () => {
                if (this.#startingPreview) return
                this.#startingPreview = true
                try {
                    const response = await this.#interactionComponent.intent2Owner({type: action, intent: {}})
                    const feedback = formatIntentFeedback(action, response)
                    if (feedback) {
                        this.#message = feedback
                        await this.#interactionComponent.refreshInteractionComponent("previewFeedback")
                    }
                }
                finally {this.#startingPreview = false}
            }}], style: [{when: {}, style: {cursor: "pointer", gridColumn: "1", gridRow: "2", justifySelf: "start", fontSize: "14px", padding: "8px 12px", maxWidth: "150px", borderRadius: "8px", backgroundColor: "#C7F000"}}]}
        }
    }
    #startingPreview = false
    #agentBusy = false
    async #interpret(prompt) {
        if (this.#agentBusy || typeof prompt !== "string" || !prompt.trim()) return
        this.#agentBusy = true
        const capabilities = new Map()
        for (const [workflow, declaration] of [["main", PizzaFactoryOrchestrator.declaration], ["supplier", SupplierOrchestrator.declaration], ["consumer", ConsumerOrchestrator.declaration]]) {
            for (const [action, contract] of Object.entries(declaration.intentContract.inbound)) {
                if (contract.agent?.exposed !== true) continue
                capabilities.set(workflow + "_" + action, {workflow, action, contract})
            }
        }
        const tools = Array.from(capabilities, ([name, {contract}]) => ({
            type: "function", name, description: contract.semantics, strict: true,
            parameters: {type: "object", properties: Object.fromEntries(Object.entries(contract.parameters ?? {}).map(([name, parameter]) => [name, {type: parameter.dataType, ...(parameter.enum ? {enum: parameter.enum} : {})}])), required: Object.keys(contract.parameters ?? {}), additionalProperties: false}
        }))
        const input = [{role: "user", content: prompt}]
        const showMessage = async message => await this.#interactionComponent.sendIntent({
            recipient: this.#interactionComponent.getInteractionComponent("agentResponse"),
            intentType: "showAgentResponse", intent: {message}
        })
        try {
            await showMessage("Thinking...")
            const toolHistory = []
            for (let round = 0; round < 20; round++) {
                const http = await fetch(new URL("../../agent/apis/agent.php", import.meta.url), {
                    method: "POST", headers: {"Content-Type": "application/json"},
                    body: JSON.stringify({demo: "pizzaFactory", input, tools})
                })
                const response = await http.json()
                if (!http.ok) throw new Error(response.error ?? "Agent request failed")
                if (response.status !== "completed" || !Array.isArray(response.output)) throw new Error("Incomplete agent response")
                input.push(...response.output)
                const calls = response.output.filter(item => item.type === "function_call")
                if (!calls.length) {
                    const message = response.output.filter(item => item.type === "message").flatMap(item => item.content ?? []).map(item => item.text ?? item.refusal ?? "").join("\n")
                    await showMessage(message || "No text response received.")
                    return
                }
                for (const call of calls) {
                    const capability = capabilities.get(call.name)
                    if (!capability) throw new Error("Unknown agent tool")
                    const args = JSON.parse(call.arguments)
                    const parameters = capability.contract.parameters ?? {}
                    if (Object.keys(args).length !== Object.keys(parameters).length || Object.entries(parameters).some(([name, parameter]) => typeof args[name] !== parameter.dataType || (parameter.enum && !parameter.enum.includes(args[name])))) throw new Error("Unexpected tool arguments")
                    const result = capability.contract.agent.query
                        ? await this.#interactionComponent.intent2Owner({type: capability.action, intent: args})
                        : await this.#executeWorkflow(capability.workflow, capability.action, args)
                    const serializedResult = JSON.stringify(result ?? null)
                    const signature = JSON.stringify([call.name, args, serializedResult])
                    toolHistory.push(signature)
                    console.debug("Kuinu agent tool", call.name, args, result)
                    if (toolHistory.filter(previous => previous === signature).length >= 3) throw new Error("Agent repeated the same tool and response three times: " + call.name + " — " + serializedResult.slice(0, 500))
                    input.push({type: "function_call_output", call_id: call.call_id, output: JSON.stringify(result ?? {outcome: "unknown", message: "No intent response received"})})
                }
            }
            throw new Error("Agent reached its 20-round tool-call limit. Last tool: " + (toolHistory.at(-1) ?? "none").slice(0, 500))
        } catch (error) {
            await showMessage("Agent error: " + error.message)
        } finally {
            this.#agentBusy = false
        }
    }
}
