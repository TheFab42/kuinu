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
            message: {parent: this, className: "FabElement", parameters: {tag: "span", innerHTML: () => this.#message.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")},
                style: [{style: {display: "block", whiteSpace: "pre-wrap", lineHeight: "1.5", fontSize: "16px"}}]}
        }})
    })
}
