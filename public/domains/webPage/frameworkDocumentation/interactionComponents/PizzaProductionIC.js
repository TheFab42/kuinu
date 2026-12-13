import {InteractionComponent} from "kuinu/InteractionComponent.js"
import {demoPanelStyle, demoShell, escapeDemo, requireExecuted} from "./OrchestratorDemoUI.js"

// A real IC implementing the simulated production orchestrator, not an actual Orchestrator.
export class PizzaProductionIC extends InteractionComponent {
    static declaration = {
        layer: "PizzaProductionIC",
        semantics: {description: "Simulates timed creation, baking and quality checks before reporting production completion.", concepts: ["kuinu.pizza.pizzaBakery:pizzaBakery","kuinu.webPage.frameworkDocumentation:orchestration"], purpose: "Run the autonomous Create → Bake → QA check simulation and emit pizzaProduced"},
        dataContract: {input: {value: {}, binding: {}, callback: {}}, output: {value: {}, binding: {}, callback: {}}},
        intentContract: {
            inbound: {startProduction: {parameters: {id: {dataType: "number"}, pizza: {dataType: "string"}}}, resetProduction: {}},
            outbound: {pizzaProduced: {parameters: {id: {dataType: "number"}, pizza: {dataType: "string"}}}}
        }
    }
    #phase = "Idle"
    #order = null
    #timer = null
    #generation = 0
    #interactionComponent = this.defineInteractionComponent({
        layer: PizzaProductionIC.declaration.layer,
        intentMapping: () => ({inbound: {startProduction: [{action: "startProduction"}], resetProduction: [{action: "resetProduction"}]}}),
        stateMachine: () => ({defaultState: "Idle", rules: {
            Idle: {definition: {id: 0, priority: 0}, actions: {
                startProduction: {guard: ({id, pizza}) => Number.isInteger(id) && typeof pizza === "string" && pizza.length > 0,
                    target: "Creating", action: async ({id, pizza}) => {
                        this.#order = {id, pizza}
                        this.#phase = "Creating"
                        await this.#redraw()
                        this.#schedule("creationFinished", 2000)
                    }
                },
                resetProduction: {action: async () => await this.#reset()}
            }},
            Creating: {definition: {id: 1, priority: 0}, actions: {
                creationFinished: {target: "Baking", action: async () => {
                    this.#phase = "Baking"
                    await this.#redraw()
                    this.#schedule("bakingFinished", 1333)
                }},
                resetProduction: {target: "Idle", action: async () => await this.#reset()}
            }},
            Baking: {definition: {id: 2, priority: 0}, actions: {
                bakingFinished: {target: "CheckingQA", action: async () => {
                    this.#phase = "CheckingQA"
                    await this.#redraw()
                    this.#schedule("qaFinished", 2000)
                }},
                resetProduction: {target: "Idle", action: async () => await this.#reset()}
            }},
            CheckingQA: {definition: {id: 3, priority: 0}, actions: {
                qaFinished: {target: "Idle", action: async () => {
                    const generation = this.#generation
                    const {id, pizza} = this.#order
                    requireExecuted(await this.#interactionComponent.intent2Owner({
                        type: "pizzaProduced", intent: {id, pizza}
                    }), "Report pizzaProduced")
                    if (generation !== this.#generation) return
                    this.#phase = "Idle"
                    this.#order = null
                    await this.#redraw()
                }},
                resetProduction: {target: "Idle", action: async () => await this.#reset()}
            }}
        }}),
        UIdefinition: () => ({default: {
            status: {parent: this, className: "FabElement", parameters: {tag: "span", innerHTML: () =>
                demoShell("orchestrator", "Pizza Production workflow",
                    "<div style='font-size:12px'>" + (this.#order ? escapeDemo(this.#order.pizza) : "Ready for next pizza") +
                    "<div style='display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:3px;margin-top:8px'>" +
                    ["Create", "Bake", "QA check"].map((stage, index) => {
                        const active = this.#phase === ["Creating", "Baking", "CheckingQA"][index]
                        return "<span style='text-align:center;padding:6px 3px;font-size:11px;border-radius:3px;background:" +
                            (active ? "#444;color:#fff;font-weight:700" : "#e3e3e3;color:#111;font-weight:400") + "'>" + stage + "</span>"
                    }).join("") + "</div></div>", "", this.#phase)
            }, style: demoPanelStyle}
        }})
    })
    #schedule(action, delay) {
        const generation = this.#generation
        clearTimeout(this.#timer)
        this.#timer = setTimeout(() => {
            if (generation !== this.#generation) return
            this.#timer = null
            this.#interactionComponent.stateChange({action, response: true}).then(response => {
                if (response.outcome !== "executed") console.error("PizzaProductionIC | timer rejected", response)
            }).catch(error => console.error("PizzaProductionIC | timer failure", error))
        }, delay)
    }
    async #reset() {
        this.#generation++
        clearTimeout(this.#timer)
        this.#timer = null
        this.#order = null
        this.#phase = "Idle"
        await this.#redraw()
    }
    async #redraw() {await this.#interactionComponent.refreshInteractionComponent("status")}
}
