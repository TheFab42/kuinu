import { InteractionComponent } from "kuinu/InteractionComponent.js"
import { OrchestratorExampleIC } from "./OrchestratorExampleIC.js"
import {BakeryWorkflowIC} from "./BakeryWorkflowIC.js"
import {OrderProcessingIC} from "./OrderProcessingIC.js"
import {OrdersAPIIC} from "./OrdersAPIIC.js"
import {OrdersIC} from "./OrdersIC.js"
import {PizzaProductionIC} from "./PizzaProductionIC.js"
import {PizzaConsumerIC} from "./PizzaConsumerIC.js"
import { InteractionComponentExampleIC } from "./InteractionComponentExampleIC.js"
import { WorkspaceExampleIC } from "./WorkspaceExampleIC.js"
import { APIExampleIC } from "./APIExampleIC.js"
import { AIAgentExampleIC } from "./AIAgentExampleIC.js"
import { CollectionExampleIC } from "./CollectionExampleIC.js"
import { FabElementExampleIC } from "./FabElementExampleIC.js"
import { WidgetsExampleIC } from "./WidgetsExampleIC.js"
import { DomainModelExampleIC } from "./DomainModelExampleIC.js"
import { KuinuProtocolExampleIC } from "./KuinuProtocolExampleIC.js"
import { componentDetails } from './componentDetails.js'
import { exampleSources, orchestratorDemoSources } from './exampleSources.js'

export class DocumentationPageIC extends InteractionComponent {
    static declaration = {
        layer: "DocumentationPageIC",
        semantics: {purpose: "Provide the shared structure for interactive framework documentation"},
        dataContract: {
            input: {value: {topic: {dataType: "string"}, title: {dataType: "string"}, description: {dataType: "string"}, responsibilities: {dataType: "array"}}, binding: {}, callback: {}},
            output: {value: {}, binding: {}, callback: {}}
        },
        intentContract: {inbound: {exampleObserved: {action: {dataType: "string"}, previous: {dataType: "string"}, next: {dataType: "string"}}}, outbound: {}}
    }

