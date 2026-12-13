import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class IconButton extends InteractionComponent {
    static declaration = {
        identity: {
            id: "IconButton",
            name: "Icon Button",
            type: "InteractionComponent"
        },

        semantics: {description: "Renders a bound picture and background as a button and emits a click intent.",  purpose: "Trigger an action through a picture button"},
        relations: {represents: ["kuinu.webPage.frameworkDocumentation:widget"]},

        layer: {
            dataContract: {input: {value: {}, binding: {
                picture: {dataType: "function"},
                backgroundColor: {dataType: "function"}
            }, callback: {}}},

            intentContract: {inbound: {}, outbound: {click: {}}},

            intentMapping: ({
                inbound: {}
            }),

            dataModel: ({
                picture: {dataType: "string", resolve: [{method: "binding", source: "picture"}]},
                backgroundColor: {dataType: "string", resolve: [{method: "binding", source: "backgroundColor"}]}
            }),

            stateMachine: ({
                defaultState: "Default",
                rules: {Default: {definition: {id: 0, priority: 0}, actions: {}}}
            })
        }
    }
    #interactionComponent = this.defineInteractionComponent({
        layer: IconButton.declaration.identity.id,

        UIdefinition: () => ({default: {
            innerShell: {parent: this, className: "FabElement", parameters: {tag: "button"},
                events: [{event: "click", function: () => this.#interactionComponent.intent2Owner({type: "click", intent: {}})}],
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {
                    display: "grid", width: "36px", height: "36px", border: "0", borderRadius: "8px", cursor: "pointer",
                    backgroundColor: async () => await this.#interactionComponent.data("backgroundColor"),
                    backgroundImage: async () => 'url("' + (await this.#interactionComponent.data("picture")) + '")',
                    backgroundSize: "18px 18px", backgroundPosition: "center", backgroundRepeat: "no-repeat"
                }}))}
        }})
    })
}
