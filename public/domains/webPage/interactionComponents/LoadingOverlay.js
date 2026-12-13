import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class LoadingOverlay extends InteractionComponent {
    static declaration = {
        identity: {
            id: "LoadingOverlay",
            name: "Loading Overlay",
            type: "InteractionComponent"
        },

        semantics: {
            purpose: "Visualize a pending operation",
            description: "Displays a centered loading indicator while its owner completes an operation."
        },

        layer: {
            dataModel: ({}),

            stateMachine: ({
                defaultState: "Default",
                rules: {Default: {definition: {id: 0, priority: 0}, actions: {}}}
            })
        }
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: LoadingOverlay.declaration.identity.id,

        UIdefinition: () => ({
            default: {
                indicator: {
                    parent: this,
                    className: "FabElement",
                    parameters: {
                        tag: "span",
                        innerHTML: () => '<span role="status" aria-live="polite" style="display:flex;flex-direction:column;align-items:center;gap:14px"><img alt="" width="64" height="64" src="' +
                            new URL("../../../kuinuCore/resources/spinner.gif", import.meta.url).href +
                            '"><span>Loading…</span></span>'
                    },
                    style: [{when: {}, style: {
                        display: "grid", placeItems: "center", padding: "28px",
                        backgroundColor: "rgba(255,255,255,0.94)", color: "#414141",
                        borderRadius: "12px", minWidth: "160px"
                    }}]
                }
            }
        })
    })
}
