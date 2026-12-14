import { InteractionComponent } from "kuinu/InteractionComponent.js"
import { playbookSources } from "./playbookSources.js"

const participantsURL = new URL("../../../../kuinuCore/resources/kuinuProtocol_Boxes.png", import.meta.url)
const structureURL = new URL("../../../../kuinuCore/resources/kuinuProtocolNew2.png", import.meta.url)
const domainModelURL = new URL("../../../../config/domainModel.json", import.meta.url)

const readerTopics = [
    "Orchestrator", "InteractionComponent", "Workspace", "API", "AIAgent",
    "Collection", "FabElement", "Widgets", "DomainModel", "Concept", "KuinuProtocol"
]

export class ProtocolPage extends InteractionComponent {
    static declaration = {
        identity: {
            id: "ProtocolPage",
            name: "Protocol Page",
            type: "InteractionComponent"
        },

        semantics: {description: "Presents the current Kuinu Protocol architecture alongside an interactive reader for authentic component playbooks.", purpose: "Explain the shared protocol language and inspect declarative and executable protocol examples"},
        relations: {represents: ["kuinu.webPage.frameworkDocumentation:kuinuProtocol"]},

        layer: {
            intentContract: {inbound: {}, outbound: {}},

            intentMapping: ({
                inbound: {}
            }),

            dataModel: ({}),

            stateMachine: ({
                defaultState: "Default",
                rules: {Default: {definition: {id: 0, priority: -1}, actions: {}}}
            })
        }
    }

    #selectedTopic = "Orchestrator"

    #interactionComponent = this.defineInteractionComponent({
        layer: ProtocolPage.declaration.identity.id,

