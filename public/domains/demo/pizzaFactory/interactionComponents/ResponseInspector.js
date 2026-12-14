import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class ResponseInspector extends InteractionComponent {
    static declaration = {
        identity: {
            id: "ResponseInspector",
            name: "Response Inspector",
            type: "InteractionComponent"
        },

        semantics: {description: "Displays the bound protocol response, outcome and expandable details.",  purpose: "Inspect a protocol response"},
        relations: {represents: ["kuinu.webPage.frameworkDocumentation:kuinuProtocol"]},

        layer: {
            dataContract: {input: {value: {}, binding: {response: {dataType: "object"}}, callback: {}}},
            intentContract: {inbound: {refreshResponse: {}}, outbound: {}},

            intentMapping: ({
                inbound: {refreshResponse: [{action: "refreshResponse"}]}
            }),

            dataModel: ({
                response: {dataType: "object", resolve: [{method: "binding", source: "response"}]}
            }),

            stateMachine: ({
                defaultState: "Available",

                rules: {
                    Available: {definition: {id: 0, priority: 0}, actions: {
                        refreshResponse: {action: "Available_refreshResponse"}
                    }}
                }
            })
        }
    }

    #open = false
    #interactionComponent = this.defineInteractionComponent({
        layer: ResponseInspector.declaration.identity.id,

        UIdefinition: () => ({default: {
            shell: {parent: this, className: "BasicInteractionComponent", style: [{when: {}, style: {display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", gap: "4px", backgroundColor: "#ffffff", border: "1px solid #aeb5a7", borderRadius: "8px", padding: "8px", minWidth: "0"}}]},
            summary: {parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: async () => {
                const entry = await this.#interactionComponent.data("response")
                if (!entry?.response) return "No action yet"
                const response = entry.response
                return this.#escape([entry.action, response.outcome, response.context?.reason, typeof response.result === "boolean" ? "Result: " + response.result : null].filter(value => value != null).join("\n"))
            }}, style: [{when: {}, style: {fontSize: "12px", whiteSpace: "pre-wrap", overflowWrap: "anywhere"}}]},
            inspect: {parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: "&lt;/&gt;"}, events: [{event: "click", function: async () => {
                this.#open = true
                await this.#interactionComponent.refreshInteractionComponent("details")
                await this.#interactionComponent.refreshInteractionComponent("overlay")
            }}], style: [{when: {}, style: {cursor: "pointer", fontSize: "12px", fontWeight: "bold", alignSelf: "start"}}]},
            overlay: {parent: "shell", className: "FabElement", parameters: {tag: "div"}, style: [{when: () => this.#open, style: {display: "grid", position: "fixed", inset: "0", zIndex: "10000", backgroundColor: "#0009", placeItems: "center", padding: "16px"}}, {when: () => !this.#open, style: {display: "none"}}]},
            panel: {parent: "overlay", className: "BasicInteractionComponent", style: [{when: {}, style: {display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", width: "min(720px, 90vw)", maxHeight: "85vh", overflow: "auto", backgroundColor: "#111111", color: "#C7F000", borderRadius: "10px", padding: "16px", gap: "12px"}}]},
            title: {parent: "panel", className: "FabElement", parameters: {tag: "span", innerHTML: "Protocol Response"}, style: [{when: {}, style: {fontWeight: "bold"}}]},
            close: {parent: "panel", className: "FabElement", parameters: {tag: "span", innerHTML: "&#10005;"}, events: [{event: "click", function: async () => {
                this.#open = false
                await this.#interactionComponent.refreshInteractionComponent("overlay")
            }}], style: [{when: {}, style: {cursor: "pointer", fontSize: "20px"}}]},
            details: {parent: "panel", className: "FabElement", parameters: {tag: "span", innerHTML: async () => this.#escape(JSON.stringify(await this.#interactionComponent.data("response"), null, 2) ?? "No response")}, style: [{when: {}, style: {gridColumn: "1 / -1", fontFamily: "monospace", fontSize: "13px", whiteSpace: "pre-wrap", overflowWrap: "anywhere"}}]}
        }}),

        actions: {
            Available_refreshResponse: async () => {
                await this.#interactionComponent.refreshInteractionComponent("summary")
                await this.#interactionComponent.refreshInteractionComponent("details")
            }
        }
    })

    #escape(text) {
        return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    }
}
