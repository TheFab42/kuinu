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
            shell: {parent: this, className: "BasicInteractionComponent"},
            input: {parent: "shell", className: "FabElement", parameters: {tag: "textarea"},
                events: [{event: "input", function: event => {this.#prompt = event.target.value}}],
                style: [{when: {breakpoint: "screen"}, style: {width: "90%", minHeight: "70px"}}]},
            submit: {parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: "Send prompt"},
                events: [{event: "click", function: () => this.#interactionComponent.intent2Owner({type: "promptSubmitted", intent: {prompt: this.#prompt}})}],
                style: [{when: {breakpoint: "screen"}, style: {display: "block", cursor: "pointer", padding: "12px"}}]}
        }})
    })
}
