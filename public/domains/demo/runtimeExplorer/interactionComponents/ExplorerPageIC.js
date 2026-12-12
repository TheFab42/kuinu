import { InteractionComponent } from "kuinu/InteractionComponent.js"
import { componentAppearance } from "../../frameworkComponents/interactionComponents/componentAppearance.js"

/**
 * Read-only Runtime Explorer composition.
 * The page owns its ICs; the orchestrator alone obtains authorized semantic data.
 */
export class ExplorerPageIC extends InteractionComponent {
    static declaration = {
        ownership: {children: ["kuinu.demo.GraphControlsIC","kuinu.demo.RuntimeGraphIC","kuinu.demo.NodeInspectorIC","kuinu.demo.PromptComponent"]},
        layer: "ExplorerPageIC",
        semantics: {purpose: "Compose authorized runtime graph, controls, inspector and semantic query interface", userGoal: "Explore authorized runtime semantics", guidance: "Use only authorized read-only semantic evidence."},
        intentContract: {
            inbound: {
                applyView: {}, applyDetails: {}, applyAgentResult: {},
                changeView: {}, inspectNeighbor: {}, selectionChanged: {}, refreshRequested: {}, promptSubmitted: {}
            },
            outbound: {refreshRequested: {}, inspectRequested: {}, promptSubmitted: {},
                applyProjection: {}, showDetails: {}, setView: {}, highlightReferences: {}}
        }
    }

