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
            status: {parent: "shell", className: "FabElement", parameters: {tag: "span",
                innerHTML: () => this.#eating ? "Eating pizza!" : "Idle — waiting for pizza"},
                style: [{style: {fontWeight: "bold", padding: "12px", backgroundColor: "#C7F000"}}]}
        }})
    })
}
