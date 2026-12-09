import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class AgentResponseComponent extends InteractionComponent {
    static declaration = {
        layer: "AgentResponseComponent",
        semantics: {purpose: "Display the agent's human-readable response"},
        intentContract: {inbound: {showAgentResponse: {}}, outbound: {}}
    }
    #message = "Ask me about our pizzas!"
    #interactionComponent = this.defineInteractionComponent({
        layer: AgentResponseComponent.declaration.layer,
        intentMapping: () => ({inbound: {showAgentResponse: [{action: "showAgentResponse"}]}}),
        dataModel: () => ({}),
        stateMachine: () => ({defaultState: "Default", rules: {Default: {definition: {id: 0, priority: 0}, actions: {
            showAgentResponse: {interState: "Default", target: "Default", action: async ({message}) => {
                this.#message = message
                await this.#interactionComponent.refreshInteractionComponent("message")
            }}
        }}}}),
        UIdefinition: () => ({default: {
            innerShell: {parent: this, className: "BasicInteractionComponent", style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "12px", padding: breakpoint === "mobile" ? "14px" : "20px", margin: "6px", backgroundColor: "#f5f6f2", color: "#252923", borderRadius: "12px", minWidth: "0"}}))},
            heading: {parent: "innerShell", className: "FabElement", parameters: {tag: "span", innerHTML: "Agent response"}, style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {fontSize: "18px", fontWeight: "bold"}}))},
            message: {parent: "innerShell", className: "FabElement", parameters: {tag: "span", innerHTML: () => this.#message.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: "block", whiteSpace: "pre-wrap", lineHeight: "1.5", fontSize: "16px"}}))}
        }})
    })
}
