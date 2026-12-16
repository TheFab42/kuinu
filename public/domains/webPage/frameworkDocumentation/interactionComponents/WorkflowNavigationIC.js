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
                style: [{when: {}, style: {display: "grid", gap: "10px", padding: "14px", borderRadius: "10px", background: "#F4EFE4", color: "#252923"}}]
            }
        }}),
        actions: {refreshStage: async () => await this.#interactionComponent.refreshInteractionComponent("navigation")}
    })

    async #markup() {
        const stage = await this.#interactionComponent.data("stage")
        const hasStore = await this.#interactionComponent.data("hasStore")
        const hasCart = await this.#interactionComponent.data("hasCart")
        const stages = [
            ["StoreSelection", "1. Store"],
            ["PizzaSelection", "2. Pizza"],
            ["Checkout", "3. Checkout"],
            ["Delivery", "4. Delivery"]
        ]
        const progress = stages.map(([id, label], index) => {
            const current = id === stage
            const complete = stages.findIndex(([candidate]) => candidate === stage) > index
            return `<span aria-current="${current ? "step" : "false"}" style="padding:7px 10px;border-radius:20px;background:${current ? "#C7F000" : complete ? "#e5ecd3" : "#ffffff"};font-weight:${current ? "700" : "500"}">${label}</span>`
        }).join("")
        let back = ""
        if (stage === "PizzaSelection" && !hasCart) back = '<button type="button" data-navigation="navigateToStore">← Change store</button>'
        if (stage === "Checkout") back = '<button type="button" data-navigation="navigateToPizza">← Back to pizzas</button>'
        if (stage === "PizzaSelection" && hasCart) back = '<button type="button" data-navigation="navigateToCheckout">Review cart →</button>'
        return `<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px"><div style="display:flex;flex-wrap:wrap;gap:7px">${progress}</div>${back}</div>`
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
