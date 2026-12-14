import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class ResultComponent extends InteractionComponent {
    static declaration = {
        identity: {
            id: "ResultComponent",
            name: "Result Component",
            type: "InteractionComponent"
        },

        semantics: {description: "Displays the actual response payload as formatted JSON.",  purpose: "Display actual intent responses"},
        relations: {represents: ["kuinu.webPage.frameworkDocumentation:kuinuProtocol"]},

        layer: {
            intentContract: {inbound: {showResult: {}}, outbound: {}},

            intentMapping: ({
                inbound: {showResult: [{action: "showResult"}]}
            }),

            dataModel: ({}),

            stateMachine: ({
                defaultState: "Default",

                rules: {Default: {definition: {id: 0, priority: 0}, actions: {
                    showResult: {interState: "Default", target: "Default", action: "Default_showResult"}
                }}}
            })
        }
    }
    #result = "Waiting for interaction"
    #interactionComponent = this.defineInteractionComponent({
        layer: ResultComponent.declaration.identity.id,

        UIdefinition: () => ({default: {
            innerShell: {parent: this, className: "BasicInteractionComponent", style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "12px", padding: breakpoint === "mobile" ? "14px" : "20px", margin: "6px", backgroundColor: "#242822", color: "#e5e9de", borderRadius: "12px", minWidth: "0"}}))},
            eyebrow: {parent: "innerShell", className: "FabElement", parameters: {tag: "span", innerHTML: "03 / PROTOCOL INSPECTOR"}, style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {fontSize: "11px", letterSpacing: "1.5px", color: "#C7F000"}}))},
            heading: {parent: "innerShell", className: "FabElement", parameters: {tag: "span", innerHTML: "Protocol inspector"}, style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {fontSize: "22px", fontWeight: "bold"}}))},
            result: {parent: "innerShell", className: "FabElement", parameters: {tag: "span", innerHTML: () => this.#result.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: "block", whiteSpace: "pre-wrap", fontFamily: "monospace", fontSize: "13px", overflowWrap: "anywhere", padding: "12px", backgroundColor: "#30362e", borderRadius: "8px", maxHeight: "360px", overflow: "auto", color: "#e5e9de"}}))}
        }}),

        actions: {
            Default_showResult: async args => {
                this.#result = JSON.stringify(args, null, 2)
                await this.#interactionComponent.refreshInteractionComponent("result")
            }
        }
    })
}
