import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class HungryKuinu extends InteractionComponent {
    static declaration = {
        layer: "HungryKuinu",
        semantics: {purpose: "Present the consumer and report completion of its eating animation"},
        intentContract: {inbound: {startEating: {}, showIdle: {}}, outbound: {eatingCompleted: {}}}
    }

    #eating = false
    #timer
    #interactionComponent = this.defineInteractionComponent({
        layer: HungryKuinu.declaration.layer,
        intentMapping: () => ({inbound: {
            startEating: [{action: "startEating"}],
            showIdle: [{action: "showIdle"}]
        }}),
        dataModel: () => ({}),
        stateMachine: () => ({defaultState: "Idle", rules: {
            Idle: {definition: {id: 0, priority: 0}, actions: {
                startEating: {interState: "Eating", target: "Eating", action: async ({duration}) => {
                    this.#eating = true
                    await this.#interactionComponent.refreshInteractionComponent("illustration")
                    await this.#interactionComponent.refreshInteractionComponent("status")
                    this.#timer = setTimeout(async () => {
                        try {
                            await this.#interactionComponent.intent2Owner({type: "eatingCompleted", intent: {}})
                        } catch (error) {
                            console.error("HungryKuinu | eating completion failed", error)
                        }
                    }, duration)
                }}
            }},
            Eating: {definition: {id: 1, priority: 0}, actions: {
                showIdle: {interState: "Idle", target: "Idle", action: async () => {
                    clearTimeout(this.#timer)
                    this.#eating = false
                    await this.#interactionComponent.refreshInteractionComponent("illustration")
                    await this.#interactionComponent.refreshInteractionComponent("status")
                }}
            }}
        }}),
        UIdefinition: () => ({default: {
            shell: {parent: this, className: "BasicInteractionComponent", style: [{style: {
                display: "grid", gap: "12px", padding: "20px", border: "2px solid #68724c",
                borderRadius: "18px", backgroundColor: "#fafaf5", color: "#252923"
            }}]},
            title: {parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: "The hungry kuinu"}},
            illustration: {parent: "shell", className: "FabElement", parameters: {tag: "div", innerHTML: () => this.#eating ? "<svg viewBox=\"0 0 240 160\" xmlns=\"http://www.w3.org/2000/svg\" style=\"width:100%;max-height:220px\"><g stroke=\"#292923\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M164 132 Q226 135 208 88 Q201 78 195 91\" fill=\"none\" stroke-width=\"12\"/><ellipse cx=\"121\" cy=\"116\" rx=\"49\" ry=\"33\" fill=\"#292923\"/><path d=\"M73 67 L70 16 L105 40 Q125 34 145 40 L178 15 L174 68 Q188 110 124 114 Q60 110 73 67Z\" fill=\"#292923\"/><path d=\"M77 27 L98 43 L79 48Z M169 27 L151 43 L168 48Z\" fill=\"#827b75\" stroke=\"none\"/><ellipse cx=\"101\" cy=\"70\" rx=\"12\" ry=\"3\" fill=\"#C7F000\"/><ellipse cx=\"146\" cy=\"70\" rx=\"12\" ry=\"3\" fill=\"#C7F000\"/><ellipse cx=\"124\" cy=\"91\" rx=\"13\" ry=\"10\" fill=\"#e9a69c\"/><path d=\"M86 84 L49 78 M86 91 L49 95 M162 84 L199 78 M162 91 L199 95\" stroke=\"#77716a\" fill=\"none\"/></g><g transform=\"translate(65 99) scale(.46)\"><g transform=\"translate(120 100)\"><ellipse rx=\"65\" ry=\"24\" fill=\"#c78b42\" stroke=\"#292923\" stroke-width=\"3\"/><ellipse rx=\"56\" ry=\"18\" fill=\"#efb94c\" stroke=\"#292923\" stroke-width=\"1.5\"/><g fill=\"#b84b38\" stroke=\"#292923\"><ellipse cx=\"-26\" cy=\"-5\" rx=\"8\" ry=\"4\"/><ellipse cx=\"17\" cy=\"7\" rx=\"8\" ry=\"4\"/><ellipse cx=\"32\" cy=\"-8\" rx=\"7\" ry=\"4\"/><ellipse cx=\"-8\" cy=\"9\" rx=\"7\" ry=\"4\"/></g></g></g></svg>" : "<svg viewBox=\"0 0 240 160\" xmlns=\"http://www.w3.org/2000/svg\" style=\"width:100%;max-height:220px\"><g stroke=\"#292923\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M164 132 Q226 135 208 88 Q201 78 195 91\" fill=\"none\" stroke-width=\"12\"/><ellipse cx=\"121\" cy=\"116\" rx=\"49\" ry=\"33\" fill=\"#292923\"/><path d=\"M73 67 L70 16 L105 40 Q125 34 145 40 L178 15 L174 68 Q188 110 124 114 Q60 110 73 67Z\" fill=\"#292923\"/><path d=\"M77 27 L98 43 L79 48Z M169 27 L151 43 L168 48Z\" fill=\"#827b75\" stroke=\"none\"/><ellipse cx=\"101\" cy=\"70\" rx=\"12\" ry=\"9\" fill=\"#C7F000\"/><ellipse cx=\"146\" cy=\"70\" rx=\"12\" ry=\"9\" fill=\"#C7F000\"/><path d=\"M118 86 Q124 93 130 86 M124 91 Q115 99 109 93 M124 91 Q133 99 139 93\" stroke=\"#e8d3c2\" fill=\"none\"/><path d=\"M86 84 L49 78 M86 91 L49 95 M162 84 L199 78 M162 91 L199 95\" stroke=\"#77716a\" fill=\"none\"/></g></svg>"}},
            status: {parent: "shell", className: "FabElement", parameters: {tag: "span",
                innerHTML: () => this.#eating ? "Eating pizza!" : "Idle — waiting for pizza"},
                style: [{style: {fontWeight: "bold", padding: "12px", backgroundColor: "#C7F000"}}]}
        }})
    })
}
