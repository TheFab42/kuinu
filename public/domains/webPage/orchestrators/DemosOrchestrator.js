import { Orchestrator } from "kuinu/Orchestrator.js"

export class DemosOrchestrator extends Orchestrator {
    static declaration = {
        identity: {
            id: "DemosOrchestrator",
            name: "Demos and PoCs Orchestrator",
            type: "Orchestrator"
        },
        semantics: {
            purpose: "Consolidate and present executable Kuinu demonstrations",
            description: "Coordinates the Demos and PoCs presentation and launches existing demonstration implementations.",
            userGoal: "Explore executable Kuinu capabilities"
        },
        relations: {represents: ["kuinu.webPage:website", "kuinu.webPage:navigation"]},
        layer: {
            composition: {
                page: {entity: "DemosPageIC", cardinality: "1"},
                pizzaFactory: {entity: "PizzaFactoryOrchestrator", cardinality: "1"},
                agentDemo: {entity: "AgentDemoOrchestrator", cardinality: "1"},
                settingsDemo: {entity: "SettingsDemo", cardinality: "1"},
                layoutDemo: {entity: "LayoutComponent", cardinality: "1"},
                derivedDemo: {entity: "DerivedComponent", cardinality: "1"},
                nestedCollectionDemo: {entity: "NestedCollection", cardinality: "1"},
                explorer: {entity: "ExplorerOrchestrator", cardinality: "1"}
            },
            presentation: {
                page: {component: "DemosPageIC", workspace: "EntryWorkspace", target: "main", intent: "present", policy: "replace", priority: 0},
                settings: {component: "SettingsDemo", workspace: "EntryWorkspace", target: "main", intent: "present", policy: "replace", priority: 0},
                layout: {component: "LayoutComponent", workspace: "EntryWorkspace", target: "main", intent: "present", policy: "replace", priority: 0},
                derived: {component: "DerivedComponent", workspace: "EntryWorkspace", target: "main", intent: "present", policy: "replace", priority: 0},
                nested: {component: "NestedCollection", workspace: "EntryWorkspace", target: "main", intent: "present", policy: "replace", priority: 0}
            },
            intentContract: {
                inbound: {
                    activate: {},
                    openDemo: {parameters: {id: {dataType: "string"}}},
                    itemClick: {parameters: {id: {dataType: "string"}}}
                },
                outbound: {
                    activate: {}
                }
            },
            intentMapping: {
                inbound: {
                    activate: [{action: "activate"}],
                    openDemo: [{action: "openDemo"}],
                    itemClick: [{action: "itemClick"}]
                }
            },
            dataModel: {},
            stateMachine: {
                defaultState: "Instantiated",
                rules: {
                    Instantiated: {
                        definition: {id: 0, priority: -1},
                        actions: {activate: {interState: "Active", target: "Active", action: "Instantiated_activate"}}
                    },
                    Active: {
                        definition: {id: 1, priority: -1},
                        actions: {
                            activate: {action: "Active_activate"},
                            openDemo: {action: "Active_openDemo"},
                            itemClick: {action: "Active_itemClick"}
                        }
                    }
                }
            }
        }
    }

    #page
    #pizzaFactory
    #agentDemo
    #explorer
    #settings
    #layout
    #derived
    #nested

    #orchestrator = this.defineOrchestrator({
        layer: DemosOrchestrator.declaration.identity.id,
        actions: {
            Instantiated_activate: async () => {
                this.#page = await this.#orchestrator.instantiate({
                    component: "page",
                    id: "DemosPageIC",
                    contract: {}
                })
                await this.#present()
            },
            Active_activate: async () => await this.#present(),
            Active_itemClick: async ({id}) => {
                if (!this.#page) return {outcome: "ignored", context: {reason: "pageUnavailable"}}
                return await this.#orchestrator.sendIntent({
                    recipient: this.#page,
                    intentType: "selectPage",
                    intent: {id},
                    async: true
                })
            },
            Active_openDemo: async ({id}) => await this.#openDemo(id)
        }
    })

    async #present() {
        return await this.#orchestrator.requestPresentation({presentation: "page"})
    }

    async #openDemo(id) {
        if (id === "componentOrchestration") {
            if (!this.#pizzaFactory) {
                this.#pizzaFactory = await this.#orchestrator.instantiate({
                    component: "pizzaFactory",
                    id: "PizzaFactoryOrchestrator",
                    targetWorkspace: "EntryWorkspace",
                    subscriptions: {outbound: ["activate"]}
                })
            }
            return await this.#orchestrator.sendIntent({
                recipient: this.#pizzaFactory,
                intentType: "activate",
                intent: {},
                async: true
            })
        }
        if (id === "semanticDiscovery") {
            if (!this.#agentDemo) {
                this.#agentDemo = await this.#orchestrator.instantiate({
                    component: "agentDemo",
                    id: "AgentDemoOrchestrator",
                    targetWorkspace: "EntryWorkspace",
                    subscriptions: {outbound: ["activate"]}
                })
            }
            return await this.#orchestrator.sendIntent({
                recipient: this.#agentDemo,
                intentType: "activate",
                intent: {},
                async: true
            })
        }
        if (id === "runtimeTransparency") {
            if (!this.#explorer) {
                this.#explorer = await this.#orchestrator.instantiate({
                    component: "explorer",
                    id: "ExplorerOrchestrator",
                    targetWorkspace: "EntryWorkspace",
                    subscriptions: {outbound: ["activate"]}
                })
            }
            return await this.#orchestrator.sendIntent({
                recipient: this.#explorer,
                intentType: "activate",
                intent: {},
                async: true
            })
        }
        if (id === "settingsLocalization") {
            if (!this.#settings) {
                this.#settings = await this.#orchestrator.instantiate({
                    component: "settingsDemo",
                    id: "DemosSettingsDemo",
                    contract: {}
                })
            }
            return await this.#orchestrator.requestPresentation({presentation: "settings"})
        }
        if (id === "responsiveLayouts") {
            if (!this.#layout) {
                this.#layout = await this.#orchestrator.instantiate({
                    component: "layoutDemo",
                    id: "DemosLayoutComponent",
                    contract: {}
                })
            }
            return await this.#orchestrator.requestPresentation({presentation: "layout"})
        }
        if (id === "dataBinding") {
            if (!this.#derived) {
                this.#derived = await this.#orchestrator.instantiate({
                    component: "derivedDemo",
                    id: "DemosDerivedComponent",
                    contract: {}
                })
            }
            return await this.#orchestrator.requestPresentation({presentation: "derived"})
        }
        if (id === "nestedCollections") {
            if (!this.#nested) {
                this.#nested = await this.#orchestrator.instantiate({
                    component: "nestedCollectionDemo",
                    id: "DemosNestedCollection",
                    contract: {}
                })
            }
            return await this.#orchestrator.requestPresentation({presentation: "nested"})
        }
        return await this.#present()
    }
}
