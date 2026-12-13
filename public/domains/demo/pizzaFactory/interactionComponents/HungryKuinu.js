import { InteractionCompIC } from "./InteractionCompIC.js"

export class HungryKuinu extends InteractionCompIC {
    static declaration = {
        identity: {
            id: "HungryKuinu",
            name: "Hungry Kuinu",
            type: "InteractionComponent"
        },

        semantics: {description: "Displays idle and eating illustrations and provides delivery geometry.",   purpose: "Visualize the hungry Kuinu and its eating animation"},
        relations: {represents: ["kuinu.characters:kuinu","kuinu.pizza:pizza"]},

        layer: {
            dataContract: {input: {value: {}, binding: {}, callback: {}}, output: {value: {}, binding: {deliveryAnchor: {dataType: "object"}}, callback: {}}},
            intentContract: {inbound: {startEating: {}, showIdle: {}}, outbound: {}},

            intentMapping: ({
                inbound: {startEating: [{action: "startEating"}], showIdle: [{action: "showIdle"}]}
            }),

            stateMachine: ({
                defaultState: "Idle",

                rules: {
                    Idle: {definition: {id: 0, priority: 0}, actions: {startEating: {interState: "Eating", target: "Eating", action: "Idle_startEating"}}},
                    Eating: {definition: {id: 1, priority: 0}, actions: {showIdle: {interState: "Idle", target: "Idle", action: "Eating_showIdle"}}}
                }
            })
        }
    }
    #pizza = null
    #interactionComponent = this.defineInteractionComponent({
        layer: HungryKuinu.declaration.identity.id,

        outputFulfillment: () => ({
            value: {},
            binding: {deliveryAnchor: async () => {
                const geometry = await this.#interactionComponent.getGeometry("illustration")
                return {x: geometry.x + geometry.width * 0.25, y: geometry.y + geometry.height * 0.55, coordinateSystem: geometry.coordinateSystem}
            }},
            callback: {}
        }),

        UIdefinition: () => ({default: {
            illustration: {
                parent: "content", parentLayer: "ComponentVisualization", className: "FabElement",
                parameters: {tag: "span", innerHTML: () => {
                    const eating = this.#interactionComponent.getCurrentState() === "Eating"
                    const filename = eating ? "kuinuBlackMunching.gif" : "kuinuBlack.gif"
                    const url = new URL("../../../../kuinuCore/resources/" + filename, import.meta.url).href
                    return '<img src="' + url + '" alt="Kuinu" style="display:block;width:100%;height:180px;object-fit:contain">' + (eating && this.#pizza ? '<div style="text-align:center;font-size:12px">Munching ' + String(this.#pizza.variety).replace(/[&<>]/g, "") + '...</div>' : '');
                }}
            }
        }}),

        actions: {
            Idle_startEating: async ({pizza}) => {this.#pizza = pizza; await this.#interactionComponent.refreshInteractionComponent("illustration")},
            Eating_showIdle: async () => await this.#interactionComponent.refreshInteractionComponent("illustration")
        }
    })
}
