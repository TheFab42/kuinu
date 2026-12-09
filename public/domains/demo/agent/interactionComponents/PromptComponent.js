import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class PromptComponent extends InteractionComponent {
    static declaration = {
        layer: "PromptComponent",
        semantics: {purpose: "Collect natural language input"},
        intentContract: {inbound: {}, outbound: {promptSubmitted: {}}}
    }
    #prompt = ""
    #interactionComponent = this.defineInteractionComponent({
        layer: PromptComponent.declaration.layer,
        intentMapping: () => ({inbound: {}}),
        dataModel: () => ({}),
        stateMachine: () => ({defaultState: "Default", rules: {Default: {definition: {id: 0, priority: 0}, actions: {}}}}),
        UIdefinition: () => ({default: {
            shell: {parent: this, className: "BasicInteractionComponent", style: [{style: {padding: "20px", border: "1px solid #aaa", borderRadius: "12px"}}]},
            input: {parent: "shell", className: "FabElement", parameters: {tag: "textarea"},
                events: [{event: "input", function: event => {this.#prompt = event.target.value}}],
                style: [{when: {breakpoint: "screen"}, style: {width: "100%", boxSizing: "border-box", minHeight: "100px", padding: "12px", borderRadius: "8px", fontSize: "16px"}}]},
            submit: {parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: "Send prompt"},
                events: [{event: "click", function: () => this.#interactionComponent.intent2Owner({type: "promptSubmitted", intent: {prompt: this.#prompt}})}],
                style: [{when: {breakpoint: "screen"}, style: {display: "inline-block", cursor: "pointer", padding: "12px 20px", backgroundColor: "#C7F000", color: "#222", borderRadius: "8px", marginTop: "10px", fontWeight: "bold"}}]}
        }})
    })
}
