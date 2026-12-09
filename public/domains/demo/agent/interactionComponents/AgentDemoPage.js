import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class AgentDemoPage extends InteractionComponent {
    static declaration = {
        layer: "AgentDemoPage",
        semantics: {purpose: "Compose the prompt, pizza selector and result panels"},
        intentContract: {inbound: {}, outbound: {}}
    }
    #interactionComponent = this.defineInteractionComponent({
        layer: AgentDemoPage.declaration.layer,
        intentMapping: () => ({inbound: {}}),
        dataModel: () => ({}),
        stateMachine: () => ({defaultState: "Default", rules: {Default: {definition: {id: 0, priority: 0}, actions: {}}}}),
        UIdefinition: () => ({
            default: {
                shell: {parent: this, className: "BasicInteractionComponent", style: [{style: {display: "grid", gap: "20px", padding: "24px"}}]},
                title: {parent: "shell", className: "TextElement", contractFulfillment: {binding: {value: () => "Agent & Intent PoC"}}, style: [{style: {fontSize: "28px"}}]},
                prompt: {parent: "shell", className: "PromptComponent", domain: "kuinu.demo"},
                selector: {parent: "shell", className: "PizzaSelector", domain: "kuinu.demo"},
                result: {parent: "shell", className: "ResultComponent", domain: "kuinu.demo"}
            }
        })
    })
}
