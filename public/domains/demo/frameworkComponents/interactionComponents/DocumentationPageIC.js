import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class DocumentationPageIC extends InteractionComponent {
    static declaration = {
        layer: "DocumentationPageIC",
        semantics: {purpose: "Provide the shared structure for interactive framework documentation"},
        dataContract: {
            input: {value: {title: {dataType: "string"}, description: {dataType: "string"}, responsibilities: {dataType: "array"}}, binding: {}, callback: {}},
            output: {value: {}, binding: {}, callback: {}}
        },
        intentContract: {inbound: {}, outbound: {}}
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: DocumentationPageIC.declaration.layer,
        dataModel: () => ({
            title: {dataType: "string", resolve: [{method: "value", source: "title"}]},
            description: {dataType: "string", resolve: [{method: "value", source: "description"}]},
            responsibilities: {dataType: "array", resolve: [{method: "value", source: "responsibilities"}]}
        }),
        UIdefinition: () => ({default: {
            heading: {parent: this, className: "FabElement", parameters: {tag: "span", innerHTML: async () => "<h1>" + this.#escape(await this.#interactionComponent.data("title")) + "</h1>"}},
            description: {parent: this, className: "FabElement", parameters: {tag: "span", innerHTML: async () => this.#escape(await this.#interactionComponent.data("description"))}},
            responsibilities: {parent: this, className: "FabElement", parameters: {tag: "span", innerHTML: async () => "<h3>Responsibilities</h3><ul>" + (await this.#interactionComponent.data("responsibilities")).map(item => "<li>" + this.#escape(item) + "</li>").join("") + "</ul>"}},
            example: {parent: this, className: "BasicInteractionComponent", style: [{when: {}, style: {display: "grid", gap: "8px", minWidth: "0", padding: "12px", backgroundColor: "#E7F0F8", borderRadius: "8px"}}]},
            exampleTitle: {parent: "example", className: "FabElement", parameters: {tag: "span", innerHTML: "Interactive example — pending implementation"}},
            observation: {parent: this, className: "BasicInteractionComponent", style: [{when: {}, style: {display: "grid", gap: "8px", minWidth: "0", padding: "12px", backgroundColor: "#F3F4EF", borderRadius: "8px"}}]},
            observationTitle: {parent: "observation", className: "FabElement", parameters: {tag: "span", innerHTML: "Interaction observation — pending implementation"}},
            source: {parent: this, className: "BasicInteractionComponent", style: [{when: {}, style: {display: "grid", gap: "8px", minWidth: "0"}}]},
            sourceTitle: {parent: "source", className: "FabElement", parameters: {tag: "span", innerHTML: "Runtime source — pending implementation"}}
        }})
    })

    #escape(value) {
        return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    }
}
