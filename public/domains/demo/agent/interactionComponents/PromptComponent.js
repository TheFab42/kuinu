import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class PromptComponent extends InteractionComponent {
    static declaration = {
        layer: "PromptComponent",
        semantics: {purpose: "Collect natural language input"},
        intentContract: {inbound: {click: {}}, outbound: {promptSubmitted: {}}}
    }
    #prompt = ""
    #interactionComponent = this.defineInteractionComponent({
        layer: PromptComponent.declaration.layer,
        intentMapping: () => ({inbound: {click: [{action: "submit"}]}}),
        dataModel: () => ({}),
        stateMachine: () => ({defaultState: "Default", rules: {Default: {definition: {id: 0, priority: 0}, actions: {submit: {interState: "Default", target: "Default", action: async () => await this.#interactionComponent.intent2Owner({type: "promptSubmitted", intent: {prompt: this.#prompt}})}}}}}),
        UIdefinition: () => ({default: {
            innerShell: {parent: this, className: "BasicInteractionComponent", style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "12px", padding: breakpoint === "mobile" ? "14px" : "20px", margin: "6px", backgroundColor: "#f5f6f2", color: "#252923", borderRadius: "12px", minWidth: "0"}}))},
            heading: {parent: "innerShell", className: "FabElement", parameters: {tag: "span", innerHTML: "Ask the agent"}, style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {fontSize: "18px", fontWeight: "bold"}}))},
            input: {parent: "innerShell", className: "FabElement", parameters: {tag: "textarea"},
                events: [{event: "input", function: event => {this.#prompt = event.target.value}}],
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {width: "100%", boxSizing: "border-box", minHeight: breakpoint === "mobile" ? "120px" : "100px", padding: "12px", borderRadius: "8px", fontSize: "16px"}}))},
            submit: {parent: "innerShell", className: "IconButton", domain: "kuinu.demo",
                contractFulfillment: {binding: {picture: () => "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='none' stroke='%23252923' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' d='M3 11l18-8-8 18-2-8-8-2zm8 2L21 3'/%3E%3C/svg%3E", backgroundColor: () => "#C7F000"}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {justifySelf: "end"}}))}
        }})
    })
}
