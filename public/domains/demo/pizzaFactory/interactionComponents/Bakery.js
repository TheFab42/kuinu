import { InteractionCompIC } from "./InteractionCompIC.js"

export class Bakery extends InteractionCompIC {
    static declaration = {
        identity: {
            id: "Bakery",
            name: "Bakery",
            type: "InteractionComponent"
        },

        semantics: {description: "Displays pizza selection, preparation, baking and delivery animation; provides departure geometry.",   purpose: "Visualize the preparation and flight of a pizza"},
        relations: {represents: ["kuinu.pizza.pizzaBakery:pizzaBakery","kuinu.pizza.pizzaBakery:pizzaOven","kuinu.pizza:pizza"]},

        layer: {
            ownership: {children: ["kuinu.demo.agent.PizzaSelector"]},
            dataContract: {input: {value: {}, binding: {}, callback: {}}, output: {value: {}, binding: {departureAnchor: {dataType: "object"}, selectedPizza: {dataType: "string"}}, callback: {}}},
            intentContract: {inbound: {showRawPizza: {}, showBakedPizza: {}, flyPizza: {}, flightCompleted: {}, pizzaRequested: {}}, outbound: {selectPizza: {result: {dataType: "string", enum: ["Margherita", "Diavola", "Prosciutto", "Hawaii"]}}}},

            intentMapping: ({
                inbound: {showRawPizza: [{action: "showRawPizza"}], showBakedPizza: [{action: "showBakedPizza"}], flyPizza: [{action: "flyPizza"}], flightCompleted: [{action: "flightCompleted"}], pizzaRequested: [{action: "pizzaRequested"}]}
            }),

            stateMachine: ({
                defaultState: "Empty",

                rules: {
                    Empty: {definition: {id: 0, priority: 0}, actions: {pizzaRequested: {action: "Empty_pizzaRequested"}, showRawPizza: {interState: "RawPizza", target: "RawPizza", action: "Empty_showRawPizza"}}},
                    RawPizza: {definition: {id: 1, priority: 0}, actions: {pizzaRequested: {action: "RawPizza_pizzaRequested"}, showBakedPizza: {interState: "BakedPizza", target: "BakedPizza", action: "RawPizza_showBakedPizza"}}},
                    BakedPizza: {definition: {id: 2, priority: 0}, actions: {pizzaRequested: {action: "BakedPizza_pizzaRequested"}, flyPizza: {interState: "PizzaFlying", target: "PizzaFlying", action: "BakedPizza_flyPizza"}}},
                    PizzaFlying: {definition: {id: 3, priority: 0}, actions: {pizzaRequested: {action: "PizzaFlying_pizzaRequested"}, flightCompleted: {interState: "Empty", target: "Empty", action: "PizzaFlying_flightCompleted"}}}
                }
            })
        }
    }
    async #selectPizza(pizza) {
        const response = await this.#interactionComponent.sendIntent({recipient: this.#interactionComponent.getInteractionComponent("pizzaSelector"), intentType: "selectPizza", targetLayer: "PizzaSelector", intent: {pizza}})
        if (response.outcome !== "executed") throw new Error("Bakery | pizza selection failed")
        return response.result
    }
    #flight = null
    #interactionComponent = this.defineInteractionComponent({
        layer: Bakery.declaration.identity.id,

        outputFulfillment: () => ({
            value: {},
            binding: {selectedPizza: async () => await this.#interactionComponent.callContract({fulfiller: this.#interactionComponent.getInteractionComponent("pizzaSelector"), type: "binding", name: "selectedPizza", layer: "PizzaSelector"}), departureAnchor: async () => {
                const geometry = await this.#interactionComponent.getGeometry("illustration")
                return {x: geometry.x + geometry.width * 0.5, y: geometry.y + geometry.height * 0.5, coordinateSystem: geometry.coordinateSystem}
            }},
            callback: {}
        }),

        UIdefinition: () => ({default: {
            pizzaSelector: {
                parent: "content", parentLayer: "ComponentVisualization", className: "PizzaSelector", domain: "kuinu.demo.agent",
                subscriptions: {outbound: [{intentType: "selectPizza", targetLayer: "PizzaSelector"}]},
                contractFulfillment: {value: {compact: true}, binding: {}, callback: {}},
                style: [
                    {when: {breakpoint: "screen"}, style: {gridRow: "2", width: "100%"}},
                    {when: {breakpoint: "laptop"}, style: {gridRow: "2", width: "100%"}},
                    {when: {breakpoint: "mobile"}, style: {gridRow: "2", width: "100%"}}
                ]
            },
            illustration: {
                parent: "content", parentLayer: "ComponentVisualization", className: "FabElement",
                parameters: {tag: "span", innerHTML: () => {
                    const state = this.#interactionComponent.getCurrentState()
                    const illustrations = {"Idle":"<svg viewBox=\"0 0 240 160\" xmlns=\"http://www.w3.org/2000/svg\" style=\"width:100%;max-height:220px\"><g stroke=\"#292923\" stroke-width=\"2.5\" stroke-linejoin=\"round\"><path d=\"M16 130 L16 35 Q120 22 224 35 L224 130\" fill=\"#e8e2d3\"/><path d=\"M58 88 V57 Q120 -1 182 57 V88Z\" fill=\"#a99b85\"/><path data-pizza-flight-source=\"true\" d=\"M78 85 V60 Q120 22 162 60 V85Z\" fill=\"#38342e\"/><path d=\"M104 82 Q88 66 112 52 Q108 68 124 70 Q141 48 144 82\" fill=\"#e8a34b\"/><path d=\"M8 124 L232 122 L229 137 L12 139Z\" fill=\"#c4a984\"/></g><text x=\"120\" y=\"112\" text-anchor=\"middle\" font-size=\"12\" fill=\"#686257\">awaiting dough...</text></svg>","PizzaCreated":"<svg viewBox=\"0 0 240 160\" xmlns=\"http://www.w3.org/2000/svg\" style=\"width:100%;max-height:220px\"><g stroke=\"#292923\" stroke-width=\"2.5\" stroke-linejoin=\"round\"><path d=\"M16 130 L16 35 Q120 22 224 35 L224 130\" fill=\"#e8e2d3\"/><path d=\"M58 88 V57 Q120 -1 182 57 V88Z\" fill=\"#a99b85\"/><path data-pizza-flight-source=\"true\" d=\"M78 85 V60 Q120 22 162 60 V85Z\" fill=\"#38342e\"/><path d=\"M104 82 Q88 66 112 52 Q108 68 124 70 Q141 48 144 82\" fill=\"#e8a34b\"/><path d=\"M8 124 L232 122 L229 137 L12 139Z\" fill=\"#c4a984\"/></g><g transform=\"translate(120 100)\"><ellipse rx=\"65\" ry=\"24\" fill=\"#e8d3a8\" stroke=\"#292923\" stroke-width=\"3\"/><ellipse rx=\"56\" ry=\"18\" fill=\"#e6a18a\" stroke=\"#292923\" stroke-width=\"1.5\"/><g fill=\"#b84b38\" stroke=\"#292923\"><ellipse cx=\"-26\" cy=\"-5\" rx=\"8\" ry=\"4\"/><ellipse cx=\"17\" cy=\"7\" rx=\"8\" ry=\"4\"/><ellipse cx=\"32\" cy=\"-8\" rx=\"7\" ry=\"4\"/><ellipse cx=\"-8\" cy=\"9\" rx=\"7\" ry=\"4\"/></g></g></svg>","PizzaBaked":"<svg viewBox=\"0 0 240 160\" xmlns=\"http://www.w3.org/2000/svg\" style=\"width:100%;max-height:220px\"><g stroke=\"#292923\" stroke-width=\"2.5\" stroke-linejoin=\"round\"><path d=\"M16 130 L16 35 Q120 22 224 35 L224 130\" fill=\"#e8e2d3\"/><path d=\"M58 88 V57 Q120 -1 182 57 V88Z\" fill=\"#a99b85\"/><path data-pizza-flight-source=\"true\" d=\"M78 85 V60 Q120 22 162 60 V85Z\" fill=\"#38342e\"/><path d=\"M104 82 Q88 66 112 52 Q108 68 124 70 Q141 48 144 82\" fill=\"#e8a34b\"/><path d=\"M8 124 L232 122 L229 137 L12 139Z\" fill=\"#c4a984\"/></g><g transform=\"translate(120 100)\"><ellipse rx=\"65\" ry=\"24\" fill=\"#c78b42\" stroke=\"#292923\" stroke-width=\"3\"/><ellipse rx=\"56\" ry=\"18\" fill=\"#efb94c\" stroke=\"#292923\" stroke-width=\"1.5\"/><g fill=\"#b84b38\" stroke=\"#292923\"><ellipse cx=\"-26\" cy=\"-5\" rx=\"8\" ry=\"4\"/><ellipse cx=\"17\" cy=\"7\" rx=\"8\" ry=\"4\"/><ellipse cx=\"32\" cy=\"-8\" rx=\"7\" ry=\"4\"/><ellipse cx=\"-8\" cy=\"9\" rx=\"7\" ry=\"4\"/></g></g></svg>"}
                    if (state === "PizzaFlying" && this.#flight) {
                        const {departure, destination, duration} = this.#flight
                        const dx = destination.x - departure.x
                        const dy = destination.y - departure.y
                        return illustrations.Idle + `<svg xmlns="http://www.w3.org/2000/svg" style="position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999"><g transform="translate(${departure.x} ${departure.y})"><g><ellipse rx="38" ry="23" fill="#c78b42" stroke="#292923" stroke-width="2"/><ellipse rx="32" ry="18" fill="#efb94c"/><g fill="#b84b38"><circle cx="-15" cy="-6" r="5"/><circle cx="12" cy="7" r="5"/><circle cx="17" cy="-8" r="5"/><circle cx="-6" cy="9" r="5"/></g><animateMotion dur="${duration}ms" path="M0 0 Q${dx / 2} ${dy / 2 - 100} ${dx} ${dy}" fill="freeze"/></g></g></svg>`
                    }
                    if (state === "PizzaFlying") return illustrations.Idle
                    return illustrations[{Empty: "Idle", RawPizza: "PizzaCreated", BakedPizza: "PizzaBaked"}[state]]
                }}
            }
        }}),

        actions: {
            Empty_pizzaRequested: async ({pizza}) => await this.#selectPizza(pizza),
            Empty_showRawPizza: async () => await this.#refreshIllustration(),
            RawPizza_pizzaRequested: async ({pizza}) => await this.#selectPizza(pizza),
            RawPizza_showBakedPizza: async () => await this.#refreshIllustration(),
            BakedPizza_pizzaRequested: async ({pizza}) => await this.#selectPizza(pizza),

            BakedPizza_flyPizza: async ({departure, destination, duration = 1200} = {}) => {
                if (!departure || !destination) return await this.#refreshIllustration()
                this.#flight = {departure, destination, duration}
                await this.#refreshIllustration()
                await new Promise(resolve => setTimeout(resolve, duration))
            },

            PizzaFlying_pizzaRequested: async ({pizza}) => await this.#selectPizza(pizza),
            PizzaFlying_flightCompleted: async () => {this.#flight = null; await this.#refreshIllustration()}
        }
    })
    async #refreshIllustration() {
        await this.#interactionComponent.refreshInteractionComponent("illustration")
    }
}
