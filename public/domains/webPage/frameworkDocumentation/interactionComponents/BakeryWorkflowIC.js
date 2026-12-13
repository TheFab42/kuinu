import {InteractionComponent} from "kuinu/InteractionComponent.js"
import {demoButton, demoShell, demoPanelStyle, requireExecuted} from "./OrchestratorDemoUI.js"

export class BakeryWorkflowIC extends InteractionComponent {
    static declaration = {
        ownership: {children: ["kuinu.webPage.frameworkDocumentation.OrderProcessingIC"]},
        layer: "BakeryWorkflowIC",
        semantics: {description: "Simulates opening, closing and resetting the bakery workflow through intents.", concepts: ["kuinu.pizza.pizzaBakery:pizzaBakery","kuinu.webPage.frameworkDocumentation:orchestration"], purpose: "Simulate bakery lifecycle and own the order processing workflow IC"},
        dataContract: {input: {value: {}, binding: {}, callback: {}}, output: {value: {}, binding: {}, callback: {}}},
        intentContract: {
            inbound: {exampleObserved: {action: {dataType: "string"}, previous: {dataType: "string"}, next: {dataType: "string"}}},
            outbound: {
                exampleObserved: {action: {dataType: "string"}, previous: {dataType: "string"}, next: {dataType: "string"}},
                openWorkflow: {}, closeWorkflow: {}, resetWorkflow: {}
            }
        }
    }
    #open = true
    #lastResponse = "No requests yet"
    #interactionComponent = this.defineInteractionComponent({
        layer: BakeryWorkflowIC.declaration.layer,
        intentMapping: () => ({inbound: {exampleObserved: [{action: "relayObservation"}]}}),
        stateMachine: () => ({defaultState: "Open", rules: {
            Closed: {definition: {id: 0, priority: 0}, actions: {
                openBakery: {target: "Open", action: async () => {
                    requireExecuted(await this.#toWorkflow("openWorkflow"), "Open workflow")
                    this.#open = true
                    await this.#redraw()
                    await this.#observe("Open bakery", "Closed", "Open")
                }},
                resetBakery: {action: async () => await this.#reset()},
                relayObservation: {action: async observation => await this.#forward(observation)}
            }},
            Open: {definition: {id: 1, priority: 0}, actions: {
                closeBakery: {target: "Closed", action: async () => {
                    requireExecuted(await this.#toWorkflow("closeWorkflow"), "Close workflow")
                    this.#open = false
                    await this.#redraw()
                    await this.#observe("Close bakery", "Open", "Closed")
                }},
                resetBakery: {target: "Closed", action: async () => await this.#reset()},
                relayObservation: {action: async observation => await this.#forward(observation)}
            }}
        }}),
        UIdefinition: () => ({default: {
            panel: {parent: this, className: "BasicInteractionComponent", style: demoPanelStyle.map(rule => ({...rule, style: {...rule.style, gap: "40px", background: "#F4EFE4", border: "1px solid #b7b7b7", borderRadius: "6px", padding: "9px"}}))},
            heading: {parent: "panel", className: "FabElement", parameters: {tag: "span", innerHTML: () => demoShell(
                "orchestrator", "Pizza Bakery workflow", "",
                demoButton("openBakery", "Open", !this.#open) + demoButton("closeBakery", "Close", this.#open) + demoButton("resetBakery", "Reset"),
                this.#open ? "Open" : "Closed"
            )}, events: [{event: "click", function: async event => {
                const button = event.target.closest("button[data-demo-action]")
                if (!button || button.disabled) return
                const response = await this.#interactionComponent.stateChange({action: button.dataset.demoAction, response: true})
                this.#lastResponse = response.outcome + (response.context?.reason ? ": " + response.context.reason : "")
                await this.#interactionComponent.refreshInteractionComponent("feedback")
            }}], style: demoPanelStyle},
            workflow: {parent: "panel", className: "OrderProcessingIC", subscriptions: {outbound: ["openWorkflow", "closeWorkflow", "resetWorkflow"].map(intentType => ({intentType, sourceLayer: "BakeryWorkflowIC", targetLayer: "OrderProcessingIC"}))}, style: [{when: {}, style: {width: "100%", minWidth: "0"}}]},
            feedback: {parent: "panel", className: "FabElement", parameters: {tag: "span", innerHTML: () => "Bakery protocol response: " + this.#lastResponse}, style: [{when: {}, style: {fontSize: "11px", color: "#666"}}]}
        }})
    })
    async #toWorkflow(intentType) {
        return await this.#interactionComponent.sendIntent({
            recipient: this.#interactionComponent.getInteractionComponent("workflow"),
            targetLayer: "OrderProcessingIC", intentType, intent: {}
        })
    }
    async #redraw() {await this.#interactionComponent.refreshInteractionComponent("heading")}
    async #reset() {
        requireExecuted(await this.#toWorkflow("resetWorkflow"), "Reset workflow")
        this.#open = false
        this.#lastResponse = "Reset completed"
        await this.#redraw()
        await this.#observe("Reset demonstration", "Active", "Closed")
    }
    async #forward({action, previous, next}) {
        requireExecuted(await this.#interactionComponent.intent2Owner({type: "exampleObserved", intent: {action, previous, next}}), "Relay observation")
    }
    async #observe(action, previous, next) {await this.#forward({action, previous, next})}
}
