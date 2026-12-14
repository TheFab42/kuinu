import { InteractionComponent } from "kuinu/InteractionComponent.js"
import { OrchestratorExampleIC } from "./OrchestratorExampleIC.js"
import {BakeryWorkflowIC} from "./BakeryWorkflowIC.js"
import {OrderProcessingIC} from "./OrderProcessingIC.js"
import {OrdersAPIIC} from "./OrdersAPIIC.js"
import {OrdersIC} from "./OrdersIC.js"
import {PizzaProductionIC} from "./PizzaProductionIC.js"
import {PizzaConsumerIC} from "./PizzaConsumerIC.js"
import { componentDetails } from './componentDetails.js'
import { exampleSources, orchestratorDemoSources } from './exampleSources.js'
import { playbookSources } from "./playbookSources.js"

const participantsURL = new URL("../../../../kuinuCore/resources/kuinuProtocol_Boxes.png", import.meta.url)
const structureURL = new URL("../../../../kuinuCore/resources/kuinuProtocolNew2.png", import.meta.url)

export class DocumentationPageIC extends InteractionComponent {
    static declaration = {
        identity: {
            id: "DocumentationPageIC",
            name: "Documentation Page IC",
            type: "InteractionComponent"
        },

        semantics: {description: "Displays contract-supplied topic content, examples, source and observed transitions.",  purpose: "Provide the shared structure for interactive framework documentation"},
        relations: {represents: ["kuinu.webPage.frameworkDocumentation:frameworkDocumentation"]},

        layer: {
            ownership: {children: ["kuinu.webPage.frameworkDocumentation.OrchestratorExampleIC", "kuinu.webPage.frameworkDocumentation.ProtocolReaderIC"]},

            dataContract: {
                input: {value: {topic: {dataType: "string"}, title: {dataType: "string"}, description: {dataType: "string"}, responsibilities: {dataType: "array"}}, binding: {}, callback: {}},
                output: {value: {}, binding: {}, callback: {}}
            },

            intentContract: {
                inbound: {exampleObserved: {parameters: {action: {dataType: "string"}, previous: {dataType: "string"}, next: {dataType: "string"}}}},
                outbound: {documentationNavigate: {parameters: {id: {dataType: "string"}}}}
            },

            intentMapping: ({
                inbound: {exampleObserved: [{action: "observe"}]}
            }),

            dataModel: ({
                topic: {dataType: "string", resolve: [{method: "value", source: "topic"}]},
                title: {dataType: "string", resolve: [{method: "value", source: "title"}]},
                description: {dataType: "string", resolve: [{method: "value", source: "description"}]},
                responsibilities: {dataType: "array", resolve: [{method: "value", source: "responsibilities"}]}
            }),

            stateMachine: ({
                defaultState: "Available",
                rules: {Available: {definition: {id: 0, priority: 0}, actions: {observe: {action: "Available_observe"}}}}
            })
        }
    }

    #selectedDemoComponent = "OrchestratorExampleIC"
    #sourceOpen = false
    #observation = "No intent observed yet"
    #interactionComponent = this.defineInteractionComponent({
        layer: DocumentationPageIC.declaration.identity.id,

