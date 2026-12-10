import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class BigPicturePage extends InteractionComponent {
    static declaration = {
        layer: "BigPicturePage",
        semantics: {purpose: "Present the Kuinu framework architecture overview"},
        intentContract: {inbound: {}, outbound: {}}
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: BigPicturePage.declaration.layer,
        intentMapping: () => ({inbound: {}}),
        dataModel: () => ({}),
        stateMachine: () => ({defaultState: "Default", rules: {Default: {definition: {id: 0, priority: -1}, actions: {}}}}),
        UIdefinition: () => ({default: {
            picture: {
                parent: this,
                className: "FabElement",
                parameters: {tag: "span", innerHTML: '<img src="' + new URL("../../../../kuinuCore/resources/kuinuFramework.png", import.meta.url).href + '" alt="Kuinu Framework – Big Picture" style="display:block;width:100%;height:auto;">'},
                style: [
                    {when: {breakpoint: "screen"}, style: {display: "block", width: "100%", maxWidth: "1500px", margin: "24px auto 0", padding: "0 16px", boxSizing: "border-box"}},
                    {when: {breakpoint: "laptop"}, style: {display: "block", width: "100%", margin: "20px auto 0", padding: "0 12px", boxSizing: "border-box"}},
                    {when: {breakpoint: "mobile"}, style: {display: "block", width: "100%", margin: "12px auto 0", padding: "0 6px", boxSizing: "border-box"}}
                ]
            }
        }})
    })
}
