import { InteractionComponent } from "kuinu/InteractionComponent.js"
import { componentAppearance, componentIcon } from "./componentAppearance.js"

// Educational workflow simulation. Only the enclosing IC and observation intents
// are actual framework instances; the depicted roles are not runtime instances.
export class OrchestratorExampleIC extends InteractionComponent {
    static declaration = {
        layer: "OrchestratorExampleIC",
        semantics: {purpose: "Visualize nested bakery workflows and independent pizza consumption"},
        dataContract: {input: {value: {}, binding: {}, callback: {}}, output: {value: {}, binding: {}, callback: {}}},
        intentContract: {inbound: {}, outbound: {exampleObserved: {action: {dataType: "string"}, previous: {dataType: "string"}, next: {dataType: "string"}}}}
    }

    #open = false
    #loaded = false
    #displayed = false
    #production = "Idle"
    #productionVisible = false
    #consumerVisible = false
    #orders = ["Margherita", "Diavola", "Hawaii", "Prosciutto"].map((pizza, id) => ({id, pizza, done: false}))
    #selected = null
    #queue = []
    #eaten = 0
    #activity = []
    #productionTimer = null
    #eatingTimer = null
    #interactionComponent = this.defineInteractionComponent({
        layer: OrchestratorExampleIC.declaration.layer,
        stateMachine: () => ({defaultState: "Available", rules: {
            Available: {definition: {id: 0, priority: 0}, actions: {
                open: {action: async () => {if (!this.#open) {this.#open = true; await this.#observe("Open bakery", "Closed", "Open")}}},
                close: {action: async () => {if (this.#open) {this.#open = false; await this.#observe("Close bakery", "Open", "Closed")}}},
                check: {action: async () => {if (this.#open && this.#production === "Idle") {this.#loaded = true; await this.#observe("Simulated getOrders()", "Idle", "Orders loaded")}}},
                display: {action: async () => {if (this.#open && this.#loaded) {this.#displayed = true; await this.#observe("Simulated order contract fulfillment", "Orders loaded", "Orders displayed")}}},
                select: {action: async ({id}) => {if (this.#open && this.#displayed && this.#production === "Idle" && this.#orders.some(order => order.id === id && !order.done)) {this.#selected = id; await this.#observe("Select order", "Orders displayed", "Order selected")}}},
                bake: {action: async () => {
                    if (!this.#open || !this.#displayed || this.#production !== "Idle" || this.#selected === null) return
                    this.#productionVisible = true
                    this.#production = "Creating"
                    await this.#observe("Simulated production start", "Idle", "Creating")
                    this.#productionTimer = setTimeout(() => this.#timerAction("created"), 1000)
                }},
                created: {action: async () => {
                    if (this.#production !== "Creating") return
                    this.#production = "Baking"
                    await this.#observe("Automatic production step", "Creating", "Baking")
                    this.#productionTimer = setTimeout(() => this.#timerAction("completed"), 2000)
                }},
                completed: {action: async () => {
                    if (this.#production !== "Baking") return
                    const order = this.#orders.find(order => order.id === this.#selected)
                    order.done = true
                    this.#selected = null
                    this.#production = "Idle"
                    this.#consumerVisible = true
                    this.#queue.push(order.pizza)
                    await this.#observe("Simulated pizzaCompleted / receivePizza", "Baking", "Completed")
                    this.#scheduleEating()
                }},
                eaten: {action: async () => {
                    this.#eatingTimer = null
                    if (!this.#queue.length) return
                    this.#queue.shift()
                    this.#eaten++
                    await this.#observe("Pizza consumed", "Eating", this.#queue.length ? "Eating" : "Idle")
                    this.#scheduleEating()
                }},
                reset: {action: async () => {
                    clearTimeout(this.#productionTimer)
                    clearTimeout(this.#eatingTimer)
                    this.#productionTimer = this.#eatingTimer = null
                    this.#open = this.#loaded = this.#displayed = this.#productionVisible = this.#consumerVisible = false
                    this.#production = "Idle"
                    this.#orders.forEach(order => order.done = false)
                    this.#selected = null
                    this.#queue = []
                    this.#eaten = 0
                    this.#activity = []
                    await this.#observe("Reset demonstration", "Active", "Closed")
                }}
            }}
        }}),
        UIdefinition: () => ({default: {
            bakery: {parent: this, className: "FabElement", parameters: {tag: "div", innerHTML: () => this.#markup()},
                events: [{event: "click", function: async event => {
                    const button = event.target.closest("button[data-bakery-action]")
                    if (!button || button.disabled) return
                    const action = button.dataset.bakeryAction
                    if (action === "select") await this.#interactionComponent.stateChange({action, args: {id: Number(button.dataset.order)}})
                    else await this.#interactionComponent.stateChange({action})
                }}],
                style: [{when: {}, style: {minWidth: "0", width: "100%"}}]}
        }})
    })

    #timerAction(action) {
        this.#interactionComponent.stateChange({action}).catch(error => console.error("Bakery demonstration | timer action failed", error))
    }

    #scheduleEating() {
        if (this.#queue.length && this.#eatingTimer === null) this.#eatingTimer = setTimeout(() => this.#timerAction("eaten"), 10000)
    }

    async #observe(action, previous, next) {
        this.#activity.push(action + ": " + previous + " → " + next)
        await this.#interactionComponent.refreshInteractionComponent("bakery")
        const response = await this.#interactionComponent.intent2Owner({type: "exampleObserved", intent: {action, previous, next}})
        if (response.outcome !== "executed") throw new Error("OrchestratorExampleIC | observation failed")
    }

    #button(action, label, enabled, extra = "") {
        return '<button type="button" data-bakery-action="' + action + '" ' + extra + (enabled ? '' : ' disabled') + ' style="font:inherit;font-size:12px;border:1px solid #aaa;border-radius:4px;background:#fff;padding:4px 7px;color:' + (enabled ? '#252923' : '#999') + ';cursor:' + (enabled ? 'pointer' : 'default') + '">' + label + '</button>'
    }

    #shell(role, title, content, actions = "", state = "") {
        return '<section style="background:' + componentAppearance[role].color + ';border:1px solid #b7b7b7;border-radius:6px;padding:8px;min-width:0;box-sizing:border-box;display:grid;align-content:start;gap:8px"><div style="display:flex;align-items:center;gap:5px;font-size:13px;font-weight:bold">' + componentIcon(role) + '<span>' + title + '</span></div>' + (actions || state ? '<div style="display:flex;align-items:center;flex-wrap:wrap;gap:4px">' + actions + '<span style="margin-left:auto;font-size:11px;color:#555">' + state + '</span></div>' : '') + content + '</section>'
    }

    #markup() {
        const busy = this.#production !== "Idle"
        const api = this.#loaded ? this.#shell("api", "Orders API", '<div style="font-size:12px">Simulated getOrders()<br>' + this.#orders.length + ' orders returned</div>') : ""
        const orders = this.#displayed ? this.#shell("interactionComponent", "Orders IC", this.#orders.map(order => this.#button("select", (order.done ? "✓ " : this.#selected === order.id ? "◉ " : "○ ") + order.pizza, this.#open && !busy && !order.done, 'data-order="' + order.id + '"')).join("")) : ""
        const selected = this.#orders.find(order => order.id === this.#selected)
        const production = this.#productionVisible ? this.#shell("orchestrator", "Pizza Production", '<div style="font-size:12px;text-align:center">' + (busy ? selected?.pizza : "Ready for next order") + '</div><div style="font-size:12px"> ' + (this.#production === "Creating" ? "→" : busy ? "✓" : "○") + ' Create<br>' + (this.#production === "Baking" ? "→" : "○") + ' Bake<br>○ Report finish</div>', "", this.#production) : ""
        const consumer = this.#consumerVisible ? this.#shell("interactionComponent", "Kuinu IC", '<img alt="' + (this.#queue.length ? "Eating Kuinu" : "Hungry Kuinu") + '" src="/kuinuCore/resources/' + (this.#queue.length ? "kuinuBlackMunching.gif" : "kuinuBlack.gif") + '" style="width:100%;max-width:110px;display:block;margin:auto"><div style="font-size:12px;overflow-wrap:anywhere">' + this.#queue.map(pizza => "🍕 " + pizza).join("<br>") + '</div><div style="font-size:11px">Queued: ' + this.#queue.length + ' · Eaten: ' + this.#eaten + '</div>', "", this.#queue.length ? "Eating" : "Idle") : ""
        const workflow = this.#open || this.#loaded || busy || this.#consumerVisible ? this.#shell("orchestrator", "Order Processing Orchestrator", '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(125px,100%),1fr));gap:6px;align-items:start">' + api + orders + production + consumer + '</div>', this.#button("check", "Check orders", this.#open && !busy) + this.#button("display", "Display orders", this.#open && this.#loaded && !this.#displayed) + this.#button("bake", "Bake pizza", this.#open && this.#displayed && !busy && this.#selected !== null), busy ? "Producing" : this.#displayed ? "Orders displayed" : this.#loaded ? "Orders loaded" : "Idle") : ""
        return this.#shell("orchestrator", "Pizza Bakery Orchestrator", workflow, this.#button("open", "Open", !this.#open) + this.#button("close", "Close", this.#open) + this.#button("reset", "Reset", true), this.#open ? "Open" : "Closed") + '<div style="font-size:11px;padding:8px;color:#555"><strong>Simulated workflow activity</strong><br>' + this.#activity.slice(-6).join("<br>") + '</div>'
    }
}
