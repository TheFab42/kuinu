import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class ResultComponent extends InteractionComponent {
    static declaration = {
        layer: "ResultComponent",
        semantics: {purpose: "Result — waiting for interaction"},
        intentContract: {inbound: {}, outbound: {}}
    }
    #interactionComponent = this.defineInteractionComponent({
        layer: ResultComponent.declaration.layer,
        intentMapping: () => ({inbound: {}}),
        dataModel: () => ({}),
        stateMachine: () => ({defaultState: "Default", rules: {Default: {definition: {id: 0, priority: 0}, actions: {}}}}),
        UIdefinition: () => ({default: {
            label: {parent: this, className: "TextElement", contractFulfillment: {binding: {value: () => "Result — waiting for interaction"}}, style: [{style: {fontSize: "18px", padding: "16px"}}]}
        }})
    })
}
