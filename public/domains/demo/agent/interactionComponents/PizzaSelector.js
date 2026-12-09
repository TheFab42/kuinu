import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class PizzaSelector extends InteractionComponent {
    static declaration = {
        layer: "PizzaSelector",
        semantics: {purpose: "Pizza selector — Margherita, Diavola, Prosciutto, Hawaii"},
        intentContract: {inbound: {}, outbound: {}}
    }
    #interactionComponent = this.defineInteractionComponent({
        layer: PizzaSelector.declaration.layer,
        intentMapping: () => ({inbound: {}}),
        dataModel: () => ({}),
        stateMachine: () => ({defaultState: "Default", rules: {Default: {definition: {id: 0, priority: 0}, actions: {}}}}),
        UIdefinition: () => ({default: {
            label: {parent: this, className: "TextElement", contractFulfillment: {binding: {value: () => "Pizza selector — Margherita, Diavola, Prosciutto, Hawaii"}}, style: [{style: {fontSize: "18px", padding: "16px"}}]}
        }})
    })
}
