import { InteractionComponent } from "kuinu/InteractionComponent.js"

/**
 * Read-only Runtime Explorer composition.
 * The page owns its ICs; the orchestrator alone obtains authorized semantic data.
 */
export class ExplorerPageIC extends InteractionComponent {
    static declaration = {
        identity: {
            id: "ExplorerPageIC",
            name: "Explorer Page IC",
            type: "InteractionComponent"
        },

        semantics: {
            "purpose": "Compose authorized runtime graph, controls, inspector and semantic query interface",
            "description": "Composes controls, graph, inspector and prompt; distributes projections and relays selection and query requests.",
            "userGoal": "Explore architecture through a coordinated interface.",
            "guidance": "The owner obtains authorized evidence; external AI tools are not enabled here."
        },
        relations: {represents: ["kuinu.runtimeExplorer:runtimeExploration"],},

        layer: {
            ownership: {children: ["kuinu.runtimeExplorer.GraphControlsIC","kuinu.runtimeExplorer.RuntimeGraphIC","kuinu.runtimeExplorer.NodeInspectorIC","kuinu.demo.agent.PromptComponent","kuinu.demo.agent.AgentResponseComponent"]},

            intentContract: {
                inbound: {
                    applyView: {}, applyDetails: {}, applyAgentResult: {},
                    changeView: {}, inspectNeighbor: {}, selectionChanged: {}, refreshRequested: {}, promptSubmitted: {}
                },
                outbound: {refreshRequested: {}, inspectRequested: {}, promptSubmitted: {},
                    applyProjection: {}, applySearchIndex: {}, showDetails: {}, setView: {}, highlightReferences: {}, showAgentResponse: {}}
            },

            intentMapping: ({
                inbound: {
                    applyView: [{action: "applyView"}],
                    applyDetails: [{action: "applyDetails"}],
                    applyAgentResult: [{action: "applyAgentResult"}],
                    changeView: [{action: "changeView"}],
                    inspectNeighbor: [{action:"inspectNeighbor"}],
                    selectionChanged: [{action: "selectionChanged"}],
                    refreshRequested: [{action: "refreshRequested"}],
                    promptSubmitted: [{action: "promptSubmitted"}]
                }
            }),

            dataModel: ({}),

            stateMachine: ({
                defaultState: "Available",

                rules: {Available: {
                    definition: {id: 0, priority: -1},
                    actions: {
                        applyView: {action: "Available_applyView"},
                        applyDetails: {action: "Available_applyDetails"},
                        applyAgentResult: {action: "Available_applyAgentResult"},
                        changeView: {action: "Available_changeView"},
                        inspectNeighbor: {action: "Available_inspectNeighbor"},
                        selectionChanged: {action: "Available_selectionChanged"},
                        refreshRequested: {action: "Available_refreshRequested"},
                        promptSubmitted: {action: "Available_promptSubmitted"}
                    }
                }}
            })
        }
    }

    #snapshot = {nodes: [], edges: [], limitations: []}
    #status = "loading"
    #selected = null
    #mode = "live"
    #trace = []
    #interactionComponent = this.defineInteractionComponent({
        layer: ExplorerPageIC.declaration.identity.id,

