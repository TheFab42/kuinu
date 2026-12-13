import {InteractionComponent} from "kuinu/InteractionComponent.js"
import {demoPanelStyle, demoShell, escapeDemo} from "./OrchestratorDemoUI.js"

// Independent FIFO consumer, with exactly one outstanding 10-second timer.
export class PizzaConsumerIC extends InteractionComponent {
    static declaration = {
        identity: {
            id: "PizzaConsumerIC",
            name: "Pizza Consumer IC",
            type: "InteractionComponent"
        },

        semantics: {description: "Simulates independent FIFO consumption and reports each completed pizza.",  purpose: "Autonomously consume all delivered pizzas in FIFO order, independent of bakery open status"},
        relations: {represents: ["kuinu.pizza:pizza","kuinu.webPage.frameworkDocumentation:orchestration"]},

        layer: {
            dataContract: {input: {value: {}, binding: {}, callback: {}}, output: {value: {}, binding: {}, callback: {}}},

            intentContract: {
                inbound: {receivePizza: {parameters: {id: {dataType: "number"}, pizza: {dataType: "string"}}}, resetConsumer: {}},
                outbound: {pizzaEaten: {parameters: {id: {dataType: "number"}, pizza: {dataType: "string"}}}}
            },

            intentMapping: ({
                inbound: {receivePizza: [{action: "receivePizza"}], resetConsumer: [{action: "resetConsumer"}]}
            }),

            stateMachine: ({
                defaultState: "Idle",

                rules: {
                    Idle: {definition: {id: 0, priority: 0}, actions: {
                        receivePizza: {guard: "Idle_receivePizza_guard",
                            target: "Eating", action: "Idle_receivePizza"
                        },
                        resetConsumer: {action: "Idle_resetConsumer"}
                    }},
                    Eating: {definition: {id: 1, priority: 0}, actions: {
                        receivePizza: {guard: "Eating_receivePizza_guard",
                            action: "Eating_receivePizza"
                        },
                        finishEating: {guard: "Eating_finishEating_guard", action: "Eating_finishEating"},
                        goIdle: {guard: "Eating_goIdle_guard", target: "Idle", action: "Eating_goIdle"},
                        resetConsumer: {target: "Idle", action: "Eating_resetConsumer"}
                    }}
                }
            })
        }
    }
    #queue = []
    #eaten = 0
    #timer = null
    #generation = 0
    #consumptionInProgress = false
    #interactionComponent = this.defineInteractionComponent({
        layer: PizzaConsumerIC.declaration.identity.id,

        UIdefinition: () => ({default: {
            status: {parent: this, className: "FabElement", parameters: {tag: "span", innerHTML: () =>
                demoShell("interactionComponent", "Kuinu · autonomous consumer",
                    '<img alt="' + (this.#queue.length ? "Eating" : "Hungry") + ' Kuinu" src="' +
                    escapeDemo(new URL("../../../../kuinuCore/resources/" +
                        (this.#queue.length ? "kuinuBlackMunching.gif" : "kuinuBlack.gif"), import.meta.url).href) +
                    '" style="width:100%;max-width:110px;display:block;margin:auto">' +
                    '<div style="font-size:12px;overflow-wrap:anywhere">' +
                    this.#queue.map(order => '<span style="font-size:24px;vertical-align:middle">🍕</span> ' + escapeDemo(order.pizza)).join("<br>") +
                    '</div><div style="font-size:11px">Queued: ' + this.#queue.length + " · Eaten: " + this.#eaten + "</div>",
                    "", this.#queue.length ? "Eating" : "Idle")
            }, style: demoPanelStyle}
        }}),

        actions: {
            Idle_receivePizza: async order => {
                    this.#queue.push({...order})
                    await this.#redraw()
                    this.#schedule()
                },

            Idle_resetConsumer: async () => await this.#reset(),

            Eating_receivePizza: async order => {
                this.#queue.push({...order})
                await this.#redraw()
                // Re-arm only if the previous pizza finished before this
                // delivery was processed; do not reset a live 10s clock.
                if (this.#timer === null && !this.#consumptionInProgress) this.#schedule()
            },

            Eating_finishEating: async () => {
                const generation = this.#generation
                const order = this.#queue.shift()
                this.#consumptionInProgress = true
                this.#eaten++
                await this.#redraw()
                if (generation !== this.#generation) return
                const response = await this.#interactionComponent.intent2Owner({
                    type: "pizzaEaten", intent: {id: order.id, pizza: order.pizza}
                })
                if (response.outcome !== "executed") console.error("PizzaConsumerIC | observation rejected", response)
                if (generation !== this.#generation) return
                if (this.#queue.length) this.#schedule()
                else {
                    // The state machine owns the Eating → Idle transition. A nested
                    // stateChange from this running action would race its parent.
                    this.#consumptionInProgress = false
                    this.#scheduleIdle()
                }
            },

            Eating_goIdle: async () => await this.#redraw(),
            Eating_resetConsumer: async () => await this.#reset()
        },

        guards: {
            Idle_receivePizza_guard: ({id, pizza}) => Number.isInteger(id) && typeof pizza === "string" && !!pizza,
            Eating_receivePizza_guard: ({id, pizza}) => Number.isInteger(id) && typeof pizza === "string" && !!pizza,
            Eating_finishEating_guard: () => this.#queue.length > 0,
            Eating_goIdle_guard: () => this.#queue.length === 0 && !this.#consumptionInProgress
        }
    })
    #schedule() {
        if (this.#timer !== null || !this.#queue.length) return
        const generation = this.#generation
        this.#timer = setTimeout(() => {
            if (generation !== this.#generation) return
            this.#timer = null
            this.#interactionComponent.stateChange({action: "finishEating", response: true}).then(response => {
                if (response.outcome !== "executed") console.error("PizzaConsumerIC | consumption rejected", response)
            }).catch(error => console.error("PizzaConsumerIC | timer failure", error))
        }, 10000)
    }
    #scheduleIdle() {
        const generation = this.#generation
        this.#timer = setTimeout(() => {
            if (generation !== this.#generation) return
            this.#timer = null
            // A new pizza may arrive while the transition is pending.
            if (this.#queue.length) {
                this.#schedule()
                return
            }
            this.#interactionComponent.stateChange({action: "goIdle", response: true}).then(response => {
                if (response.outcome !== "executed") console.error("PizzaConsumerIC | idle transition rejected", response)
            }).catch(error => console.error("PizzaConsumerIC | idle transition failure", error))
        }, 0)
    }
    async #reset() {
        this.#generation++
        clearTimeout(this.#timer)
        this.#timer = null
        this.#queue = []
        this.#eaten = 0
        this.#consumptionInProgress = false
        await this.#redraw()
    }
    async #redraw() {await this.#interactionComponent.refreshInteractionComponent("status")}
}
