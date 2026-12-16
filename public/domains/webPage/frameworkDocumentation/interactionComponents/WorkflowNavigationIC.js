import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class WorkflowNavigationIC extends InteractionComponent {
    static declaration = {
        identity: {id: "WorkflowNavigationIC", name: "Workflow Navigation", type: "InteractionComponent"},
        semantics: {
            purpose: "Show the pizza-ordering workflow stage",
            description: "Presents stage progress and requests only explicitly available navigation."
        },
        layer: {
            dataContract: {
                input: {
                    value: {},
                    binding: {
                        stage: {dataType: "string"},
                        hasStore: {dataType: "boolean"},
                        hasCart: {dataType: "boolean"}
                    },
                    callback: {}
                },
                output: {value: {}, binding: {}, callback: {}}
            },
            intentContract: {
                inbound: {refreshStage: {}},
                outbound: {navigateToStore: {}, navigateToPizza: {}, navigateToCheckout: {}}
            },
            intentMapping: {inbound: {refreshStage: [{action: "refreshStage"}]}},
            dataModel: {
                stage: {dataType: "string", resolve: [{method: "binding", source: "stage"}]},
                hasStore: {dataType: "boolean", resolve: [{method: "binding", source: "hasStore"}]},
                hasCart: {dataType: "boolean", resolve: [{method: "binding", source: "hasCart"}]}
            },
            stateMachine: {
                defaultState: "Available",
                rules: {Available: {definition: {id: 0, priority: 0}, actions: {refreshStage: {action: "refreshStage"}}}}
            }
        }
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: WorkflowNavigationIC.declaration.identity.id,
        UIdefinition: () => ({default: {
            navigation: {
                parent: this,
                className: "FabElement",
                parameters: {tag: "nav", accessibleLabel: "Pizza ordering stages", innerHTML: async () => this.#markup()},
                events: [{event: "click", function: async event => await this.#navigate(event)}],
                style: [{when: {}, style: {display: "grid", gap: "10px", padding: "12px 0", borderTop: "1px solid #dfe3da", borderBottom: "1px solid #dfe3da", background: "transparent", color: "#252923"}}]
            }
        }}),
        actions: {refreshStage: async () => await this.#interactionComponent.refreshInteractionComponent("navigation")}
    })

    async #markup() {
        const stage = await this.#interactionComponent.data("stage")
        const hasStore = await this.#interactionComponent.data("hasStore")
        const hasCart = await this.#interactionComponent.data("hasCart")
        const stages = [
            ["StoreSelection", "Store"],
            ["PizzaSelection", "Menu"],
            ["Checkout", "Cart"],
            ["Delivery", "Delivery"]
        ]
        const progress = stages.map(([id, label], index) => {
            const current = id === stage
            const currentIndex = stages.findIndex(([candidate]) => candidate === stage)
            const complete = currentIndex > index
            const state = current ? "current" : complete ? "complete" : "upcoming"
            const marker = complete ? "✓" : String(index + 1)
            return `<li class="kuinu-ordering-step" data-state="${state}" ${current ? 'aria-current="step"' : ""}>
                <span class="kuinu-ordering-step-marker" aria-hidden="true">${marker}</span>
                <span class="kuinu-ordering-step-label">${label}</span>
            </li>`
        }).join("")
        let back = ""
        if (stage === "PizzaSelection" && !hasCart) {
            back = '<button class="kuinu-ordering-button kuinu-ordering-button--secondary" type="button" data-navigation="navigateToStore">Change store</button>'
        }
        if (stage === "Checkout") {
            back = '<button class="kuinu-ordering-button kuinu-ordering-button--secondary" type="button" data-navigation="navigateToPizza">Continue ordering</button>'
        }
        if (stage === "PizzaSelection" && hasCart) {
            back = '<button class="kuinu-ordering-button kuinu-ordering-button--secondary" type="button" data-navigation="navigateToCheckout">View cart</button>'
        }
        return `<div class="kuinu-ordering-nav">
            <ol class="kuinu-ordering-steps" aria-label="Order progress">${progress}</ol>
            <div class="kuinu-ordering-actions">${back}</div>
        </div>`
    }

    async #navigate(event) {
        const button = event.target.closest("[data-navigation]")
        if (!button) return
        const intentType = button.dataset.navigation
        if (!["navigateToStore", "navigateToPizza", "navigateToCheckout"].includes(intentType)) {
            throw new Error("WorkflowNavigationIC | invalid navigation action")
        }
        const response = await this.#interactionComponent.intent2Owner({type: intentType, intent: {}, async: true})
        if (response?.outcome !== "executed") throw new Error(`WorkflowNavigationIC | ${intentType} was not executed`)
    }
}
