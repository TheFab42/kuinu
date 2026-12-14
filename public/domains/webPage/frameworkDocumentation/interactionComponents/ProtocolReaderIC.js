import { InteractionComponent } from "kuinu/InteractionComponent.js"
import { playbookSources } from "./playbookSources.js"
import { protocolSourceSections } from "./protocolSourceSections.js"

const domainModelURL = new URL("../../../../config/domainModel.json", import.meta.url)
const readerTopics = [
    "Orchestrator", "InteractionComponent", "Workspace", "API", "AIAgent",
    "Collection", "FabElement", "Widgets", "DomainModel", "Concept", "KuinuProtocol"
]

export class ProtocolReaderIC extends InteractionComponent {
    static declaration = {
        identity: {
            id: "ProtocolReaderIC",
            name: "Protocol Reader IC",
            type: "InteractionComponent"
        },

        semantics: {
            description: "Presents authentic protocol examples with expandable declarative and executable source.",
            purpose: "Inspect component protocol declarations and their executable fulfillment"
        },
        relations: {represents: ["kuinu.webPage.frameworkDocumentation:kuinuProtocol"]},

        layer: {
            dataContract: {
                input: {value: {expandable: {dataType: "boolean", defaultValue: false}}, binding: {}, callback: {}},
                output: {value: {}, binding: {}, callback: {}}
            },
            exposure: {
                selectOrchestrator: {visual: true, agentic: true, intent: "selectTopic", arguments: {topic: "Orchestrator"}},
                selectInteractionComponent: {visual: true, agentic: true, intent: "selectTopic", arguments: {topic: "InteractionComponent"}},
                selectWorkspace: {visual: true, agentic: true, intent: "selectTopic", arguments: {topic: "Workspace"}},
                selectAPI: {visual: true, agentic: true, intent: "selectTopic", arguments: {topic: "API"}},
                selectAIAgent: {visual: true, agentic: true, intent: "selectTopic", arguments: {topic: "AIAgent"}},
                selectCollection: {visual: true, agentic: true, intent: "selectTopic", arguments: {topic: "Collection"}},
                selectFabElement: {visual: true, agentic: true, intent: "selectTopic", arguments: {topic: "FabElement"}},
                selectWidgets: {visual: true, agentic: true, intent: "selectTopic", arguments: {topic: "Widgets"}},
                selectDomainModel: {visual: true, agentic: true, intent: "selectTopic", arguments: {topic: "DomainModel"}},
                selectConcept: {visual: true, agentic: true, intent: "selectTopic", arguments: {topic: "Concept"}},
                selectKuinuProtocol: {visual: true, agentic: true, intent: "selectTopic", arguments: {topic: "KuinuProtocol"}}
            },
            intentContract: {inbound: {selectTopic: {parameters: {topic: {dataType: "string"}}}}, outbound: {}},
            intentMapping: {inbound: {selectTopic: [{action: "selectTopic"}]}},
            dataModel: {
                expandable: {dataType: "boolean", resolve: [{method: "value", source: "expandable"}]}
            },
            stateMachine: {
                defaultState: "Default",
                rules: {Default: {definition: {id: 0, priority: -1}, actions: {selectTopic: {action: "Default_selectTopic"}}}}
            }
        }
    }

    #selectedTopic = "Orchestrator"

    #interactionComponent = this.defineInteractionComponent({
        layer: ProtocolReaderIC.declaration.identity.id,