    #selectedDemoComponent = "OrchestratorExampleIC"
    #sourceOpen = false
    #protocolOpen = false
    #observation = "No intent observed yet"
    #interactionComponent = this.defineInteractionComponent({
        layer: DocumentationPageIC.declaration.layer,
        intentMapping: () => ({inbound: {exampleObserved: [{action: "observe"}]}}),
        stateMachine: () => ({defaultState: "Available", rules: {Available: {definition: {id: 0, priority: 0}, actions: {observe: {action: async ({action, previous, next}) => {this.#observation = action + ": " + previous + " → " + next + " (received exampleObserved intent)"; await this.#interactionComponent.refreshInteractionComponent("observationTitle")}}}}}}),
        dataModel: () => ({
            topic: {dataType: "string", resolve: [{method: "value", source: "topic"}]},
            title: {dataType: "string", resolve: [{method: "value", source: "title"}]},
            description: {dataType: "string", resolve: [{method: "value", source: "description"}]},
            responsibilities: {dataType: "array", resolve: [{method: "value", source: "responsibilities"}]}
        }),
        UIdefinition: () => ({default: {
            heading: {parent: this, className: "FabElement", parameters: {tag: "span", innerHTML: async () => this.#escape(await this.#interactionComponent.data("title"))}, style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {fontSize: breakpoint === "mobile" ? "24px" : "30px", fontWeight: "bold", color: "#252923"}}))},
            description: {parent: this, className: "FabElement", parameters: {tag: "span", innerHTML: async () => this.#escape(await this.#interactionComponent.data("description"))}, style: [{when: {}, style: {fontSize: "16px", color: "#666b62", fontWeight: "normal"}}]},
            responsibilities: {parent: this, className: "FabElement", parameters: {tag: "span", innerHTML: async () => "<strong>Responsibilities</strong><ul>" + (await this.#documentedResponsibilities()).map(item => "<li>" + this.#escape(item) + "</li>").join("") + "</ul>"}, style: [{when: {}, style: {fontSize: "16px", color: "#666b62", fontWeight: "normal"}}]},
            details: {parent: this, className: "FabElement", parameters: {tag: "span", innerHTML: async () => await this.#detailsMarkup()}, style: [{when: {}, style: {fontSize: "16px", color: "#666b62", minWidth: "0"}}]},
            example: {parent: this, className: "BasicInteractionComponent", style: [{when: {}, style: {display: "grid", gap: "8px", minWidth: "0", padding: "12px", backgroundColor: "#EEEEEE", borderRadius: "8px"}}]},
            exampleTitle: {parent: "example", className: "FabElement", parameters: {tag: "span", innerHTML: async () => (await this.#interactionComponent.data("topic")) === "Orchestrator" ? "<strong>Interactive Example 'Pizza Bakery'</strong><div>Check orders, select a Pizza, and start the production process.</div>" : "Educational IC simulation — not the represented runtime role"}},
            OrchestratorExample: {parent: "example", className: "OrchestratorExampleIC", style: [{when: {}, style: {marginTop: "32px", minWidth: "0"}}], condition: async () => (await this.#interactionComponent.data("topic")) === "Orchestrator"},
            InteractionComponentExample: {parent: "example", className: "InteractionComponentExampleIC", condition: async () => (await this.#interactionComponent.data("topic")) === "InteractionComponent"},
            WorkspaceExample: {parent: "example", className: "WorkspaceExampleIC", condition: async () => (await this.#interactionComponent.data("topic")) === "Workspace"},
            APIExample: {parent: "example", className: "APIExampleIC", condition: async () => (await this.#interactionComponent.data("topic")) === "API"},
            AIAgentExample: {parent: "example", className: "AIAgentExampleIC", condition: async () => (await this.#interactionComponent.data("topic")) === "AI Agent"},
            CollectionExample: {parent: "example", className: "CollectionExampleIC", condition: async () => (await this.#interactionComponent.data("topic")) === "Collection"},
            FabElementExample: {parent: "example", className: "FabElementExampleIC", condition: async () => (await this.#interactionComponent.data("topic")) === "FabElement"},
            WidgetsExample: {parent: "example", className: "WidgetsExampleIC", condition: async () => (await this.#interactionComponent.data("topic")) === "Widgets"},
            DomainModelExample: {parent: "example", className: "DomainModelExampleIC", condition: async () => (await this.#interactionComponent.data("topic")) === "Domain Model"},
            KuinuProtocolExample: {parent: "example", className: "KuinuProtocolExampleIC", condition: async () => (await this.#interactionComponent.data("topic")) === "Kuinu Protocol"},
            observation: {parent: this, className: "BasicInteractionComponent", style: [{when: {}, style: {display: "grid", gap: "8px", minWidth: "0", padding: "12px", backgroundColor: "#F3F4EF", borderRadius: "8px"}}]},
            observationTitle: {parent: "observation", className: "FabElement", parameters: {tag: "span", innerHTML: () => this.#escape(this.#observation)}},
            source: {parent: this, className: "BasicInteractionComponent", style: [{when: {}, style: {display: "grid", gap: "8px", minWidth: "0"}}]},
            sourceTitle: {parent: "source", className: "FabElement", parameters: {tag: "span", innerHTML: () => this.#sourceOpen ? "Hide runtime source" : "Show runtime source"}, events: [{event: "click", function: async () => {this.#sourceOpen = !this.#sourceOpen; await this.#interactionComponent.refreshInteractionComponent("sourceTitle"); await this.#interactionComponent.refreshInteractionComponent("sourceBody")}}], style: [{when: {}, style: {cursor: "pointer", fontWeight: "bold"}}]},
            sourceBody: {parent: "source", className: "FabElement", parameters: {tag: "span", innerHTML: async () => this.#escape((await this.#exampleKey()) === "Orchestrator" ? orchestratorDemoSources[this.#selectedDemoComponent] : exampleSources[await this.#exampleKey()])}, style: [{when: {}, style: {display: () => this.#sourceOpen ? "block" : "none", whiteSpace: "pre-wrap", overflowWrap: "anywhere", fontFamily: "monospace", backgroundColor: "#111111", color: "#C7F000", padding: "12px"}}]},
            demoPicker: {parent: "example", className: "FabElement", condition: async () => (await this.#interactionComponent.data("topic")) === "Orchestrator",
                parameters: {tag: "span", innerHTML: () => '<label>Inspect component: <select data-demo-picker style="font:inherit;max-width:100%">' + Object.keys(this.#orchestratorDemoDeclarations).map(name => '<option value="' + name + '"' + (name === this.#selectedDemoComponent ? " selected" : "") + '>' + name + '</option>').join("") + "</select></label>"},
                events: [{event: "change", function: async event => {
                    if (!Object.hasOwn(this.#orchestratorDemoDeclarations, event.target.value)) return
                    this.#selectedDemoComponent = event.target.value
                    await this.#interactionComponent.refreshInteractionComponent("sourceBody")
                    await this.#interactionComponent.refreshInteractionComponent("protocolBody")
                }}],
                style: [{when: {}, style: {fontSize: "13px", padding: "4px 8px", maxWidth: "100%", backgroundColor: "#fff"}}]},
            protocolButton: {parent: "example", className: "FabElement", parameters: {tag: "span", innerHTML: "&lt;/&gt; Protocol"}, events: [{event: "click", function: async () => {this.#protocolOpen = true; await this.#interactionComponent.refreshInteractionComponent("protocolOverlay")}}], style: [{when: {}, style: {cursor: "pointer", fontWeight: "bold"}}]},
            protocolOverlay: {parent: this, className: "BasicInteractionComponent", style: [{when: {}, style: {display: () => this.#protocolOpen ? "grid" : "none", position: "fixed", inset: "0", zIndex: "10000", backgroundColor: "#0009", placeItems: "center"}}]},
            protocolPanel: {parent: "protocolOverlay", className: "BasicInteractionComponent", style: [{when: {}, style: {display: "grid", width: "min(720px, 90vw)", maxHeight: "85vh", overflow: "auto", backgroundColor: "#111111", color: "#C7F000", padding: "16px", borderRadius: "8px"}}]},
            protocolClose: {parent: "protocolPanel", className: "FabElement", parameters: {tag: "span", innerHTML: "Close ×"}, events: [{event: "click", function: async () => {this.#protocolOpen = false; await this.#interactionComponent.refreshInteractionComponent("protocolOverlay")}}], style: [{when: {}, style: {cursor: "pointer", textAlign: "right"}}]},
            protocolBody: {parent: "protocolPanel", className: "FabElement", parameters: {tag: "span", innerHTML: async () => this.#escape(JSON.stringify((await this.#exampleKey()) === "Orchestrator" ? this.#orchestratorDemoDeclarations[this.#selectedDemoComponent] : this.#exampleDeclarations[await this.#exampleKey()], null, 2))}, style: [{when: {}, style: {whiteSpace: "pre-wrap", overflowWrap: "anywhere", fontFamily: "monospace"}}]}
        }})
    })

    #orchestratorDemoDeclarations = {OrchestratorExampleIC: OrchestratorExampleIC.declaration, BakeryWorkflowIC: BakeryWorkflowIC.declaration, OrderProcessingIC: OrderProcessingIC.declaration, OrdersAPIIC: OrdersAPIIC.declaration, OrdersIC: OrdersIC.declaration, PizzaProductionIC: PizzaProductionIC.declaration, PizzaConsumerIC: PizzaConsumerIC.declaration}

    #exampleDeclarations = {Orchestrator: OrchestratorExampleIC.declaration, InteractionComponent: InteractionComponentExampleIC.declaration, Workspace: WorkspaceExampleIC.declaration, API: APIExampleIC.declaration, AIAgent: AIAgentExampleIC.declaration, Collection: CollectionExampleIC.declaration, FabElement: FabElementExampleIC.declaration, Widgets: WidgetsExampleIC.declaration, DomainModel: DomainModelExampleIC.declaration, KuinuProtocol: KuinuProtocolExampleIC.declaration}

    async #exampleKey() {
        return (await this.#interactionComponent.data("topic")).replaceAll(" ", "")
    }

    async #documentedResponsibilities() {
        const entry = componentDetails[await this.#exampleKey()]
        const responsibilities = entry?.components.flatMap(component => component.responsibilities) ?? []
        if (responsibilities.length) return responsibilities
        const referenceBullets = entry?.reference?.split("\n").filter(line => line.startsWith("- ")).map(line => line.slice(2)) ?? []
        if (referenceBullets.length) return referenceBullets
        return await this.#interactionComponent.data("responsibilities")
    }

    async #detailsMarkup() {
        const entry = componentDetails[await this.#exampleKey()]
        if (!entry) return "<p>Component reference unavailable.</p>"
        const heading = label => "<p style='font-weight:bold;margin:12px 0 4px'>" + this.#escape(label) + "</p>"
        const paragraph = value => "<p style='margin:4px 0 8px'>" + this.#escape(value) + "</p>"
        const list = values => "<ul>" + values.map(value => "<li>" + this.#escape(value) + "</li>").join("") + "</ul>"
        let body = ""
        if (entry.reference) {
            body += heading("Reference: " + entry.file)
            body += entry.reference.split("\n\n").map(block => {
                if (block.startsWith("#")) return heading(block.replace(/^#+\s*/, ""))
                if (block.startsWith("- ")) return list(block.split("\n").map(line => line.replace(/^- /, "")))
                if (block.startsWith("\x60\x60\x60")) return "<pre style='white-space:pre-wrap;overflow-wrap:anywhere'>" + this.#escape(block.replace(/^\x60\x60\x60[^\n]*\n|\n\x60\x60\x60$/g, "")) + "</pre>"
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
}
