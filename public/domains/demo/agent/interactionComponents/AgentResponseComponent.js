import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class AgentResponseComponent extends InteractionComponent {
    static declaration = {
        layer: "AgentResponseComponent",
        semantics: {description: "Displays the human-readable message supplied by its owner.", concepts: ["kuinu.webPage.frameworkDocumentation:aiAgent"], purpose: "Display the agent's human-readable response"},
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
            innerShell: {parent: this, className: "BasicInteractionComponent", style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: "grid", gridTemplateColumns: "40px minmax(0, 1fr)", gap: "12px", padding: breakpoint === "mobile" ? "14px" : "20px", margin: "6px", backgroundColor: "#f3f4ef", color: "#252923", borderRadius: "12px", minWidth: "0", maxWidth: "100%", boxSizing: "border-box", height: "100%"}}))},
            avatar: {parent: "innerShell", className: "FabElement", parameters: {tag: "span"}, style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: "block", width: "40px", height: "40px", backgroundImage: 'url("' + new URL("../../../../kuinuCore/resources/kuinuCompactRound.png", import.meta.url).href + '")', backgroundSize: "contain", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}))},
            heading: {parent: "innerShell", className: "FabElement", parameters: {tag: "span", innerHTML: "Agent response"}, style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {fontSize: "22px", fontWeight: "bold", alignSelf: "center"}}))},
            message: {parent: "innerShell", className: "FabElement", parameters: {tag: "span", innerHTML: () => this.#message.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: "block", gridColumn: "1 / -1", whiteSpace: "pre-wrap", minWidth: "0", maxWidth: "100%", overflowWrap: "anywhere", lineHeight: "1.5", fontSize: "16px"}}))}
        }})
    })
}
