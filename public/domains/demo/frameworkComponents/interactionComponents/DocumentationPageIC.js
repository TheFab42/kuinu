import { InteractionComponent } from "kuinu/InteractionComponent.js"
import { OrchestratorExampleIC } from "./OrchestratorExampleIC.js"
import { InteractionComponentExampleIC } from "./InteractionComponentExampleIC.js"
import { WorkspaceExampleIC } from "./WorkspaceExampleIC.js"
import { APIExampleIC } from "./APIExampleIC.js"
import { AIAgentExampleIC } from "./AIAgentExampleIC.js"
import { CollectionExampleIC } from "./CollectionExampleIC.js"
import { FabElementExampleIC } from "./FabElementExampleIC.js"
import { WidgetsExampleIC } from "./WidgetsExampleIC.js"
import { DomainModelExampleIC } from "./DomainModelExampleIC.js"
import { KuinuProtocolExampleIC } from "./KuinuProtocolExampleIC.js"
import { exampleSources } from './exampleSources.js'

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
            responsibilities: {parent: this, className: "FabElement", parameters: {tag: "span", innerHTML: async () => "<strong>Responsibilities</strong><ul>" + (await this.#interactionComponent.data("responsibilities")).map(item => "<li>" + this.#escape(item) + "</li>").join("") + "</ul>"}, style: [{when: {}, style: {fontSize: "16px", color: "#666b62", fontWeight: "normal"}}]},
            example: {parent: this, className: "BasicInteractionComponent", style: [{when: {}, style: {display: "grid", gap: "8px", minWidth: "0", padding: "12px", backgroundColor: "#E7F0F8", borderRadius: "8px"}}]},
            exampleTitle: {parent: "example", className: "FabElement", parameters: {tag: "span", innerHTML: "Educational IC simulation — not the represented runtime role"}},
            OrchestratorExample: {parent: "example", className: "OrchestratorExampleIC", condition: async () => (await this.#interactionComponent.data("topic")) === "Orchestrator"},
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
            sourceBody: {parent: "source", className: "FabElement", parameters: {tag: "span", innerHTML: async () => this.#escape(exampleSources[await this.#exampleKey()])}, style: [{when: {}, style: {display: () => this.#sourceOpen ? "block" : "none", whiteSpace: "pre-wrap", overflowWrap: "anywhere", fontFamily: "monospace", backgroundColor: "#111111", color: "#C7F000", padding: "12px"}}]},
            protocolButton: {parent: "example", className: "FabElement", parameters: {tag: "span", innerHTML: "&lt;/&gt; Protocol"}, events: [{event: "click", function: async () => {this.#protocolOpen = true; await this.#interactionComponent.refreshInteractionComponent("protocolOverlay")}}], style: [{when: {}, style: {cursor: "pointer", fontWeight: "bold"}}]},
            protocolOverlay: {parent: this, className: "BasicInteractionComponent", style: [{when: {}, style: {display: () => this.#protocolOpen ? "grid" : "none", position: "fixed", inset: "0", zIndex: "10000", backgroundColor: "#0009", placeItems: "center"}}]},
            protocolPanel: {parent: "protocolOverlay", className: "BasicInteractionComponent", style: [{when: {}, style: {display: "grid", width: "min(720px, 90vw)", maxHeight: "85vh", overflow: "auto", backgroundColor: "#111111", color: "#C7F000", padding: "16px", borderRadius: "8px"}}]},
            protocolClose: {parent: "protocolPanel", className: "FabElement", parameters: {tag: "span", innerHTML: "Close ×"}, events: [{event: "click", function: async () => {this.#protocolOpen = false; await this.#interactionComponent.refreshInteractionComponent("protocolOverlay")}}], style: [{when: {}, style: {cursor: "pointer", textAlign: "right"}}]},
            protocolBody: {parent: "protocolPanel", className: "FabElement", parameters: {tag: "span", innerHTML: async () => this.#escape(JSON.stringify(this.#exampleDeclarations[await this.#exampleKey()], null, 2))}, style: [{when: {}, style: {whiteSpace: "pre-wrap", overflowWrap: "anywhere", fontFamily: "monospace"}}]}
        }})
    })

    #exampleDeclarations = {Orchestrator: OrchestratorExampleIC.declaration, InteractionComponent: InteractionComponentExampleIC.declaration, Workspace: WorkspaceExampleIC.declaration, API: APIExampleIC.declaration, AIAgent: AIAgentExampleIC.declaration, Collection: CollectionExampleIC.declaration, FabElement: FabElementExampleIC.declaration, Widgets: WidgetsExampleIC.declaration, DomainModel: DomainModelExampleIC.declaration, KuinuProtocol: KuinuProtocolExampleIC.declaration}

    async #exampleKey() {
        return (await this.#interactionComponent.data("topic")).replaceAll(" ", "")
    }

    #escape(value) {
        return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    }
}