    #snapshot = {nodes: [], edges: [], limitations: []}
    #status = "loading"
    #perspective = "Semantics"
    #selected = null
    #message = "Read-only semantic query. External AI tools are not enabled."
    #trace = []
    #interactionComponent = this.defineInteractionComponent({
        layer: ExplorerPageIC.declaration.layer,
        dataModel: () => ({}),
        intentMapping: () => ({inbound: {
            applyView: [{action: "applyView"}],
            applyDetails: [{action: "applyDetails"}],
            applyAgentResult: [{action: "applyAgentResult"}],
            changeView: [{action: "changeView"}],
            inspectNeighbor: [{action:"inspectNeighbor"}],
            selectionChanged: [{action: "selectionChanged"}],
            refreshRequested: [{action: "refreshRequested"}],
            promptSubmitted: [{action: "promptSubmitted"}]
        }}),
        stateMachine: () => ({defaultState: "Available", rules: {Available: {
            definition: {id: 0, priority: -1},
            actions: {
                applyView: {action: async ({snapshot, status}) => {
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
                    await this.#interactionComponent.refreshInteractionComponent("status")
                }},
                applyDetails: {action: async ({details}) =>
                    this.#send("NodeInspectorIC", "showDetails", {
                        details: details ?? {status: "unavailable"}, limitations: this.#snapshot.limitations
                    })},
                applyAgentResult: {action: async ({message, trace, references}) => {
                    this.#message = String(message ?? "")
                    this.#trace = Array.isArray(trace) ? trace : []
                    await this.#send("RuntimeGraphIC", "highlightReferences", {references})
                    await this.#interactionComponent.refreshInteractionComponent("response")
                }},
                changeView: {action: async ({perspective, filter, zoom, fit, mode, allAuthorization, authorizationOperation, semanticDecay}) => {
                    if(perspective && perspective!==this.#perspective){this.#perspective=perspective;await this.#interactionComponent.refreshInteractionComponent("legend")}
                    return this.#send("RuntimeGraphIC", "setView", {perspective, filter, zoom, fit, mode, allAuthorization, authorizationOperation, semanticDecay})
                }},
                inspectNeighbor: {action: async ({nodeId}) => {
                    if(this.#snapshot.nodes.some(n=>n.id===nodeId)) await this.#send("RuntimeGraphIC","setView",{focusNodeId:nodeId})
                }},
                selectionChanged: {action: async ({nodeId, revision}) => {
                    if (!this.#snapshot.nodes.some(node => node.id === nodeId)) return
                    this.#selected = nodeId
                    return this.#interactionComponent.intent2Owner({
                        type: "inspectRequested", intent: {nodeId, revision}
                    })
                }},
                refreshRequested: {action: async () =>
                    this.#interactionComponent.intent2Owner({type: "refreshRequested", intent: {}, async: true})},
                promptSubmitted: {action: async ({prompt}) =>
                    this.#interactionComponent.intent2Owner({type: "promptSubmitted", intent: {prompt}, async: true})}
            }
        }}}),
        UIdefinition: () => ({default: {
            shell: {parent: this, className: "BasicInteractionComponent",
                style: [{when: {}, style: {display: "grid", gap: "0px", boxSizing: "border-box",
                    padding: "12px", width: "100%", minWidth: "0", height: "calc(100dvh - 65px)", minHeight: "0", gridTemplateRows: "auto auto auto minmax(0, 1fr)", rowGap: "0px", overflow: "hidden"}}]},
            title: {parent: "shell", className: "FabElement",
                parameters: {tag: "span", innerHTML: "Kuinu Runtime Explorer"},
                style: [{when: {}, style: {display: "block", fontWeight: "bold", fontSize: "32px", margin: "0", color: "#242424"}}]},
            description: {parent: "shell", className: "FabElement",
                parameters: {tag: "span", innerHTML:
                    "A read-only, authorization-filtered view. Not all runtime evidence is available."},
                style: [{when: {}, style: {fontSize: "14px", color: "#485046", marginBottom: "16px"}}]},
            controls: {parent: "shell", className: "GraphControlsIC", domain: "kuinu.demo", style: [{when: {}, style: {padding: "0", margin: "0", width: "100%", minWidth: "0"}}]},
            status: {parent: "shell", className: "FabElement",
                parameters: {tag: "span", innerHTML: () => this.#escape(
                    this.#status + " · " + this.#snapshot.nodes.length +
                    " authorized nodes · " + this.#snapshot.edges.length + " typed relationships")},
                style: [{when: {}, style: {display: "none", fontSize: "12px", color: "#596158"}}]},
            content: {parent: "shell", className: "BasicInteractionComponent",
                style: [{when: {}, style: {display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(240px, 300px)", backgroundColor: "#151719", margin: "0", borderRadius: "0 0 10px 10px", padding: "8px", boxSizing: "border-box", gap: "10px", minWidth: "0", minHeight: "0", overflow: "hidden"}}]},
            RuntimeGraphIC: {parent: "content", className: "RuntimeGraphIC", domain: "kuinu.demo", style: [{when: {}, style: {height: "100%", minHeight: "0", minWidth: "0", overflow: "hidden"}}],
                subscriptions: {outbound: ["applyProjection", "setView", "highlightReferences"]}},
            sidePanel: {parent: "content", className: "BasicInteractionComponent",
                style: [{when: {}, style: {display: "flex", flexDirection: "column", gap: "10px", minWidth: "0", minHeight: "0", overflow: "hidden"}}]},
            NodeInspectorIC: {parent: "sidePanel", className: "NodeInspectorIC", domain: "kuinu.demo",
                style: [{when: {}, style: {minHeight: "0", overflowY: "auto", flexShrink: "1"}}], subscriptions: {outbound: ["showDetails"]}},
            legend: {parent: "sidePanel", className: "FabElement", parameters: {tag:"div",innerHTML:()=>this.#legendMarkup()}, style:[{when:{},style:{flexShrink:"0",maxHeight:"40%",overflowY:"auto",minHeight:"40px",width:"100%"}}]},
            prompt: {parent: "sidePanel", className: "PromptComponent", domain: "kuinu.demo",
                contractFulfillment: {value: {heading: "Explore authorized runtime semantics"}}, style: [{when: {}, style: {display: "none"}}]},
            response: {parent: "sidePanel", className: "FabElement",
                parameters: {tag: "span", innerHTML: () => this.#resultMarkup()},
                style: [{when: {}, style: {display: "none", backgroundColor: "#F4EFE4", borderRadius: "10px",
                    padding: "12px", fontSize: "13px", overflowWrap: "anywhere"}}]}
        }})
    })

    async #send(id, intentType, intent) {
        return this.#interactionComponent.sendIntent({
            recipient: this.#interactionComponent.getInteractionComponent(id), intentType, intent
        })
    }

    #escape(value) {
        return String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;").replaceAll('"', "&quot;")
    }

    #legendMarkup() {
        const types=[["Orchestrator","orchestrator"],["IC","interactionComponent"],["Workspace","workspace"],["API","api"],["AI agent","aiAgent"],["Collection","collection"],["FabElement","fabElement"]].map(([label,type])=>[label,componentAppearance[type]?.color??"#BBDDF5"])
        const colors=this.#perspective==="Ownership Tree"?[["Orchestrator","#F2D5A0"],["IC","#BBDDF5"],["Workspace","#B9DDBB"]]:this.#perspective==="Domain Model"?[["Domain","#D6C9EC"],...types]:[["Domain","#B9DDBB"],["Concept","#D9C9ED"],["Capability","#F2D5A0"],["Component / layer","#BBDDF5"],...types]
        const lines=this.#perspective==="Ownership Tree"?[["Ownership relationship","#81949D"],["Outgoing subscription","#31C979"],["Incoming subscription","#67B6FF"],["Dashed: collapsed endpoint","#81949D"]]:this.#perspective==="Domain Model"?[["Domain hierarchy","#81949D"],["Outgoing permission","#31C979"],["Incoming permission","#67B6FF"],["All permission pairs","#9AAAB3"]]:[["Semantic relationship (source → target)","#81949D"],["Reachable relationship (fades with distance)","#C7F000"]]
        const row=([label,color],line)=>'<div style="display:flex;align-items:center;gap:8px;padding:3px 0"><span style="flex-shrink:0;background:'+color+';width:'+(line?20:10)+'px;height:'+(line?2:10)+'px;border-radius:2px"></span><span style="color:#D6DFE1!important;font-size:13px!important">'+this.#escape(label)+'</span></div>'
        return '<details open style="box-sizing:border-box;width:100%;background:#242A2C;border:1px solid #394245;border-radius:8px;padding:12px"><summary style="cursor:pointer;color:#A9B6BA!important;font-size:11px;font-weight:700;letter-spacing:1px">GRAPH LEGEND</summary><div style="padding-top:8px">'+colors.map(x=>row(x,false)).join("")+lines.map(x=>row(x,true)).join("")+'</div></details>'
    }

    #resultMarkup() {
        return '<strong>Semantic lookup (not an AI answer)</strong><pre style="white-space:pre-wrap;overflow-wrap:anywhere">' +
            this.#escape(this.#message) + '</pre><small>Observed queries: ' +
            this.#escape(this.#trace.map(step => step.operation + ": " + step.outcome).join(", ") || "none") +
            '</small>'
    }
}