        actions: {Default_selectTopic: async ({topic}) => await this.#selectTopic(topic)},

        UIdefinition: () => ({default: {
            readerPanel: {
                parent: this,
                className: "BasicInteractionComponent",
                style: [{when: {}, style: {
                    display: "grid",
                    gridTemplateRows: "auto auto auto minmax(0,1fr)",
                    gap: "8px",
                    width: "max-content",
                    maxWidth: "100%",
                    height: "auto",
                    maxHeight: "inherit",
                    minWidth: "0",
                    minHeight: "0",
                    overflow: "hidden",
                    boxSizing: "border-box",
                    backgroundColor: "#101010",
                    color: "#F5F5F5",
                    border: "1px solid #3a3d38",
                    borderRadius: "10px",
                    padding: "16px"
                }}]
            },
            readerTitle: {
                parent: "readerPanel",
                className: "FabElement",
                parameters: {tag: "span", innerHTML: "Protocol Playbook"},
                style: [{when: {}, style: {fontSize: "16px", fontWeight: "700", color: "#C7F000", letterSpacing: "0.02em"}}]
            },
            readerControls: {
                parent: "readerPanel",
                className: "FabElement",
                parameters: {tag: "span", innerHTML: () => this.#readerControlsMarkup()},
                events: [{event: "change", function: async event => {
                    await this.#selectTopic(event.target.value)
                }}],
                style: [{when: {}, style: {display: "grid", gridTemplateColumns: "minmax(0,1fr)", gap: "6px", minWidth: "0"}}]
            },
            readerFilename: {
                parent: "readerPanel",
                className: "FabElement",
                parameters: {tag: "span", innerHTML: () => this.#readerFilenameMarkup()},
                style: [{when: {}, style: {fontSize: "12px", color: "#999999", fontFamily: "monospace", overflowWrap: "anywhere"}}]
            },
            readerSource: {
                parent: "readerPanel",
                className: "FabElement",
                condition: async () => !(await this.#expandable()),
                parameters: {tag: "pre", innerHTML: () => this.#highlightSource(playbookSources[this.#selectedTopic].source)},
                style: [{when: {}, style: {display: "block", width: "100%", minWidth: "0", minHeight: "0", height: "auto", margin: "0", overflow: "auto", boxSizing: "border-box", padding: "12px 10px 16px", whiteSpace: "pre", fontFamily: "ui-monospace,SFMono-Regular,Consolas,monospace", fontSize: "12px", lineHeight: "1.55", color: "#d6d6d6", borderTop: "1px solid #333", tabSize: "4"}}]
            },
            readerSections: {
                parent: "readerPanel",
                className: "FabElement",
                condition: async () => await this.#expandable(),
                parameters: {tag: "span", innerHTML: () => this.#readerSectionsMarkup()},
                style: [{when: {}, style: {
                    display: "grid",
                    alignContent: "start",
                    gap: "8px",
                    width: "100%",
                    minWidth: "0",
                    minHeight: "0",
                    overflow: "auto",
                    borderTop: "1px solid #333",
                    paddingTop: "8px"
                }}]
            }
        }})
    })

    async #selectTopic(topic) {
        if (!readerTopics.includes(topic)) throw new Error("ProtocolReaderIC | unknown topic")
        this.#selectedTopic = topic
        await this.#interactionComponent.refreshInteractionComponent("readerFilename")
        const sourceComponent = (await this.#expandable()) ? "readerSections" : "readerSource"
        await this.#interactionComponent.refreshInteractionComponent(sourceComponent)
        await this.#interactionComponent.refreshInteractionComponent("readerControls")
        return {outcome: "executed", context: {topic}}
    }

    #readerControlsMarkup() {
        const playbook = playbookSources[this.#selectedTopic]
        const options = readerTopics.map(topic => '<option value="' + topic + '"' + (topic === this.#selectedTopic ? " selected" : "") + ">" + topic + "</option>").join("")
        return '<label style="display:flex;align-items:center;gap:8px;color:#f5f5f5"><span style="font-size:12px">Entity</span><select data-protocol-topic style="min-width:0;flex:1;font:14px system-ui,sans-serif;padding:7px 8px;background:#242724;color:#f5f5f5;border:1px solid #555;border-radius:5px">' + options + "</select></label>" +
            '<a href="' + this.#sourceURL(playbook).href + '" target="_blank" rel="noopener" style="color:#C7F000;font-size:12px;text-decoration:none">View source</a>'
    }

    #readerFilenameMarkup() {
        return this.#escape(playbookSources[this.#selectedTopic].file)
    }

    async #expandable() {
        return (await this.#interactionComponent.data("expandable")) === true
    }

    #readerSectionsMarkup() {
        const sections = protocolSourceSections(this.#selectedTopic, playbookSources[this.#selectedTopic].source)
        return sections.map(({title, source}) => {
            const content = source
                ? '<pre style="max-height:35vh;overflow:auto;margin:8px 0 0;padding:10px;white-space:pre;tab-size:4;font:12px/1.55 ui-monospace,SFMono-Regular,Consolas,monospace;color:#d6d6d6;border-top:1px solid #333">' + this.#highlightSource(source) + "</pre>"
                : '<p style="margin:8px 0 0;color:#999;font:12px/1.5 system-ui,sans-serif">Not represented in this playbook.</p>'
            return '<details style="min-width:0;border:1px solid #3a3d38;border-radius:6px;padding:8px 10px;color:#f5f5f5"><summary style="cursor:pointer;color:#C7F000;font:600 13px system-ui,sans-serif">' + title + "</summary>" + content + "</details>"
        }).join("")
    }

    #sourceURL(playbook) {
        if (playbook.file === "domainModel.json") return domainModelURL
        return new URL("../playbooks/" + playbook.file, import.meta.url)
    }

    #escape(value) {
        return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    }

    #highlightSource(source) {
        const tokens = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:async|await|class|const|export|extends|function|import|return|static|type)\b/g
        let result = "", previous = 0
        for (const match of source.matchAll(tokens)) {
            result += this.#escape(source.slice(previous, match.index))
            const token = match[0]
            const color = token.startsWith("//") || token.startsWith("/*") ? "#999999" : token.startsWith("\"") || token.startsWith("'") ? "#dbe6b2" : "#C7F000"
            result += '<span style="color:' + color + '">' + this.#escape(token) + "</span>"
            previous = match.index + token.length
        }
        return result + this.#escape(source.slice(previous))
    }
}