        UIdefinition: () => ({default: {
            shell: {parent: this, className: "BasicInteractionComponent",
                style: [{when: {}, style: {display: "grid", gap: "0px", boxSizing: "border-box",
                    padding: "12px", width: "100%", minWidth: "0", height: "calc(100dvh - 65px)", minHeight: "0", gridTemplateRows: "auto auto minmax(0, 1fr)", gridTemplateColumns: "minmax(0, 1fr)", rowGap: "0px", overflow: "hidden"}}]},
            top: {parent: "shell", className: "BasicInteractionComponent", style: ["screen","laptop","mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: "grid", gridTemplateColumns: breakpoint === "screen" ? "minmax(0, 1.4fr) minmax(0, 1fr) minmax(0, 1fr)" : "minmax(0, 1fr)", gap: "16px", alignItems: "end", paddingBottom: "10px", minWidth: "0", maxHeight: "40vh", overflowY: "auto"}}))},
            introduction: {parent: "top", className: "BasicInteractionComponent", style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: "flex", flexDirection: "column", minWidth: "0", alignSelf: "start", paddingBottom: breakpoint === "screen" ? "60px" : "0"}}))},
            title: {parent: "introduction", className: "FabElement",
                parameters: {tag: "span", innerHTML: 'Kuinu Runtime Explorer<span class="kuinu-title-accent" aria-hidden="true"></span>'},
                style: [{when: {}, style: {display: "block", fontFamily: "var(--kuinu-page-font)", fontWeight: "700", fontSize: "var(--kuinu-page-title-size)", paddingTop: "14px", margin: "0", color: "var(--kuinu-page-heading-color)"}}]},
            description: {parent: "introduction", className: "FabElement",
                parameters: {tag: "span", innerHTML:
                    "A read-only, authorization-filtered view. Not all runtime evidence is available."},
                style: [{when: {}, style: {fontSize: "14px", color: "#485046", marginBottom: "16px"}}]},
            controls: {parent: "shell", className: "GraphControlsIC", domain: "kuinu.runtimeExplorer", subscriptions: {outbound: ["applySearchIndex"]}, style: [{when: {}, style: {padding: "0", margin: "0", width: "100%", minWidth: "0"}}]},
            status: {parent: "introduction", className: "FabElement",
                parameters: {tag: "span", innerHTML: () => this.#escape(
                    this.#status + " · " + this.#snapshot.nodes.length +
                    " authorized nodes · " + this.#snapshot.edges.length + " typed relationships")},
                style: [{when: {}, style: {display: "block", fontSize: "12px", color: "#596158"}}]},
            content: {parent: "shell", className: "BasicInteractionComponent",
                style: [{when: {}, style: {display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(240px, 300px)", backgroundColor: "#151719", margin: "0", borderRadius: "0 0 10px 10px", padding: "8px", boxSizing: "border-box", gap: "10px", minWidth: "0", minHeight: "0", overflow: "hidden"}}]},
            RuntimeGraphIC: {parent: "content", className: "RuntimeGraphIC", domain: "kuinu.runtimeExplorer", style: [{when: {}, style: {height: "100%", minHeight: "0", minWidth: "0", overflow: "hidden"}}],
                subscriptions: {outbound: ["applyProjection", "setView", "highlightReferences"]}},
            sidePanel: {parent: "content", className: "BasicInteractionComponent",
                style: [{when: {}, style: {display: "flex", flexDirection: "column", gap: "10px", minWidth: "0", minHeight: "0", overflow: "hidden"}}]},
            NodeInspectorIC: {parent: "sidePanel", className: "NodeInspectorIC", domain: "kuinu.runtimeExplorer",
                style: [{when: {}, style: {minHeight: "0", overflowY: "auto", flexShrink: "1"}}], subscriptions: {outbound: ["showDetails"]}},
            prompt: {parent: "top", className: "PromptComponent", domain: "kuinu.demo.agent",
                contractFulfillment: {value: {heading: "Ask the Explorer", guidance: "", compact: true, fillHeight: true}}, style: [{when: {}, style: {minWidth: "0", height: "180px", minHeight: "0"}}]},
            response: {parent: "top", className: "AgentResponseComponent", domain: "kuinu.demo.agent",
                contractFulfillment: {value: {compact: true, fillHeight: true, heading: "Agent response", initialMessage: "Ask about ownership, domains or semantic relationships. Authorized evidence is sent to the AI provider."}},
                subscriptions: {outbound: ["showAgentResponse"]},
                style: [{when: {}, style: {minWidth: "0", height: "180px", minHeight: "0", overflow: "hidden"}}]}
        }}),

        actions: {
            Available_applyView: async ({snapshot, status}) => {
                console.log("[ExplorerPageIC] applyView received", status)
                if (!snapshot || !Array.isArray(snapshot.nodes) || !Array.isArray(snapshot.edges)) return
                this.#snapshot = snapshot
                this.#status = status
                if (this.#selected && !snapshot.nodes.some(node => node.id === this.#selected)) {
                    this.#selected = null
                    await this.#send("NodeInspectorIC", "showDetails", {
                        details: {status: "Selected node is no longer authorized or available"},
                        limitations: snapshot.limitations
                    })
                } else {
                    await this.#send("NodeInspectorIC", "showDetails", {
                        details: {status: "Select a node for authorized details"},
                        limitations: snapshot.limitations
                    })
                }
                await this.#send("RuntimeGraphIC", "applyProjection", {snapshot})
                const semanticIds = new Set(snapshot.semanticNodeIds ?? snapshot.nodes.map(node => node.id))
                await this.#send("controls", "applySearchIndex", {nodes: snapshot.nodes.filter(node => semanticIds.has(node.id))})
                await this.#interactionComponent.refreshInteractionComponent("status")
            },

            Available_applyDetails: async ({details}) =>
                this.#send("NodeInspectorIC", "showDetails", {
                    details: details ?? {status: "unavailable"}, limitations: this.#snapshot.limitations
                }),

            Available_applyAgentResult: async ({message, trace, references}) => {
                await this.#send("response", "showAgentResponse", {message: String(message ?? "")})
                await this.#send("RuntimeGraphIC", "highlightReferences", {references: references ?? []})
            },

            Available_changeView: async ({perspective, filter, zoom, fit, mode, allAuthorization, authorizationOperation, semanticDecay, nodeSpacing}) => {
                if (mode) this.#mode = mode
                return this.#send("RuntimeGraphIC", "setView", {perspective, filter, zoom, fit, mode, allAuthorization, authorizationOperation, semanticDecay, nodeSpacing})
            },

            Available_inspectNeighbor: async ({nodeId}) => {
                if(this.#snapshot.nodes.some(n=>n.id===nodeId)) await this.#send("RuntimeGraphIC","setView",{focusNodeId:nodeId})
            },

            Available_selectionChanged: async ({nodeId, revision}) => {
                if (!this.#snapshot.nodes.some(node => node.id === nodeId)) return
                this.#selected = nodeId
                return this.#interactionComponent.intent2Owner({
                    type: "inspectRequested", intent: {nodeId, revision}
                })
            },

            Available_refreshRequested: async () =>
                this.#interactionComponent.intent2Owner({type: "refreshRequested", intent: {}, async: true}),

            Available_promptSubmitted: async ({prompt}) =>
                this.#interactionComponent.intent2Owner({type: "promptSubmitted", intent: {prompt, mode: this.#mode}, async: true})
        }
    })

    async #send(id, intentType, intent) {
        const response = await this.#interactionComponent.sendIntent({
            recipient: this.#interactionComponent.getInteractionComponent(id), intentType, intent
        })
        if (intentType === "showDetails" || intentType === "applyProjection") {
            console.log("[ExplorerPageIC] Child intent", {id, intentType, response})
        }
        return response
    }

    #escape(value) {
        return String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;").replaceAll('"', "&quot;")
    }

}
