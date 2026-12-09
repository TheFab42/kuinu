import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class PromptComponent extends InteractionComponent {
    static declaration = {
        layer: "PromptComponent",
        semantics: {purpose: "Prompt — natural language input"},
        intentContract: {inbound: {}, outbound: {}}
    }
    #interactionComponent = this.defineInteractionComponent({
        layer: PromptComponent.declaration.layer,
        intentMapping: () => ({inbound: {}}),
        dataModel: () => ({}),
        stateMachine: () => ({defaultState: "Default", rules: {Default: {definition: {id: 0, priority: 0}, actions: {}}}}),
        UIdefinition: () => ({default: {
            label: {parent: this, className: "TextElement", contractFulfillment: {binding: {value: () => "Prompt — natural language input"}}, style: [{style: {fontSize: "18px", padding: "16px"}}]}
        }})
    })
}
