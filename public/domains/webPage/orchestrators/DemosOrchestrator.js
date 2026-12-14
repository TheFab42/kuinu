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
            description: "Coordinates the Demos and PoCs page and lazily presents existing demonstrations in a dedicated nested workspace.",
            userGoal: "Explore executable Kuinu capabilities"
        },
        relations: {represents: ["kuinu.webPage:website", "kuinu.webPage:navigation"]},
        layer: {
            composition: {
                page: {entity: "DemosPageIC", cardinality: "1"},
                sidebar: {entity: "DemosPageIC", cardinality: "1"},
                layoutWorkspace: {entity: "Workspace", cardinality: "1"},
                embeddedWorkspace: {entity: "Workspace", cardinality: "1"},
                pizzaFactory: {entity: "PizzaFactoryOrchestrator", cardinality: "1"},
                agentDemo: {entity: "AgentDemoOrchestrator", cardinality: "1"},
                settingsDemo: {entity: "SettingsDemoOrchestrator", cardinality: "1"},
                layoutDemo: {entity: "LayoutComponent", cardinality: "1"},
                derivedDemo: {entity: "DerivedComponent", cardinality: "1"},
                nestedCollectionDemo: {entity: "NestedCollection", cardinality: "1"},
                explorer: {entity: "ExplorerOrchestrator", cardinality: "1"}
            },
            presentation: {
                layoutContext: {component: "DemosLayoutWorkspace", workspace: "EntryWorkspace", target: "main", intent: "present", policy: "replace", priority: 0},
                pageHidden: {component: "DemosLayoutWorkspace", workspace: "EntryWorkspace", target: "main", intent: "hide"},
                page: {component: "DemosPageIC", workspace: "DemosLayoutWorkspace", target: "heading", intent: "present", policy: "replace", priority: 0},
                sidebar: {component: "DemosSidebarIC", workspace: "DemosLayoutWorkspace", target: "sidebar", intent: "present", policy: "replace", priority: 0},
                embeddedContext: {component: "DemosEmbeddedWorkspace", workspace: "DemosLayoutWorkspace", target: "demo", intent: "present", policy: "replace", priority: 0},
                standaloneContext: {component: "DemosEmbeddedWorkspace", workspace: "EntryWorkspace", target: "main", intent: "present", policy: "replace", priority: 0},
                settings: {component: "DemosSettingsDemo", workspace: "DemosEmbeddedWorkspace", target: "main", intent: "present", policy: "replace", priority: 0},
                settingsHidden: {component: "DemosSettingsDemo", workspace: "DemosEmbeddedWorkspace", target: "main", intent: "hide"},
                layout: {component: "DemosLayoutComponent", workspace: "DemosEmbeddedWorkspace", target: "main", intent: "present", policy: "replace", priority: 0},
                layoutHidden: {component: "DemosLayoutComponent", workspace: "DemosEmbeddedWorkspace", target: "main", intent: "hide"},
                derived: {component: "DemosDerivedComponent", workspace: "DemosEmbeddedWorkspace", target: "main", intent: "present", policy: "replace", priority: 0},
                derivedHidden: {component: "DemosDerivedComponent", workspace: "DemosEmbeddedWorkspace", target: "main", intent: "hide"},
                nested: {component: "DemosNestedCollection", workspace: "DemosEmbeddedWorkspace", target: "main", intent: "present", policy: "replace", priority: 0},
                nestedHidden: {component: "DemosNestedCollection", workspace: "DemosEmbeddedWorkspace", target: "main", intent: "hide"}
            },
            intentContract: {
                inbound: {
                    activate: {parameters: {
                        id: {dataType: "string", optional: true},
                        embedded: {dataType: "boolean", optional: true}
                    }},
                    deactivate: {},
                    itemClick: {parameters: {id: {dataType: "string"}}},
                    perspectiveSelected: {parameters: {
                        id: {dataType: "string"},
                        perspective: {dataType: "string"}
                    }},
                    openDemo: {parameters: {id: {dataType: "string"}}},
                    languageSelected: {parameters: {language: {dataType: "string"}}}
                },
                outbound: {
                    activate: {parameters: {embedded: {dataType: "boolean", optional: true}}},
                    deactivate: {parameters: {embedded: {dataType: "boolean", optional: true}}},
                    setPresentationContext: {parameters: {context: {dataType: "string"}}},
                    demoLoading: {parameters: {visible: {dataType: "boolean"}}},
                    languageSelected: {parameters: {language: {dataType: "string"}}},
                    selectPage: {parameters: {id: {dataType: "string"}}}
                }
            },
            subscriptions: {
                sidebarEvents: {target: {composition: "sidebar"}, scope: "instance", direction: "inbound", intents: ["itemClick"]},
                sidebarCommands: {target: {composition: "sidebar"}, scope: "instance", direction: "outbound", intents: ["selectPage"]},
                pageEvents: {
                    target: {composition: "page"},
                    scope: "instance",
                    direction: "inbound",
                    intents: ["itemClick", "perspectiveSelected", "openDemo"]
                },
                pageCommands: {
                    target: {composition: "page"},
                    scope: "instance",
                    direction: "outbound",
                    intents: ["selectPage"]
                },
                settingsEvents: {
                    target: {composition: "settingsDemo"},
                    scope: "instance",
                    direction: "inbound",
                        intents: ["languageSelected", "foodPreferenceSelected", "tokyoLanguageOverride"]
                },
                pizzaControls: {
                    target: {composition: "pizzaFactory"},
                    scope: "instance",
                    direction: "outbound",
                    intents: ["activate", "deactivate", "setPresentationContext"]
                },
                agentControls: {
                    target: {composition: "agentDemo"},
                    scope: "instance",
                    direction: "outbound",
                    intents: ["activate", "deactivate", "setPresentationContext"]
                },
                explorerActivation: {
                    target: {composition: "explorer"},
                    scope: "instance",
                    direction: "outbound",
                    intents: ["activate"]
                }
            },
            intentMapping: {
                inbound: {
                    activate: [{action: "activate"}],
                    deactivate: [{action: "deactivate"}],
                    itemClick: [{action: "itemClick"}],
                    perspectiveSelected: [{action: "perspectiveSelected"}],
                    openDemo: [{action: "openDemo"}],
                    languageSelected: [{action: "languageSelected"}]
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
                            deactivate: {action: "Active_deactivate"},
                            itemClick: {action: "Active_itemClick"},
                            perspectiveSelected: {action: "Active_perspectiveSelected"},
                            openDemo: {action: "Active_openDemo"},
                            languageSelected: {action: "Active_languageSelected"}
                        }
                    }
                }
            }
        }
    }

    #page
    #sidebar
    #layoutWorkspace
    #embeddedHost
    #embeddedWorkspace
    #pizzaFactory
    #agentDemo
    #explorer
    #settings
    #layout
    #derived
    #nested
    #selectedItemId = "overview"
    #perspective = "live"
    #presentedDemoId = null
    #standaloneDemoId = null
    #transition = Promise.resolve()

    #orchestrator = this.defineOrchestrator({
        layer: DemosOrchestrator.declaration.identity.id,
        actions: {
            Instantiated_activate: async args => await this.#enqueueTransition(async () => {
                if (args?.id) return await this.#activateStandalone(args.id)
                return await this.#activateDemos()
            }),
            Active_activate: async args => await this.#enqueueTransition(async () => {
                if (args?.id) return await this.#activateStandalone(args.id)
                return await this.#activateDemos()
            }),
            Active_deactivate: async () => await this.#enqueueTransition(async () => await this.#deactivate()),
            Active_itemClick: async ({id}) => await this.#enqueueTransition(async () => await this.#selectPage(id)),
            Active_perspectiveSelected: async ({id, perspective}) => await this.#enqueueTransition(async () => await this.#selectPerspective(id, perspective)),
            Active_openDemo: async ({id}) => await this.#enqueueTransition(async () => await this.#openDemo(id)),
            Active_languageSelected: async ({language}) => await this.#enqueueTransition(async () => {
                const response = await this.#orchestrator.intent2Owner({
                    type: "languageSelected",
                    intent: {language},
                    async: true
                })
                if (response.outcome !== "executed") throw new Error("DemosOrchestrator | language selection was not executed")
                return response
            })
        }
    })

    #enqueueTransition(action) {
        const transition = this.#transition.then(action, action)
        this.#transition = transition.catch(() => {})
        return transition
    }

    async #ensurePage() {
        if (this.#page) return
        this.#layoutWorkspace = await this.#orchestrator.instantiate({
            component: "layoutWorkspace", id: "DemosLayoutWorkspace", contract: {
                underlyingWorkspace: "EntryWorkspace",
                slots: {sidebar: {gridArea: "sidebar", capacity: 1}, heading: {gridArea: "heading", capacity: 1}, demo: {gridArea: "demo", capacity: 1}},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {
                    display: "grid", gridTemplateColumns: breakpoint === "mobile" ? "minmax(0,1fr)" : breakpoint === "screen" ? "240px minmax(0,1fr)" : "200px minmax(0,1fr)",
                    gridTemplateAreas: breakpoint === "mobile" ? '"sidebar" "heading" "demo"' : '"sidebar heading" "sidebar demo"',
                    gridTemplateRows: breakpoint === "mobile" ? "auto auto auto" : "auto 1fr", alignItems: "start", alignContent: "start", gap: "16px", padding: "16px", width: "100%", minWidth: "0", boxSizing: "border-box"
                }}))
            }
        })
        this.#sidebar = await this.#orchestrator.instantiate({component: "sidebar", id: "DemosSidebarIC", contract: {value: {region: "sidebar"}}})
        this.#page = await this.#orchestrator.instantiate({
            component: "page",
            id: "DemosPageIC",
            contract: {value: {region: "content"}}
        })
    }

    async #activateDemos() {
        await this.#ensurePage()
        if (this.#standaloneDemoId) {
            await this.#hideDemo(this.#standaloneDemoId, false)
            this.#standaloneDemoId = null
        }
        await this.#withdrawEmbeddedContext()
        await this.#orchestrator.requestPresentation({presentation: "layoutContext"})
        await this.#orchestrator.requestPresentation({presentation: "sidebar"})
        await this.#orchestrator.requestPresentation({presentation: "page"})
        if (this.#perspective === "live" && this.#isEmbeddedDemo(this.#selectedItemId)) {
            return await this.#showDemo(this.#selectedItemId)
        }
        return {outcome: "executed", context: {perspective: this.#perspective}}
    }

    async #activateStandalone(id) {
        if (!["componentOrchestration", "semanticDiscovery"].includes(id)) {
            return {outcome: "ignored", context: {reason: "standaloneDemoUnavailable", id}}
        }
        await this.#hideCurrentDemo()
        if (this.#page) await this.#orchestrator.requestPresentation({presentation: "pageHidden"})
        if (this.#standaloneDemoId && this.#standaloneDemoId !== id) {
            await this.#hideDemo(this.#standaloneDemoId, false)
        }
        await this.#ensureEmbeddedWorkspace(true)
        const demo = await this.#ensureOrchestratedDemo(id, "DemosEmbeddedWorkspace")
        await this.#setDemoPresentationContext(demo)
        const response = await this.#orchestrator.sendIntent({
            recipient: demo,
            intentType: "activate",
            intent: {embedded: false},
            async: true
        })
        this.#standaloneDemoId = id
        return response
    }

    async #selectPage(id) {
        if (!["overview", "componentOrchestration", "dataBinding", "nestedCollections", "responsiveLayouts",
            "settingsLocalization", "backendIntegration", "authenticationRecovery", "semanticDiscovery",
            "protocolEnforcement", "runtimeTransparency"].includes(id)) {
            return {outcome: "ignored", context: {reason: "unknownDemoItem", id}}
        }
        await this.#hideCurrentDemo()
        this.#selectedItemId = id
        this.#perspective = "live"
        const response = await this.#orchestrator.sendIntent({
            recipient: this.#page,
            intentType: "selectPage",
            intent: {id},
            async: true
        })
        await this.#orchestrator.sendIntent({recipient: this.#sidebar, intentType: "selectPage", intent: {id}, async: true})
        if (this.#isEmbeddedDemo(id)) await this.#showDemo(id)
        return response
    }

    async #selectPerspective(id, perspective) {
        if (id !== this.#selectedItemId || !["live", "protocol", "implementation"].includes(perspective)) {
            return {outcome: "ignored", context: {reason: "staleOrInvalidPerspective", id, perspective}}
        }
        this.#perspective = perspective
        if (perspective === "live" && this.#isEmbeddedDemo(id)) return await this.#showDemo(id)
        await this.#hideCurrentDemo()
        return {outcome: "executed", context: {id, perspective}}
    }

    async #openDemo(id) {
        if (id === "runtimeTransparency" || id === "runtimeExplorer") {
            await this.#deactivate()
            if (!this.#explorer) {
                this.#explorer = await this.#orchestrator.instantiate({
                    component: "explorer",
                    id: "DemosRuntimeExplorer"
                })
            }
            return await this.#orchestrator.sendIntent({
                recipient: this.#explorer,
                intentType: "activate",
                intent: {},
                async: true
            })
        }
        return await this.#activateStandalone(id)
    }

    async #deactivate() {
        await this.#hideCurrentDemo()
        if (this.#standaloneDemoId) {
            await this.#hideDemo(this.#standaloneDemoId, false)
            this.#standaloneDemoId = null
        }
        if (this.#page) await this.#orchestrator.requestPresentation({presentation: "pageHidden"})
        await this.#withdrawEmbeddedContext()
        return {outcome: "executed"}
    }

    async #withdrawEmbeddedContext() {
        if (!this.#embeddedHost) return
        await this.#orchestrator.requestPresentation({targetWorkspace: this.#embeddedHost, claims: [{id: "DemosEmbeddedWorkspace", action: "withdraw"}]})
        this.#embeddedHost = null
    }

    async #ensureEmbeddedWorkspace(standalone = false) {
        if (!this.#embeddedWorkspace) {
            this.#embeddedWorkspace = await this.#orchestrator.instantiate({
                component: "embeddedWorkspace",
                id: "DemosEmbeddedWorkspace",
                contract: {
                    underlyingWorkspace: "EntryWorkspace",
                    slots: {main: {gridArea: "main", capacity: 1}},
                    style: ["screen", "laptop", "mobile"].map(breakpoint => ({
                        when: {breakpoint},
                        style: {display: "block", width: "100%", minWidth: "0", boxSizing: "border-box"}
                    }))
                }
            })
        }
        const host = standalone ? "EntryWorkspace" : "DemosLayoutWorkspace"
        if (this.#embeddedHost === host) return
        await this.#withdrawEmbeddedContext()
        await this.#orchestrator.requestPresentation({presentation: standalone ? "standaloneContext" : "embeddedContext"})
        this.#embeddedHost = host
    }

    async #showDemo(id) {
        if (!this.#isEmbeddedDemo(id)) return {outcome: "ignored", context: {reason: "noEmbeddedDemo", id}}
        if (this.#presentedDemoId && this.#presentedDemoId !== id) await this.#hideCurrentDemo()
        const showLoading = !this.#isDemoCreated(id)
        if (showLoading) await this.#setLoading(true)
        try {
            await this.#ensureEmbeddedWorkspace()
            if (id === "componentOrchestration" || id === "semanticDiscovery") {
                const demo = await this.#ensureOrchestratedDemo(id, "DemosEmbeddedWorkspace")
                await this.#setDemoPresentationContext(demo)
                const response = await this.#orchestrator.sendIntent({
                    recipient: demo,
                    intentType: "activate",
                    intent: {embedded: true},
                    async: true
                })
                this.#presentedDemoId = id
                return response
            }
            if (id === "settingsLocalization") {
                const demo = await this.#ensureOrchestratedDemo(id, "DemosEmbeddedWorkspace")
                await this.#setDemoPresentationContext(demo)
                const response = await this.#orchestrator.sendIntent({
                    recipient: demo,
                    intentType: "activate",
                    intent: {embedded: true},
                    async: true
                })
                this.#presentedDemoId = id
                return response
            }
            const component = await this.#ensureComponentDemo(id)
            if (!component) return {outcome: "ignored", context: {reason: "demoUnavailable", id}}
            const presentation = {
                settingsLocalization: "settings",
                responsiveLayouts: "layout",
                dataBinding: "derived",
                nestedCollections: "nested"
            }[id]
            const response = await this.#orchestrator.requestPresentation({presentation})
            this.#presentedDemoId = id
            return response
        } finally {
            if (showLoading) await this.#setLoading(false)
        }
    }

    async #setLoading(visible) {
        const response = await this.#orchestrator.intent2Owner({
            type: "demoLoading",
            intent: {visible},
            async: true
        })
        if (response.outcome !== "executed") throw new Error("DemosOrchestrator | loading indicator update was not executed")
    }

    async #setDemoPresentationContext(demo) {
        const response = await this.#orchestrator.sendIntent({
            recipient: demo,
            intentType: "setPresentationContext",
            intent: {context: "demos"},
            async: true
        })
        if (response.outcome !== "executed") throw new Error("DemosOrchestrator | demo presentation context was not set")
    }

    #isDemoCreated(id) {
        if (id === "componentOrchestration") return Boolean(this.#pizzaFactory)
        if (id === "semanticDiscovery") return Boolean(this.#agentDemo)
        if (id === "settingsLocalization") return Boolean(this.#settings)
        return this.#isComponentDemoCreated(id)
    }

    async #hideCurrentDemo() {
        if (!this.#presentedDemoId) return
        await this.#hideDemo(this.#presentedDemoId, true)
        this.#presentedDemoId = null
        await this.#withdrawEmbeddedContext()
    }

    async #hideDemo(id, embedded) {
        if (id === "componentOrchestration" || id === "semanticDiscovery" || id === "settingsLocalization") {
            const demo = id === "componentOrchestration" ? this.#pizzaFactory
                : id === "semanticDiscovery" ? this.#agentDemo
                : this.#settings
            if (demo) {
                const response = await this.#orchestrator.sendIntent({
                    recipient: demo,
                    intentType: "deactivate",
                    intent: {embedded},
                    async: true
                })
                if (response.outcome !== "executed") throw new Error("DemosOrchestrator | demo presentation withdrawal was not executed")
            }
            return
        }
        const presentation = {
            settingsLocalization: "settingsHidden",
            responsiveLayouts: "layoutHidden",
            dataBinding: "derivedHidden",
            nestedCollections: "nestedHidden"
        }[id]
        if (presentation && this.#isComponentDemoCreated(id)) {
            await this.#orchestrator.requestPresentation({presentation})
        }
    }

    async #ensureOrchestratedDemo(id, targetWorkspace) {
        if (id === "settingsLocalization") {
            if (!this.#settings) {
                this.#settings = await this.#orchestrator.instantiate({
                    component: "settingsDemo",
                    id: "DemosSettingsDemo",
                    targetWorkspace
                })
            }
            return this.#settings
        }
        if (id === "componentOrchestration") {
            if (!this.#pizzaFactory) {
                this.#pizzaFactory = await this.#orchestrator.instantiate({
                    component: "pizzaFactory",
                    id: "DemosPizzaFactoryOrchestrator",
                    targetWorkspace
                })
            }
            return this.#pizzaFactory
        }
        if (id === "semanticDiscovery") {
            if (!this.#agentDemo) {
                this.#agentDemo = await this.#orchestrator.instantiate({
                    component: "agentDemo",
                    id: "DemosAgentDemoOrchestrator",
                    targetWorkspace
                })
            }
            return this.#agentDemo
        }
        throw new Error("DemosOrchestrator | unknown orchestrated demo: " + id)
    }

    async #ensureComponentDemo(id) {
        if (id === "responsiveLayouts" && !this.#layout) {
            this.#layout = await this.#orchestrator.instantiate({
                component: "layoutDemo",
                id: "DemosLayoutComponent",
                contract: {value: {embedded: true}}
            })
        } else if (id === "dataBinding" && !this.#derived) {
            this.#derived = await this.#orchestrator.instantiate({
                component: "derivedDemo",
                id: "DemosDerivedComponent",
                contract: {
                    layerContracts: {
                        NestedComponent: {
                            value: {heightNested: 101, width: 102},
                            binding: {labelNested: async () => "Derived PoC / Nested label", value: async () => "Derived PoC / Nested value"},
                            callback: {callbackNested: async () => "Derived PoC / Nested callback", calculate: async () => "Derived PoC / Nested calculate"}
                        },
                        DerivedComponent: {
                            value: {heightDerived: 211, width: 212},
                            binding: {labelDerived: async () => "Derived PoC / Derived label", value: async () => "Derived PoC / Derived value"},
                            callback: {callbackDerived: async () => "Derived PoC / Derived callback", calculate: async () => "Derived PoC / Derived calculate"}
                        }
                    }
                }
            })
        } else if (id === "nestedCollections" && !this.#nested) {
            this.#nested = await this.#orchestrator.instantiate({
                component: "nestedCollectionDemo",
                id: "DemosNestedCollection",
                contract: {value: {embedded: true}}
            })
        }
        return this.#componentFor(id)
    }

    #componentFor(id) {
        return ({
            settingsLocalization: this.#settings,
            responsiveLayouts: this.#layout,
            dataBinding: this.#derived,
            nestedCollections: this.#nested
        })[id]
    }

    #isComponentDemoCreated(id) {
        return Boolean(this.#componentFor(id))
    }

    #isEmbeddedDemo(id) {
        return ["componentOrchestration", "dataBinding", "nestedCollections", "responsiveLayouts",
            "settingsLocalization", "semanticDiscovery"].includes(id)
    }
}
