import { InteractionComponent } from "kuinu/InteractionComponent.js"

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
            heading: {parent: this, className: "FabElement", parameters: {tag: "span", innerHTML: async () => "<h1>" + this.#escape(await this.#interactionComponent.data("title")) + "</h1>"}},
            description: {parent: this, className: "FabElement", parameters: {tag: "span", innerHTML: async () => this.#escape(await this.#interactionComponent.data("description"))}},
            responsibilities: {parent: this, className: "FabElement", parameters: {tag: "span", innerHTML: async () => "<h3>Responsibilities</h3><ul>" + (await this.#interactionComponent.data("responsibilities")).map(item => "<li>" + this.#escape(item) + "</li>").join("") + "</ul>"}},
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
            sourceTitle: {parent: "source", className: "FabElement", parameters: {tag: "span", innerHTML: "Runtime source — pending implementation"}}
        }})
    })

    #escape(value) {
        return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    }
}
