import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class ResultComponent extends InteractionComponent {
    static declaration = {
        layer: "ResultComponent",
        semantics: {purpose: "Display actual intent responses"},
        intentContract: {inbound: {showResult: {}}, outbound: {}}
    }
    #result = "Waiting for interaction"
    #interactionComponent = this.defineInteractionComponent({
        layer: ResultComponent.declaration.layer,
        intentMapping: () => ({inbound: {showResult: [{action: "showResult"}]}}),
        dataModel: () => ({}),
        stateMachine: () => ({defaultState: "Default", rules: {Default: {definition: {id: 0, priority: 0}, actions: {
            showResult: {interState: "Default", target: "Default", action: async args => {
                this.#result = JSON.stringify(args, null, 2)
                await this.#interactionComponent.refreshInteractionComponent("result")
            }}
        }}}}),
        UIdefinition: () => ({default: {
            result: {parent: this, className: "FabElement", parameters: {tag: "span", innerHTML: () => this.#result.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")},
                style: [{when: {breakpoint: "screen"}, style: {display: "block", whiteSpace: "pre-wrap", fontFamily: "monospace", fontSize: "13px", overflowWrap: "anywhere", padding: "8px"}}]}
        }})
    })
}
