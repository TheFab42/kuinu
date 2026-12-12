import {InteractionComponent} from "kuinu/InteractionComponent.js"
import {demoPanelStyle, demoShell, escapeDemo} from "./OrchestratorDemoUI.js"

// Independent FIFO consumer, with exactly one outstanding 10-second timer.
export class PizzaConsumerIC extends InteractionComponent {
    static declaration = {
        layer: "PizzaConsumerIC",
        semantics: {purpose: "Autonomously consume all delivered pizzas in FIFO order, independent of bakery open status"},
        dataContract: {input: {value: {}, binding: {}, callback: {}}, output: {value: {}, binding: {}, callback: {}}},
        intentContract: {
            inbound: {receivePizza: {parameters: {id: {dataType: "number"}, pizza: {dataType: "string"}}}, resetConsumer: {}},
            outbound: {pizzaEaten: {parameters: {id: {dataType: "number"}, pizza: {dataType: "string"}}}}
        }
    }
    #queue = []
    #eaten = 0
    #timer = null
    #generation = 0
    #interactionComponent = this.defineInteractionComponent({
        layer: PizzaConsumerIC.declaration.layer,
        intentMapping: () => ({inbound: {receivePizza: [{action: "receivePizza"}], resetConsumer: [{action: "resetConsumer"}]}}),
        stateMachine: () => ({defaultState: "Idle", rules: {
            Idle: {definition: {id: 0, priority: 0}, actions: {
                receivePizza: {guard: ({id, pizza}) => Number.isInteger(id) && typeof pizza === "string" && !!pizza,
                    target: "Eating", action: async order => {
                        this.#queue.push({...order})
                        await this.#redraw()
                        this.#schedule()
                    }
                },
                resetConsumer: {action: async () => await this.#reset()}
            }},
            Eating: {definition: {id: 1, priority: 0}, actions: {
                receivePizza: {guard: ({id, pizza}) => Number.isInteger(id) && typeof pizza === "string" && !!pizza,
                    action: async order => {
                        this.#queue.push({...order})
                        await this.#redraw()
                        // No reschedule: the current pizza retains its original deadline.
                    }
                },
                finishEating: {guard: () => this.#queue.length > 0, action: async () => {
                    const generation = this.#generation
                    const order = this.#queue.shift()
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
                        const idleResponse = await this.#interactionComponent.stateChange({action: "goIdle", response: true})
                        if (idleResponse.outcome !== "executed") throw new Error("PizzaConsumerIC | cannot return to Idle")
                    }
                }},
                goIdle: {target: "Idle", action: async () => await this.#redraw()},
                resetConsumer: {target: "Idle", action: async () => await this.#reset()}
            }}
        }}),
        UIdefinition: () => ({default: {
            status: {parent: this, className: "FabElement", parameters: {tag: "span", innerHTML: () =>
                demoShell("interactionComponent", "Kuinu · autonomous consumer",
                    '<img alt="' + (this.#queue.length ? "Eating" : "Hungry") + ' Kuinu" src="/kuinuCore/resources/' +
                    (this.#queue.length ? "kuinuBlackMunching.gif" : "kuinuBlack.gif") +
                    '" style="width:100%;max-width:110px;display:block;margin:auto">' +
                    '<div style="font-size:12px;overflow-wrap:anywhere">' +
                    this.#queue.map(order => "🍕 " + escapeDemo(order.pizza)).join("<br>") +
                    '</div><div style="font-size:11px">Queued: ' + this.#queue.length + " · Eaten: " + this.#eaten + "</div>",
                    "", this.#queue.length ? "Eating" : "Idle")
            }, style: demoPanelStyle}
        }})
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
    async #reset() {
        this.#generation++
        clearTimeout(this.#timer)
        this.#timer = null
        this.#queue = []
        this.#eaten = 0
        await this.#redraw()
    }
    async #redraw() {await this.#interactionComponent.refreshInteractionComponent("status")}
}
