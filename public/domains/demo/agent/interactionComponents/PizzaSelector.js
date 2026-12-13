import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class PizzaSelector extends InteractionComponent {
    static declaration = {
        identity: {
            id: "PizzaSelector",
            name: "Pizza Selector",
            type: "InteractionComponent"
        },

        semantics: {description: "Maintains available pizza options and selection, exposes queries and handles selection intents.",   purpose: "Select pizza and expose available options"},
        relations: {represents: ["kuinu.pizza.pizzaRestaurant:menu","kuinu.pizza:pizzaVariety"]},

        layer: {
            ownership: {children: ["kuinu.Collection"]},
            dataContract: {input: {value: {compact: {dataType: "boolean", defaultValue: false}}, binding: {}, callback: {}}, output: {value: {}, binding: {selectedPizza: {dataType: "string"}}, callback: {}}},

            intentContract: {inbound: {
                getPizzaOptions: {result: {dataType: "array", format: "object"}},
                getSelectedPizza: {result: {dataType: "string", enum: ["Margherita", "Diavola", "Prosciutto", "Hawaii"]}},
                selectPizza: {result: {dataType: "string", enum: ["Margherita", "Diavola", "Prosciutto", "Hawaii"]}},
                toggleFaubiTime: {}, clicked: {}
            }, outbound: {pizzaRequested: {}, faubiTimeRequested: {}, activate: {}, inactivate: {}}},
            subscriptions: {
                activation: {
                    target: {entity: "ActiveInactiveItem"},
                    scope: "descendants",
                    direction: "outbound",
                    intents: ["activate", "inactivate"]
                },
                selection: {
                    target: {entity: "ActiveInactiveItem"},
                    scope: "descendants",
                    direction: "inbound",
                    intents: ["clicked"]
                }
            },

            intentMapping: ({
                inbound: {
                    getPizzaOptions: [{action: "getPizzaOptions"}],
                    getSelectedPizza: [{action: "getSelectedPizza"}],
                    selectPizza: [{action: "selectPizza"}],
                    toggleFaubiTime: [{action: "toggleFaubiTime"}],
                    clicked: [{action: "clicked"}]
                }
            }),

            dataModel: ({
                compact: {dataType: "boolean", resolve: [{method: "value", source: "compact"}]}
            }),

            stateMachine: ({
                defaultState: "Available",

                rules: {
                    Available: {definition: {id: 0, priority: 0}, actions: {
                        getPizzaOptions: {interState: "Available", target: "Available", action: "Available_getPizzaOptions"},
                        getSelectedPizza: {interState: "Available", target: "Available", action: "Available_getSelectedPizza"},
                        clicked: {interState: "Available", target: "Available", action: "Available_clicked"},
                        selectPizza: {interState: "Available", target: "Available", action: "Available_selectPizza"},
                        toggleFaubiTime: {interState: "FaubiTime", target: "FaubiTime", action: "Available_toggleFaubiTime"}
                    }},
                    FaubiTime: {definition: {id: 1, priority: 0}, actions: {
                        getPizzaOptions: {interState: "FaubiTime", target: "FaubiTime", action: "FaubiTime_getPizzaOptions"},
                        getSelectedPizza: {interState: "FaubiTime", target: "FaubiTime", action: "FaubiTime_getSelectedPizza"},
                        clicked: {interState: "FaubiTime", target: "FaubiTime", action: "FaubiTime_clicked"},
                        toggleFaubiTime: {interState: "Available", target: "Available", action: "FaubiTime_toggleFaubiTime"}
                    }}
                }
            })
        }
    }
    #options = [
        {value: "Margherita", semantics: "Vegetarian, tomato, mozzarella"},
        {value: "Diavola", semantics: "Spicy, salami"},
        {value: "Prosciutto", semantics: "Ham, mild"},
        {value: "Hawaii", semantics: "Ham, pineapple, sweet"}
    ]
    #selected = 0
    #interactionComponent = this.defineInteractionComponent({
        layer: PizzaSelector.declaration.identity.id,
        outputFulfillment: () => ({value: {}, binding: {selectedPizza: () => this.#options[this.#selected].value}, callback: {}}),

        onInitialize: async () => {},

        UIdefinition: () => ({default: {
            innerShell: {
                parent: this, className: "BasicInteractionComponent", 
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: async () => (await this.#interactionComponent.data("compact")) ? "2px" : "12px", padding: async () => (await this.#interactionComponent.data("compact")) ? "4px" : breakpoint === "mobile" ? "14px" : "20px", margin: "6px", backgroundColor: "#f3f4ef", color: "#252923", borderRadius: "12px", minWidth: "0", height: "100%"}}))
            },
            eyebrow: {
                parent: "innerShell", className: "FabElement", condition: async () => !(await this.#interactionComponent.data("compact")), 
                parameters: {tag: "span", innerHTML: "01 / HUMAN INTERACTION"}, 
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {fontSize: "11px", letterSpacing: "1.5px", color: "#68724c"}}))
            },
            heading: {
                parent: "innerShell", className: "FabElement", condition: async () => !(await this.#interactionComponent.data("compact")), 
                parameters: {tag: "span", innerHTML: "Use Widget to choose a pizza"}, 
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {fontSize: "22px", fontWeight: "bold"}}))
            },
            selection: {
                parent: "innerShell", className: "FabElement", condition: async () => !(await this.#interactionComponent.data("compact")), 
                parameters: {tag: "span", innerHTML: () => "Selected: " + this.#options[this.#selected].value + "<br/>Semantics: {" + this.#options[this.#selected].semantics + "}"}, 
                style: [{when: {}, style: {display: "block", fontWeight: "bold", marginBottom: "12px"}}]
            },
            pizzaItems: {parent: "innerShell", className: "Collection",
                contractFulfillment: {
                    value: {className: "ActiveInactiveItem", compositionMember: "", idField: "value"},
                    binding: {
                        items: () => this.#options,
                        contractFulfillment: () => ({value: {}, binding: {
                            label: id => id,
                            backgroundColorActive: () => "#C7F000",
                            backgroundColorInactive: () => "#FFFFFF",
                            initiallyActive: id => id === this.#options[this.#selected].value,
                            clickRecipient: () => ({className: "PizzaSelector", domain: "kuinu.demo.agent"})
                        }, callback: {}})
                    }, callback: {}
                },
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: "grid", width: "100%"}}))
            },
/*             faubi: {parent: "innerShell", className: "FabElement", condition: async () => !(await this.#interactionComponent.data("compact")), parameters: {tag: "span", innerHTML: "Toggle FaubiTime"},
                events: [{event: "click", function: () => this.#interactionComponent.intent2Owner({type: "faubiTimeRequested", intent: {}})}],
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: "block", cursor: "pointer", padding: "12px", color: "#53603c"}}))
            } */
        }}),

        actions: {
            Available_getPizzaOptions: () => this.#options.map(option => ({...option})),
            Available_getSelectedPizza: () => this.#options[this.#selected].value,
            Available_clicked: async ({id}) => await this.#interactionComponent.intent2Owner({type: "pizzaRequested", intent: {pizza: id}}),
            Available_selectPizza: async ({pizza}) => {
                const index = this.#options.findIndex(option => option.value === pizza)
                if (index < 0) throw new Error("Unknown pizza")
                const items = await this.#interactionComponent.callContract({fulfiller: this.#interactionComponent.getInteractionComponent("pizzaItems"), type: "binding", name: "collectionItems"})
                for (const item of items) {
                    const response = await this.#interactionComponent.sendIntent({recipient: item, intentType: item.id === pizza ? "activate" : "inactivate", intent: {}})
                    if (response.outcome !== "executed") throw new Error("Item activation failed: " + item.id)
                }
                this.#selected = index
                if (!(await this.#interactionComponent.data("compact"))) await this.#interactionComponent.refreshInteractionComponent("selection")
                return pizza
            },

            Available_toggleFaubiTime: () => "FaubiTime",
            FaubiTime_getPizzaOptions: () => this.#options.map(option => ({...option})),
            FaubiTime_getSelectedPizza: () => this.#options[this.#selected].value,
            FaubiTime_clicked: async ({id}) => await this.#interactionComponent.intent2Owner({type: "pizzaRequested", intent: {pizza: id}}),
            FaubiTime_toggleFaubiTime: () => "Available"
        }
    })
}
