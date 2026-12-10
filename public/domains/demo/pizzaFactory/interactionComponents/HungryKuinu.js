import { InteractionCompIC } from "./InteractionCompIC.js"

export class HungryKuinu extends InteractionCompIC {
    static declaration = {
        layer: "HungryKuinu",
        semantics: {purpose: "Visualize the hungry Kuinu and its eating animation"},
        dataContract: {input: {value: {}, binding: {}, callback: {}}},
        intentContract: {inbound: {}, outbound: {}}
    }
    static visualStateMachine = {
        defaultState: "Idle",
        rules: {
            Idle: {definition: {id: 0, priority: 0}, actions: {startEating: {interState: "Eating", target: "Eating"}}},
            Eating: {definition: {id: 1, priority: 0}, actions: {showIdle: {interState: "Idle", target: "Idle"}}}
        }
    }
    #interactionComponent = this.defineInteractionComponent({
        layer: HungryKuinu.declaration.layer,
        stateMachine: () => ({
            defaultState: "Idle",
            rules: {
                Idle: {definition: {id: 0, priority: 0}, actions: {startEating: {interState: "Eating", target: "Eating", action: async () => await this.#interactionComponent.refreshInteractionComponent("illustration")}}},
                Eating: {definition: {id: 1, priority: 0}, actions: {showIdle: {interState: "Idle", target: "Idle", action: async () => await this.#interactionComponent.refreshInteractionComponent("illustration")}}}
            }
        }),
        UIdefinition: () => ({default: {
            illustration: {
                parent: "content", parentLayer: "ComponentVisualization", className: "FabElement",
                parameters: {tag: "span", innerHTML: () => {
                    const eating = this.#interactionComponent.getCurrentState() === "Eating"
                    const filename = eating ? "kuinuBlackMunching.gif" : "kuinuBlack.gif"
                    const url = new URL("../../../../kuinuCore/resources/" + filename, import.meta.url).href
                    return '<img src="' + url + '" alt="Kuinu" style="display:block;width:100%;height:180px;object-fit:contain">'
                }}
            }
        }})
    })
    visualState() {return this.#interactionComponent.getCurrentState()}
    async executeVisualAction(action) {return await this.#interactionComponent.stateChange({action, args: {}, response: true})}
}