        UIdefinition: () => ({default: {
            introduction: {parent: this, className: "BasicInteractionComponent", style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: "grid", gridTemplateColumns: breakpoint === "screen" ? "minmax(0,45fr) minmax(0,55fr)" : "minmax(0,1fr)", gap: "24px", alignItems: "stretch", minWidth: "0"}}))},
            introductionText: {parent: "introduction", className: "BasicInteractionComponent", style: [{when: {}, style: {display: "grid", alignContent: "start", minWidth: "0"}}]},
            heading: {parent: "introductionText", className: "FabElement", parameters: {tag: "span", innerHTML: async () => this.#escape(await this.#interactionComponent.data("title")) + '<span class="kuinu-title-accent" aria-hidden="true"></span>'}, style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {fontFamily: "var(--kuinu-page-font)", fontSize: "var(--kuinu-page-title-size)", fontWeight: "700", color: "var(--kuinu-page-heading-color)"}}))},
            description: {parent: "introductionText", className: "FabElement", condition: async () => !(await this.#isKuinuProtocol()), parameters: {tag: "span", innerHTML: async () => this.#escape(await this.#interactionComponent.data("description"))}, style: [{when: {}, style: {fontFamily: "var(--kuinu-page-font)", fontSize: "var(--kuinu-page-flow-size)", color: "var(--kuinu-page-flow-color)", fontWeight: "normal"}}]},
            protocolHeadline: {parent: "introductionText", className: "FabElement", condition: async () => await this.#isKuinuProtocol(), parameters: {tag: "h2", innerHTML: "Different actors. One shared language."}, style: [{when: {}, style: {margin: "8px 0 0", fontFamily: "var(--kuinu-page-font)", fontSize: "var(--kuinu-page-subtitle-size)", fontWeight: "700", color: "var(--kuinu-page-heading-color)", lineHeight: "1.2", letterSpacing: "-0.01em"}}]},
            protocolIntroduction: {parent: "introductionText", className: "FabElement", condition: async () => await this.#isKuinuProtocol(), parameters: {tag: "p", innerHTML: "Explicit declarations describe identity, knowledge, capabilities, relationships and behavior — understandable by humans, interpretable by AI and deterministically fulfilled by the framework."}, style: [{when: {}, style: {margin: "0", fontFamily: "var(--kuinu-page-font)", fontSize: "var(--kuinu-page-flow-size)", color: "var(--kuinu-page-flow-color)", lineHeight: "1.65"}}]},
            participants: {parent: "introductionText", className: "FabElement", condition: async () => await this.#isKuinuProtocol(), parameters: {tag: "span", innerHTML: '<img src="' + participantsURL.href + '" alt="Human and AI Agent actors share the Kuinu Protocol language with Orchestrator, InteractionComponent, Workspace and API roles" style="display:block;width:100%;height:auto;">'}, style: [{when: {}, style: {display: "block", width: "100%", minWidth: "0", marginTop: "8px"}}]},
            structureHeadline: {parent: "introductionText", className: "FabElement", condition: async () => await this.#isKuinuProtocol(), parameters: {tag: "h2", innerHTML: "One protocol. Two complementary aspects."}, style: [{when: {}, style: {margin: "12px 0 0", fontFamily: "var(--kuinu-page-font)", fontSize: "var(--kuinu-page-subtitle-size)", fontWeight: "700", color: "var(--kuinu-page-heading-color)", lineHeight: "1.25"}}]},
            structureImage: {parent: "introductionText", className: "FabElement", condition: async () => await this.#isKuinuProtocol(), parameters: {tag: "span", innerHTML: '<img src="' + structureURL.href + '" alt="Declarative knowledge and executable fulfillment are complementary aspects of the Kuinu Protocol" style="display:block;width:100%;height:auto;">'}, style: [{when: {}, style: {display: "block", width: "100%", minWidth: "0"}}]},
            protocolPrinciples: {parent: "introductionText", className: "FabElement", condition: async () => await this.#isKuinuProtocol(), parameters: {tag: "section", innerHTML: "<h2 class='kuinu-page-subtitle' style='margin:8px 0 4px'>Key principles</h2><ul class='kuinu-page-flow' style='line-height:1.8;margin-top:0'><li>Common declarative language</li><li>Declarative knowledge</li><li>Executable fulfillment</li><li>Deterministic interpretation</li></ul>"}, style: [{when: {}, style: {fontFamily: "var(--kuinu-page-font)", fontSize: "var(--kuinu-page-flow-size)", color: "var(--kuinu-page-flow-color)"}}]},
            protocolLink: {parent: "introductionText", className: "FabElement", condition: async () => await this.#isKuinuProtocol(), parameters: {tag: "span", innerHTML: '<a href="#" style="color:#637900;font-family:var(--kuinu-page-font);font-size:var(--kuinu-page-flow-size);font-weight:700;text-decoration:underline">Read the complete Kuinu Protocol →</a>'}, events: [{event: "click", function: async event => {
                event.preventDefault()
                const response = await this.#interactionComponent.intent2Owner({type: "documentationNavigate", intent: {id: "protocol"}})
                if (response.outcome !== "executed") throw new Error("DocumentationPageIC | protocol navigation failed")
            }}], style: [{when: {}, style: {display: "inline-block", width: "fit-content", marginTop: "4px", color: "#637900", fontFamily: "var(--kuinu-page-font)", fontSize: "var(--kuinu-page-flow-size)", fontWeight: "700"}}]},
            responsibilities: {parent: "introductionText", className: "FabElement", condition: async () => !(await this.#isKuinuProtocol()), parameters: {tag: "span", innerHTML: async () => "<strong class='kuinu-page-subtitle'>Responsibilities</strong><ul class='kuinu-page-flow' style='line-height:1.8;margin-bottom:0'>" + (await this.#documentedResponsibilities()).map(item => "<li>" + this.#escape(item) + "</li>").join("") + "</ul>"}, style: [{when: {}, style: {fontFamily: "var(--kuinu-page-font)", fontSize: "var(--kuinu-page-flow-size)", color: "var(--kuinu-page-flow-color)", fontWeight: "normal", marginTop: "12px"}}]},
            protocolSlot: {parent: "introduction", className: "BasicInteractionComponent", style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: breakpoint === "screen" ? {position: "relative", minWidth: "0", minHeight: "0"} : {minWidth: "0", minHeight: "0"}}))},
            protocolReader: {parent: "protocolSlot", className: "ProtocolReaderIC", condition: async () => await this.#isKuinuProtocol(), contractFulfillment: {value: {expandable: true}, binding: {}, callback: {}}, style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: "block", width: "100%", minWidth: "0", minHeight: "0", maxHeight: breakpoint === "mobile" ? "calc(100dvh - 24px)" : breakpoint === "laptop" ? "calc(100dvh - 80px)" : "calc(100dvh - 96px)"}}))},
            protocolPanel: {parent: "protocolSlot", className: "BasicInteractionComponent", condition: async () => !(await this.#isKuinuProtocol()), style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: "grid", gridTemplateRows: "auto auto minmax(0,1fr)", gap: "8px", minWidth: "0", minHeight: "0", overflow: "hidden", backgroundColor: "#111111", color: "#C7F000", padding: "16px", borderRadius: "8px", boxSizing: "border-box", ...(breakpoint === "screen" ? {position: "absolute", inset: "0", height: "100%", maxHeight: "100%"} : {position: "static", height: "360px", maxHeight: "55vh"})}}))},
            protocolTitle: {parent: "protocolPanel", className: "FabElement", condition: async () => !(await this.#isKuinuProtocol()), parameters: {tag: "span", innerHTML: "Protocol Playbook"}, style: [{when: {}, style: {fontWeight: "bold", color: "#C7F000"}}]},
            protocolFilename: {parent: "protocolPanel", className: "FabElement", condition: async () => !(await this.#isKuinuProtocol()), parameters: {tag: "span", innerHTML: async () => this.#escape((await this.#playbookForTopic()).file)}, style: [{when: {}, style: {fontSize: "12px", color: "#999999", fontFamily: "monospace", overflowWrap: "anywhere"}}]},
            protocolBody: {parent: "protocolPanel", className: "FabElement", condition: async () => !(await this.#isKuinuProtocol()), parameters: {tag: "pre", innerHTML: async () => this.#highlightSource((await this.#playbookForTopic()).source)}, style: [{when: {}, style: {display: "block", minWidth: "0", minHeight: "0", margin: "0", padding: "8px 0 0", overflow: "auto", whiteSpace: "pre", fontFamily: "monospace", fontSize: "12px", lineHeight: "1.55", color: "#C7F000"}}]},
            details: {parent: this, className: "FabElement", condition: async () => !(await this.#isKuinuProtocol()), parameters: {tag: "span", innerHTML: async () => await this.#detailsMarkup()}, style: [{when: {}, style: {fontFamily: "var(--kuinu-page-font)", fontSize: "var(--kuinu-page-flow-size)", color: "var(--kuinu-page-flow-color)", minWidth: "0", marginTop: "12px"}}]},
            simulationSection: {parent: this, className: "BasicInteractionComponent", condition: async () => !(await this.#isKuinuProtocol()), style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: "grid", gridTemplateColumns: "minmax(0,1fr)", gap: "24px", alignItems: "start", minWidth: "0", marginTop: "28px"}}))},
            example: {parent: "simulationSection", className: "BasicInteractionComponent", condition: async () => !(await this.#isKuinuProtocol()), style: [{when: {}, style: {display: "grid", gap: "8px", minWidth: "0", padding: "12px", backgroundColor: "#EEEEEE", borderRadius: "8px", minHeight: "160px"}}]},
            exampleTitle: {parent: "example", className: "FabElement", condition: async () => (await this.#interactionComponent.data("topic")) === "Orchestrator", parameters: {tag: "span", innerHTML: async () => (await this.#interactionComponent.data("topic")) === "Orchestrator" ? "<strong>Interactive Example 'Pizza Bakery'</strong><div>Check orders, select a Pizza, and start the production process.</div>" : "Educational IC simulation — not the represented runtime role"}},
            OrchestratorExample: {parent: "example", className: "OrchestratorExampleIC", style: [{when: {}, style: {marginTop: "32px", minWidth: "0"}}], condition: async () => (await this.#interactionComponent.data("topic")) === "Orchestrator"},
            observation: {parent: this, className: "BasicInteractionComponent", condition: async () => (await this.#interactionComponent.data("topic")) === "Orchestrator", style: [{when: {}, style: {display: "grid", gap: "8px", minWidth: "0", padding: "12px", backgroundColor: "#F3F4EF", borderRadius: "8px"}}]},
            observationTitle: {parent: "observation", className: "FabElement", condition: async () => (await this.#interactionComponent.data("topic")) === "Orchestrator", parameters: {tag: "span", innerHTML: () => this.#escape(this.#observation)}},
            source: {parent: this, className: "BasicInteractionComponent", condition: async () => !(await this.#isKuinuProtocol()), style: [{when: {}, style: {display: "grid", gap: "8px", minWidth: "0", marginTop: "16px"}}]},
            demoPicker: {parent: "source", className: "FabElement", condition: async () => (await this.#interactionComponent.data("topic")) === "Orchestrator",
                parameters: {tag: "span", innerHTML: () => '<label>Inspect component: <select data-demo-picker style="font:inherit;max-width:100%">' + Object.keys(this.#orchestratorDemoDeclarations).map(name => '<option value="' + name + '"' + (name === this.#selectedDemoComponent ? " selected" : "") + '>' + name + '</option>').join("") + "</select></label>"},
                events: [{event: "change", function: async event => {
                    if (!Object.hasOwn(this.#orchestratorDemoDeclarations, event.target.value)) return
                    this.#selectedDemoComponent = event.target.value
                    await this.#interactionComponent.refreshInteractionComponent("sourceBody")
                }}],
                style: [{when: {}, style: {fontSize: "13px", padding: "4px 8px", maxWidth: "100%", backgroundColor: "#fff"}}]},
            sourceTitle: {parent: "source", className: "FabElement", condition: async () => !(await this.#isKuinuProtocol()), parameters: {tag: "span", innerHTML: () => this.#sourceOpen ? "Hide runtime source" : "Show runtime source"}, events: [{event: "click", function: async () => {this.#sourceOpen = !this.#sourceOpen; await this.#interactionComponent.refreshInteractionComponent("sourceTitle"); await this.#interactionComponent.refreshInteractionComponent("sourceBody")}}], style: [{when: {}, style: {cursor: "pointer", fontWeight: "bold"}}]},
            sourceBody: {parent: "source", className: "FabElement", condition: async () => !(await this.#isKuinuProtocol()), parameters: {tag: "span", innerHTML: async () => this.#escape((await this.#exampleKey()) === "Orchestrator" ? orchestratorDemoSources[this.#selectedDemoComponent] : exampleSources[await this.#exampleKey()])}, style: [{when: {}, style: {display: () => this.#sourceOpen ? "block" : "none", whiteSpace: "pre-wrap", overflowWrap: "anywhere", fontFamily: "monospace", backgroundColor: "#111111", color: "#C7F000", padding: "12px"}}]}
        }}),

        actions: {
            Available_observe: async ({action, previous, next}) => {this.#observation = action + ": " + previous + " → " + next + " (received exampleObserved intent)"; await this.#interactionComponent.refreshInteractionComponent("observationTitle")}
        }
    })

    #orchestratorDemoDeclarations = {OrchestratorExampleIC: OrchestratorExampleIC.declaration, BakeryWorkflowIC: BakeryWorkflowIC.declaration, OrderProcessingIC: OrderProcessingIC.declaration, OrdersAPIIC: OrdersAPIIC.declaration, OrdersIC: OrdersIC.declaration, PizzaProductionIC: PizzaProductionIC.declaration, PizzaConsumerIC: PizzaConsumerIC.declaration}

    async #exampleKey() {
        return (await this.#interactionComponent.data("topic")).replaceAll(" ", "")
    }

    async #isKuinuProtocol() {
        return (await this.#exampleKey()) === "KuinuProtocol"
    }

    async #playbookForTopic() {
        const topic = await this.#exampleKey()
        const playbook = playbookSources[topic]
        if (!playbook) throw new Error("DocumentationPageIC | missing playbook source for topic: " + topic)
        return playbook
    }

    async #documentedResponsibilities() {
        const entry = componentDetails[await this.#exampleKey()]
        if (entry?.responsibilities?.length) return entry.responsibilities
        const responsibilities = entry?.components.flatMap(component => component.responsibilities) ?? []
        if (responsibilities.length) return responsibilities
        const referenceBullets = entry?.reference?.split("\n").filter(line => line.startsWith("- ")).map(line => line.slice(2)) ?? []
        if (referenceBullets.length) return referenceBullets
        return await this.#interactionComponent.data("responsibilities")
    }

    async #detailsMarkup() {
        const entry = componentDetails[await this.#exampleKey()]
        if (!entry) return "<p>Component reference unavailable.</p>"
        const heading = label => "<p class='kuinu-page-subtitle' style='margin:12px 0 4px'>" + this.#escape(label) + "</p>"
        const paragraph = value => "<p class='kuinu-page-flow' style='margin:4px 0 8px'>" + this.#escape(value) + "</p>"
        const list = values => "<ul class='kuinu-page-flow' style='line-height:1.8'>" + values.map(value => "<li>" + this.#escape(value) + "</li>").join("") + "</ul>"
        let body = ""
        if (entry.reference) {
            body += heading("Reference: " + entry.file)
            body += entry.reference.split("\n\n").map(block => {
                if (block.startsWith("#")) return heading(block.replace(/^#+\s*/, ""));
                if (block.startsWith("- ")) return list(block.split("\n").map(line => line.replace(/^- /, "")));
                if (block.startsWith("\x60\x60\x60")) return "<pre style='white-space:pre-wrap;overflow-wrap:anywhere'>" + this.#escape(block.replace(/^\x60\x60\x60[^\n]*\n|\n\x60\x60\x60$/g, "")) + "</pre>";
                return paragraph(block)
            }).join("")
        }
        for (const component of entry.components) {
            body += heading(component.name) + paragraph(component.file)
            body += heading("Purpose") + paragraph(component.purpose)
            body += heading("Responsibilities") + list(component.responsibilities)
            body += heading("Interfaces and dependencies") + list(component.interfaces)
            body += heading("Architectural context") + paragraph(component.architecturalContext)
            body += heading("Internal structure") + list(component.internalStructure)
        }
        return "<details style='padding:8px 12px;border:1px solid #d9ddd4;border-radius:6px'><summary style='cursor:pointer;font-weight:bold;color:#252923'>Details</summary><div style='padding:4px 0;overflow-wrap:anywhere'>" + body + "</div></details>"
    }

    #escape(value) {
        return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    }

    #highlightSource(source) {
        const tokens = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:async|await|class|const|export|extends|function|import|return|static)\b/g
        let result = "", previous = 0
        for (const match of source.matchAll(tokens)) {
            result += this.#escape(source.slice(previous, match.index))
            const token = match[0]
            const color = token.startsWith("//") || token.startsWith("/*") ? "#999999" : "#C7F000"
            result += '<span style="color:' + color + '">' + this.#escape(token) + "</span>"
            previous = match.index + token.length
        }
        return result + this.#escape(source.slice(previous))
    }
}
