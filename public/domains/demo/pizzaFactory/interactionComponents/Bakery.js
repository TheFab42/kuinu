import { InteractionCompIC } from "./InteractionCompIC.js"

export class Bakery extends InteractionCompIC {
    static declaration = {
        layer: "Bakery",
        semantics: {purpose: "Visualize the preparation and flight of a pizza"},
        dataContract: {input: {value: {}, binding: {}, callback: {}}},
        intentContract: {inbound: {}, outbound: {}}
    }
    static visualStateMachine = {
        defaultState: "Empty",
        rules: {
            Empty: {definition: {id: 0, priority: 0}, actions: {showRawPizza: {interState: "RawPizza", target: "RawPizza"}}},
            RawPizza: {definition: {id: 1, priority: 0}, actions: {showBakedPizza: {interState: "BakedPizza", target: "BakedPizza"}}},
            BakedPizza: {definition: {id: 2, priority: 0}, actions: {flyPizza: {interState: "PizzaFlying", target: "PizzaFlying"}}},
            PizzaFlying: {definition: {id: 3, priority: 0}, actions: {flightCompleted: {interState: "Empty", target: "Empty"}}}
        }
    }
    #interactionComponent = this.defineInteractionComponent({
        layer: Bakery.declaration.layer,
        stateMachine: () => ({
            defaultState: "Empty",
            rules: {
                Empty: {definition: {id: 0, priority: 0}, actions: {showRawPizza: {interState: "RawPizza", target: "RawPizza", action: async () => await this.#refreshIllustration()}}},
                RawPizza: {definition: {id: 1, priority: 0}, actions: {showBakedPizza: {interState: "BakedPizza", target: "BakedPizza", action: async () => await this.#refreshIllustration()}}},
                BakedPizza: {definition: {id: 2, priority: 0}, actions: {flyPizza: {interState: "PizzaFlying", target: "PizzaFlying", action: async () => await this.#refreshIllustration()}}},
                PizzaFlying: {definition: {id: 3, priority: 0}, actions: {flightCompleted: {interState: "Empty", target: "Empty", action: async () => await this.#refreshIllustration()}}}
            }
        }),
        UIdefinition: () => ({default: {
            illustration: {
                parent: "content", parentLayer: "ComponentVisualization", className: "FabElement",
                parameters: {tag: "span", innerHTML: () => {
                    const state = this.#interactionComponent.getCurrentState()
                    const illustrations = {"Idle":"<svg viewBox=\"0 0 240 160\" xmlns=\"http://www.w3.org/2000/svg\" style=\"width:100%;max-height:220px\"><g stroke=\"#292923\" stroke-width=\"2.5\" stroke-linejoin=\"round\"><path d=\"M16 130 L16 35 Q120 22 224 35 L224 130\" fill=\"#e8e2d3\"/><path d=\"M58 88 V57 Q120 -1 182 57 V88Z\" fill=\"#a99b85\"/><path data-pizza-flight-source=\"true\" d=\"M78 85 V60 Q120 22 162 60 V85Z\" fill=\"#38342e\"/><path d=\"M104 82 Q88 66 112 52 Q108 68 124 70 Q141 48 144 82\" fill=\"#e8a34b\"/><path d=\"M8 124 L232 122 L229 137 L12 139Z\" fill=\"#c4a984\"/></g><text x=\"120\" y=\"112\" text-anchor=\"middle\" font-size=\"12\" fill=\"#686257\">awaiting dough...</text></svg>","PizzaCreated":"<svg viewBox=\"0 0 240 160\" xmlns=\"http://www.w3.org/2000/svg\" style=\"width:100%;max-height:220px\"><g stroke=\"#292923\" stroke-width=\"2.5\" stroke-linejoin=\"round\"><path d=\"M16 130 L16 35 Q120 22 224 35 L224 130\" fill=\"#e8e2d3\"/><path d=\"M58 88 V57 Q120 -1 182 57 V88Z\" fill=\"#a99b85\"/><path data-pizza-flight-source=\"true\" d=\"M78 85 V60 Q120 22 162 60 V85Z\" fill=\"#38342e\"/><path d=\"M104 82 Q88 66 112 52 Q108 68 124 70 Q141 48 144 82\" fill=\"#e8a34b\"/><path d=\"M8 124 L232 122 L229 137 L12 139Z\" fill=\"#c4a984\"/></g><g transform=\"translate(120 100)\"><ellipse rx=\"65\" ry=\"24\" fill=\"#e8d3a8\" stroke=\"#292923\" stroke-width=\"3\"/><ellipse rx=\"56\" ry=\"18\" fill=\"#e6a18a\" stroke=\"#292923\" stroke-width=\"1.5\"/><g fill=\"#b84b38\" stroke=\"#292923\"><ellipse cx=\"-26\" cy=\"-5\" rx=\"8\" ry=\"4\"/><ellipse cx=\"17\" cy=\"7\" rx=\"8\" ry=\"4\"/><ellipse cx=\"32\" cy=\"-8\" rx=\"7\" ry=\"4\"/><ellipse cx=\"-8\" cy=\"9\" rx=\"7\" ry=\"4\"/></g></g></svg>","PizzaBaked":"<svg viewBox=\"0 0 240 160\" xmlns=\"http://www.w3.org/2000/svg\" style=\"width:100%;max-height:220px\"><g stroke=\"#292923\" stroke-width=\"2.5\" stroke-linejoin=\"round\"><path d=\"M16 130 L16 35 Q120 22 224 35 L224 130\" fill=\"#e8e2d3\"/><path d=\"M58 88 V57 Q120 -1 182 57 V88Z\" fill=\"#a99b85\"/><path data-pizza-flight-source=\"true\" d=\"M78 85 V60 Q120 22 162 60 V85Z\" fill=\"#38342e\"/><path d=\"M104 82 Q88 66 112 52 Q108 68 124 70 Q141 48 144 82\" fill=\"#e8a34b\"/><path d=\"M8 124 L232 122 L229 137 L12 139Z\" fill=\"#c4a984\"/></g><g transform=\"translate(120 100)\"><ellipse rx=\"65\" ry=\"24\" fill=\"#c78b42\" stroke=\"#292923\" stroke-width=\"3\"/><ellipse rx=\"56\" ry=\"18\" fill=\"#efb94c\" stroke=\"#292923\" stroke-width=\"1.5\"/><g fill=\"#b84b38\" stroke=\"#292923\"><ellipse cx=\"-26\" cy=\"-5\" rx=\"8\" ry=\"4\"/><ellipse cx=\"17\" cy=\"7\" rx=\"8\" ry=\"4\"/><ellipse cx=\"32\" cy=\"-8\" rx=\"7\" ry=\"4\"/><ellipse cx=\"-8\" cy=\"9\" rx=\"7\" ry=\"4\"/></g></g></svg>"}
                    if (state === "PizzaFlying") return illustrations.Idle + '<div style="text-align:center;font-size:32px">🍕 →</div>'
                    return illustrations[{Empty: "Idle", RawPizza: "PizzaCreated", BakedPizza: "PizzaBaked"}[state]]
                }}
            }
        }})
    })
    async #refreshIllustration() {
        await this.#interactionComponent.refreshInteractionComponent("illustration")
    }
    visualState() {return this.#interactionComponent.getCurrentState()}
    async executeVisualAction(action) {return await this.#interactionComponent.stateChange({action, args: {}, response: true})}
}