        UIdefinition: () => ({default: {
            shell: {
                parent: this,
                className: "BasicInteractionComponent",
                style: [
                    {when: {breakpoint: "screen"}, style: {display: "grid", gridTemplateColumns: "minmax(0,1fr) fit-content(60%)", alignItems: "start", gap: "32px", width: "100%", maxWidth: "1600px", margin: "0 auto", padding: "24px", boxSizing: "border-box"}},
                    {when: {breakpoint: "laptop"}, style: {display: "grid", gridTemplateColumns: "minmax(0,1fr) fit-content(60%)", alignItems: "start", gap: "20px", width: "100%", margin: "0 auto", padding: "16px", boxSizing: "border-box"}},
                    {when: {breakpoint: "mobile"}, style: {display: "grid", gridTemplateColumns: "minmax(0,1fr)", alignItems: "start", gap: "24px", width: "100%", padding: "12px", boxSizing: "border-box"}}
                ]
            },
            narrative: {
                parent: "shell",
                className: "BasicInteractionComponent",
                style: [{when: {}, style: {display: "grid", gap: "28px", minWidth: "0", color: "#252923"}}]
            },
            title: {
                parent: "narrative",
                className: "FabElement",
                parameters: {tag: "h1", innerHTML: 'The kuinu<span style="color:#91AD00;font:inherit">.</span> Protocol<span class="kuinu-title-accent" aria-hidden="true"></span>'},
                style: [{when: {}, style: {margin: "0", fontFamily: "var(--kuinu-page-font)", fontSize: "var(--kuinu-page-title-size)", fontWeight: "700", color: "var(--kuinu-page-heading-color)", lineHeight: "1.1", letterSpacing: "-0.02em"}}]
            },
            introduction: {
                parent: "narrative",
                className: "BasicInteractionComponent",
                style: [{when: {}, style: {display: "grid", gap: "12px", maxWidth: "760px"}}]
            },
            headline: {
                parent: "introduction",
                className: "FabElement",
                parameters: {tag: "h2", innerHTML: "Different actors. One shared language."},
                style: [{when: {}, style: {margin: "0", fontFamily: "var(--kuinu-page-font)", fontSize: "var(--kuinu-page-subtitle-size)", fontWeight: "700", color: "var(--kuinu-page-heading-color)", lineHeight: "1.2", letterSpacing: "-0.01em"}}]
            },
            introStatement: {
                parent: "introduction",
                className: "FabElement",
                parameters: {tag: "p", innerHTML: "Explicit declarations describe identity, knowledge, capabilities, relationships and behavior — understandable by humans, interpretable by AI and deterministically fulfilled by the framework."},
                style: [{when: {}, style: {margin: "0", fontFamily: "var(--kuinu-page-font)", fontSize: "var(--kuinu-page-flow-size)", color: "var(--kuinu-page-flow-color)", lineHeight: "1.65"}}]
            },
            participants: {
                parent: "narrative",
                className: "FabElement",
                parameters: {tag: "span", innerHTML: '<img src="' + participantsURL.href + '" alt="Human and AI Agent actors share the Kuinu Protocol language with Orchestrator, InteractionComponent, Workspace and API roles" style="display:block;width:100%;height:auto;">'},
                style: [{when: {}, style: {display: "block", width: "100%", minWidth: "0"}}]
            },
            structureSection: {
                parent: "narrative",
                className: "BasicInteractionComponent",
                style: [{when: {}, style: {display: "grid", gap: "18px", minWidth: "0"}}]
            },
            structureHeadline: {
                parent: "structureSection",
                className: "FabElement",
                parameters: {tag: "h2", innerHTML: "One protocol. Two complementary aspects."},
                style: [{when: {}, style: {margin: "0", fontFamily: "var(--kuinu-page-font)", fontSize: "var(--kuinu-page-subtitle-size)", fontWeight: "700", color: "var(--kuinu-page-heading-color)", lineHeight: "1.25"}}]
            },
            structureImage: {
                parent: "structureSection",
                className: "FabElement",
                parameters: {tag: "span", innerHTML: '<img src="' + structureURL.href + '" alt="Declarative knowledge and executable fulfillment are complementary aspects of the Kuinu Protocol" style="display:block;width:100%;height:auto;">'},
                style: [{when: {}, style: {display: "block", width: "100%", minWidth: "0"}}]
            },
            structurePrinciple: {
                parent: "structureSection",
                className: "FabElement",
                parameters: {tag: "p", innerHTML: "<strong>Discoverable before instantiation. Fulfilled at runtime.</strong><br>Not every component requires every protocol section."},
                style: [{when: {}, style: {margin: "0", fontFamily: "var(--kuinu-page-font)", fontSize: "var(--kuinu-page-flow-size)", color: "var(--kuinu-page-flow-color)", lineHeight: "1.6"}}]
            },
            guarantees: {
                parent: "narrative",
                className: "FabElement",
                parameters: {tag: "section", innerHTML: "<h2 style=\"margin:0 0 10px;font-family:var(--kuinu-page-font);font-size:var(--kuinu-page-subtitle-size);font-weight:700;color:var(--kuinu-page-heading-color);line-height:1.35\">What the protocol guarantees</h2><ul style=\"margin:0;padding-left:22px;line-height:1.8;font-family:var(--kuinu-page-font);font-size:var(--kuinu-page-flow-size);color:var(--kuinu-page-flow-color)\"><li>Explicit architectural knowledge</li><li>Deterministic execution</li><li>Contract-governed interaction</li><li>Human and AI discoverability</li></ul>"},
                style: [{when: {}, style: {fontFamily: "var(--kuinu-page-font)", fontSize: "var(--kuinu-page-flow-size)", color: "var(--kuinu-page-flow-color)", marginBottom: "8px"}}]
            },
            readerSlot: {
                parent: "shell",
                className: "BasicInteractionComponent",
                style: [
                    {when: {breakpoint: "screen"}, style: {position: "sticky", top: "24px", minWidth: "0", width: "max-content", maxWidth: "100%", height: "auto", maxHeight: "calc(100dvh - 96px)"}},
                    {when: {breakpoint: "laptop"}, style: {position: "sticky", top: "16px", minWidth: "0", width: "max-content", maxWidth: "100%", height: "auto", maxHeight: "calc(100dvh - 80px)"}},
                    {when: {breakpoint: "mobile"}, style: {position: "static", minWidth: "0", width: "max-content", maxWidth: "100%", height: "auto", maxHeight: "calc(100dvh - 24px)"}}
                ]
            },
            readerPanel: {
                parent: "readerSlot",
                className: "BasicInteractionComponent",
                style: [{when: {}, style: {display: "grid", gridTemplateRows: "auto auto auto minmax(0,1fr)", gap: "8px", width: "max-content", maxWidth: "100%", height: "auto", maxHeight: "inherit", minWidth: "0", minHeight: "0", overflow: "hidden", boxSizing: "border-box", backgroundColor: "#101010", color: "#F5F5F5", border: "1px solid #3a3d38", borderRadius: "10px", padding: "16px"}}]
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
                    if (!readerTopics.includes(event.target.value)) return
                    this.#selectedTopic = event.target.value
                    await this.#interactionComponent.refreshInteractionComponent("readerFilename")
                    await this.#interactionComponent.refreshInteractionComponent("readerSource")
                    await this.#interactionComponent.refreshInteractionComponent("readerControls")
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
                parameters: {tag: "pre", innerHTML: () => this.#highlightSource(playbookSources[this.#selectedTopic].source)},
                style: [{when: {}, style: {display: "block", width: "100%", minWidth: "0", minHeight: "0", height: "auto", margin: "0", overflow: "auto", boxSizing: "border-box", padding: "12px 10px 16px", whiteSpace: "pre", fontFamily: "ui-monospace,SFMono-Regular,Consolas,monospace", fontSize: "12px", lineHeight: "1.55", color: "#d6d6d6", borderTop: "1px solid #333", tabSize: "4"}}]
            }
        }})
    })

    #readerControlsMarkup() {
        const playbook = playbookSources[this.#selectedTopic]
        const options = readerTopics.map(topic => '<option value="' + topic + '"' + (topic === this.#selectedTopic ? " selected" : "") + ">" + topic + "</option>").join("")
        return '<label style="display:flex;align-items:center;gap:8px;color:#f5f5f5"><span style="font-size:12px">Entity</span><select data-protocol-topic style="min-width:0;flex:1;font:14px system-ui,sans-serif;padding:7px 8px;background:#242724;color:#f5f5f5;border:1px solid #555;border-radius:5px">' + options + "</select></label>" +
            '<a href="' + this.#sourceURL(playbook).href + '" target="_blank" rel="noopener" style="color:#C7F000;font-size:12px;text-decoration:none">View source</a>'
    }

    #readerFilenameMarkup() {
        const playbook = playbookSources[this.#selectedTopic]
        return this.#escape(playbook.file)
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
