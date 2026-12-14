import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class AgentResponseComponent extends InteractionComponent {
    static declaration = {
        identity: {
            id: "AgentResponseComponent",
            name: "Agent Response Component",
            type: "InteractionComponent"
        },

        semantics: {description: "Displays the human-readable message supplied by its owner.",  purpose: "Display the agent's human-readable response"},
        relations: {represents: ["kuinu.webPage.frameworkDocumentation:aiAgent"]},

        layer: {
            dataContract: {input: {value: {heading: {dataType: "string", optional: true}, initialMessage: {dataType: "string", optional: true}, compact: {dataType: "boolean", optional: true}, fillHeight: {dataType: "boolean", optional: true}}, binding: {}, callback: {}}},
            intentContract: {inbound: {showAgentResponse: {}}, outbound: {}},

            intentMapping: ({
                inbound: {showAgentResponse: [{action: "showAgentResponse"}]}
            }),

            dataModel: ({
                fillHeight: {dataType: "boolean", defaultValue: false, resolve: [{method: "value", source: "fillHeight"}]},
                heading: {dataType: "string", defaultValue: "Agent response", resolve: [{method: "value", source: "heading"}]},
                compact: {dataType: "boolean", defaultValue: false, resolve: [{method: "value", source: "compact"}]},
                initialMessage: {dataType: "string", defaultValue: "Ask me about our pizzas!", resolve: [{method: "value", source: "initialMessage"}]}
            }),

            stateMachine: ({
                defaultState: "Default",

                rules: {Default: {definition: {id: 0, priority: 0}, actions: {
                    showAgentResponse: {interState: "Default", target: "Default", action: "Default_showAgentResponse"}
                }}}
            })
        }
    }
    #message = null
    #interactionComponent = this.defineInteractionComponent({
        layer: AgentResponseComponent.declaration.identity.id,

        UIdefinition: () => ({default: {
            innerShell: {parent: this, className: "BasicInteractionComponent", style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: "grid", gridTemplateColumns: async () => (await this.#interactionComponent.data("compact")) ? "28px minmax(0, 1fr)" : "40px minmax(0, 1fr)", gridTemplateRows: "auto minmax(0, 1fr)", alignContent: "start", alignItems: "start", gap: async () => (await this.#interactionComponent.data("compact")) ? "10px" : "12px", padding: async () => (await this.#interactionComponent.data("compact")) ? "16px" : breakpoint === "mobile" ? "14px" : "20px", margin: async () => (await this.#interactionComponent.data("compact")) ? "0" : "6px", backgroundColor: "#f3f4ef", color: "#252923", borderRadius: "12px", minWidth: "0", maxWidth: "100%", boxSizing: "border-box", height: "100%", minHeight: "0", overflow: async () => (await this.#interactionComponent.data("fillHeight")) ? "hidden" : "visible"}}))},
            avatar: {parent: "innerShell", className: "FabElement", parameters: {tag: "span"}, style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: "block", gridRow: "1", gridColumn: "1", alignSelf: "center", width: async () => (await this.#interactionComponent.data("compact")) ? "28px" : "40px", height: async () => (await this.#interactionComponent.data("compact")) ? "28px" : "40px", backgroundImage: 'url("' + new URL("../../../../kuinuCore/resources/kuinuCompactRound.png", import.meta.url).href + '")', backgroundSize: "contain", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}))},
            heading: {parent: "innerShell", className: "FabElement", parameters: {tag: "span", innerHTML: async () => String((await this.#interactionComponent.data("heading")) ?? "Agent response").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")}, style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {gridRow: "1", gridColumn: "2", fontSize: async () => (await this.#interactionComponent.data("compact")) ? "16px" : "22px", fontWeight: "bold", alignSelf: "center"}}))},
            message: {parent: "innerShell", className: "FabElement", parameters: {tag: "span", innerHTML: async () => (this.#message ?? (await this.#interactionComponent.data("initialMessage")) ?? "Ask me about our pizzas!").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: "block", gridColumn: "1 / -1", gridRow: "2", alignSelf: "stretch", boxSizing: "border-box", paddingRight: "6px", whiteSpace: "pre-wrap", minHeight: "0", overflowY: async () => (await this.#interactionComponent.data("fillHeight")) ? "auto" : "visible", minWidth: "0", maxWidth: "100%", overflowWrap: "anywhere", lineHeight: "1.4", fontSize: async () => (await this.#interactionComponent.data("compact")) ? "14px" : "16px"}}))}
        }}),

        actions: {
            Default_showAgentResponse: async ({message}) => {
                this.#message = message
                await this.#interactionComponent.refreshInteractionComponent("message")
            }
        }
    })
}
