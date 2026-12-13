import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class LoadingOverlay extends InteractionComponent {
    static declaration = {
        layer: "LoadingOverlay",
        semantics: {
            purpose: "Visualize a pending operation",
            description: "Displays a centered loading indicator while its owner completes an operation."
        }
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: LoadingOverlay.declaration.layer,
        dataModel: () => ({}),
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
