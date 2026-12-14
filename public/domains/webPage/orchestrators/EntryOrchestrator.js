import { Orchestrator } from "kuinu/Orchestrator.js";

export class EntryOrchestrator extends Orchestrator {
    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Class protocol   
    // -------------------------------------------------------------------------------------------------------------------------------------

    static declaration = {
        identity: {
            id: "EntryOrchestrator",
            name: "Entry Orchestrator",
            type: "Orchestrator"
        },

        semantics: {
            "purpose": "Initialize the application workspace and coordinate website navigation.",
            "description": "Creates the entry workspace, navigation component and destination components or orchestrators, and routes navigation events.",
            "userGoal": "Navigate between the landing page, documentation, demonstrations and explorer."
        },
        relations: {represents: ["kuinu.webPage:website","kuinu.webPage:navigation"]},

        layer: {
            composition: {
                entryWorkspace: {entity: "Workspace", cardinality: "1"},
                testAPI: {entity: "TestAPI", cardinality: "1"},
                AuthOrchestrator: {entity: "AuthOrchestrator", cardinality: "1"},
                LoadingOverlay: {entity: "LoadingOverlay", cardinality: "1"},
                EntryInteractionComponent2: {entity: "EntryInteractionComponent2", cardinality: "1"},
                BigPicturePage: {entity: "BigPicturePage", cardinality: "1"},
                ProtocolPage: {entity: "ProtocolPage", cardinality: "1"},
                ComponentsPageIC: {entity: "ComponentsPageIC", cardinality: "1"},
                AIAndKuinuOrchestrator: {entity: "AIAndKuinuOrchestrator", cardinality: "1"},
                DemosOrchestrator: {entity: "DemosOrchestrator", cardinality: "1"},
                DemosPageIC: {entity: "DemosPageIC", cardinality: "1"},
                LayoutComponent: {entity: "LayoutComponent", cardinality: "1"},
                DerivedComponent: {entity: "DerivedComponent", cardinality: "1"},
                NestedCollection: {entity: "NestedCollection", cardinality: "1"},
                NavigationInteractionComponent: {entity: "NavigationInteractionComponent", cardinality: "1"},
                LandingPageOrchestrator: {entity: "LandingPageOrchestrator", cardinality: "1"},
                PizzaFactoryOrchestrator: {entity: "PizzaFactoryOrchestrator", cardinality: "1"},
                ExplorerOrchestrator: {entity: "ExplorerOrchestrator", cardinality: "1"},
                AgentDemoOrchestrator: {entity: "AgentDemoOrchestrator", cardinality: "1"},
                SettingsDemo: {entity: "SettingsDemo", cardinality: "1"},
                LanguageContent: {entity: "LanguageContent", cardinality: "1"}
            },
            presentation: {
                entryWorkspace: {component: "EntryWorkspace", workspace: "kuinuRootShell", target: "main", intent: "present", policy: "replace"},
                navigation: {component: "NavigationInteractionComponent", workspace: "EntryWorkspace", target: "header", intent: "present", policy: "replace"},
                loading: {component: "LoadingOverlay", workspace: "EntryWorkspace", target: "modal", intent: "present", policy: "replace"},
                loadingWithdrawal: {component: "LoadingOverlay", workspace: "EntryWorkspace", target: "modal", intent: "withdraw"},
                landing: {component: "LandingPage", workspace: "EntryWorkspace", target: "main", intent: "present", policy: "replace"},
                bigPicture: {component: "BigPicturePage", workspace: "EntryWorkspace", target: "main", intent: "present", policy: "replace"},
                protocol: {component: "ProtocolPage", workspace: "EntryWorkspace", target: "main", intent: "present", policy: "replace"},
                components: {component: "ComponentsPageIC", workspace: "EntryWorkspace", target: "main", intent: "present", policy: "replace"},
                aiAndKuinu: {component: "AIAndKuinuOrchestrator", workspace: "EntryWorkspace", target: "main", intent: "present", policy: "replace"},
                demos: {component: "DemosOrchestrator", workspace: "EntryWorkspace", target: "main", intent: "present", policy: "replace"},
                demosPage: {component: "DemosPageIC", workspace: "EntryWorkspace", target: "main", intent: "present", policy: "replace"},
                demosLayout: {component: "LayoutComponent", workspace: "EntryWorkspace", target: "main", intent: "present", policy: "replace"},
                demosDerived: {component: "DerivedComponent", workspace: "EntryWorkspace", target: "main", intent: "present", policy: "replace"},
                demosNested: {component: "NestedCollection", workspace: "EntryWorkspace", target: "main", intent: "present", policy: "replace"},
                classic: {component: "EntryInteractionComponent2", workspace: "EntryWorkspace", target: "main", intent: "present", policy: "replace"},
                settingsDemo: {component: "SettingsDemo", workspace: "EntryWorkspace", target: "main", intent: "present", policy: "replace"}
            },

            dataContract: {
                input: {
                    value: {},
                    binding: {},
                    callback: {}
                }
            },

            intentContract: {
                inbound: {
                    start: {},
                    activate: {},
                    event: {},
                    documentationNavigate: {parameters: {id: {dataType: "string"}}},
                    itemClick: {parameters: {id: {dataType: "string"}}},
                    openDemo: {parameters: {id: {dataType: "string"}}},
                    languageSelected: {parameters: {language: {dataType: "string"}}},
                },
                outbound: {
                    activate: {},
                    languageChanged: {parameters: {language: {dataType: "string"}}},
                    selectPage: {parameters: {id: {dataType: "string"}}},
                }
            },

            intentMapping: ({
                inbound: {
                    start: [{action: "start"}],
                    activate: [{action: "activate"}],
                    event: [{action: "navigate"}],
                    documentationNavigate: [{action: "navigate"}],
                    itemClick: [{action: "itemClick"}],
                    openDemo: [{action: "openDemo"}],
                    languageSelected: [{action: "languageSelected"}]
                }
            }),

            stateMachine: ({
                defaultState: "Instantiated",
                rules: {
                    Instantiated: {definition: {id: 0, priority: -1},
                        actions: {
                            activate: {interState: "Activating", target: "Activated", action: "Instantiated_activate"},
                        },
                    },
                    Activating: {definition: {id: 1, priority: -1}, actions: {}},
                    Activated: {
                        definition: {id: 0, priority: -1},
                        actions: {
                            start: {interState: "Starting", target: "Started", action: "Activated_start"},
                        },
                    },
                    Starting: {definition: {id: 1, priority: -1}, actions: {}},
                    Started: {
                        definition: {id: 0, priority: -1},
                        actions: {
                            navigate: {interState: "Started", target: "Started", action: "Started_navigate"},
                                itemClick: {interState: "Started", target: "Started", action: "Started_itemClick"},
                                openDemo: {interState: "Started", target: "Started", action: "Started_openDemo"},
                                languageSelected: {interState: "Started", target: "Started", action: "Started_languageSelected"},
                        },
                    },

                }
            })
        }
    }

    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Instance protocol  
    // -------------------------------------------------------------------------------------------------------------------------------------


    #orchestrator = this.defineOrchestrator({
        layer: EntryOrchestrator.declaration.identity.id,

        actions: {
            Instantiated_activate: async ()=>{

                await this.#orchestrator.instantiate({component: "AuthOrchestrator", 
                    id: 'AuthOrchestrator',
                     subscriptions: {outbound: ['activate']}
                })

                await this.#orchestrator.sendIntent({
                    recipient: this.#orchestrator.orchestrators('AuthOrchestrator'),
                    intentType: 'activate',
                    intent: {}
                })


                await this.#orchestrator.instantiate({
                    component: "entryWorkspace",
                    id: "EntryWorkspace",
                    contract: {
                        settings: {color: "#C7F000", fontSize: 24, language: "en", density: "comfortable"},
                        settingsContract: {
                            color: {dataType: "string", defaultValue: "#C7F000"},
                            fontSize: {dataType: "number", defaultValue: 24},
                            language: {dataType: "string", defaultValue: "en"},
                            density: {dataType: "string", defaultValue: "comfortable"}
                        },
                        slots: {
                        header: { max: 1, gridArea: "header", policies: ["Replace", "Coexist"]},
                        main: { max: 1, gridArea: "main", policies: ["Replace", "Coexist"]},
                        sidebarLeft: { max: 1, gridArea: "sidebarLeft", policies: ["Replace", "Coexist"]},
                        sidebarRight: { max: 1, gridArea: "sidebarRight", policies: ["Replace", "Coexist"]},
                        footer: { max: 1, gridArea: "footer", policies: ["Replace", "Coexist"]},
                        modal: { max: 1, gridArea: "modal", policies: ["Replace", "Coexist"]},
                        },
                        style: [
                        {
                        when: {breakpoint: "screen"},
                        style: {display: "grid", width: "100%", gridTemplateAreas: '"header header header" "sidebarLeft main sidebarRight" "footer footer footer"', gridTemplateColumns: "max-content minmax(0, 1fr) max-content", minWidth: "0", minHeight: "100dvh", gridTemplateRows: "auto minmax(0, 1fr) auto", backgroundColor: "transparent"}
                        },
                        {
                        when: {breakpoint: "laptop"},
                        style: {display: "grid", width: "100%", gridTemplateAreas: '"header header header" "sidebarLeft main sidebarRight" "footer footer footer"', gridTemplateColumns: "max-content minmax(0, 1fr) max-content", minWidth: "0", minHeight: "100dvh", gridTemplateRows: "auto minmax(0, 1fr) auto", backgroundColor: "transparent"}
                        },
                        {
                        when: {breakpoint: "mobile"},
                        style: {display: "grid", width: "100%", gridTemplateAreas: '"header" "sidebarLeft" "sidebarRight" "main" "footer"', gridTemplateColumns: "minmax(0, 1fr)", minWidth: "0", minHeight: "100dvh", gridTemplateRows: "auto auto auto minmax(0, 1fr) auto", backgroundColor: "transparent"}
                        },
                        ]
                    }
                })

                await this.#orchestrator.instantiate({component: "LoadingOverlay", id: "LoadingOverlay", contract: {}})

                await this.#orchestrator.instantiate({component: "EntryInteractionComponent2", id: "EntryInteractionComponent2", contract: {
                    value: {version: 'default'},
                    binding: {}
                }})

                await this.#orchestrator.instantiate({component: "BigPicturePage", id: "BigPicturePage", contract: {}})
                await this.#orchestrator.instantiate({component: "ProtocolPage", id: "ProtocolPage", contract: {}})
                await this.#orchestrator.instantiate({component: "ComponentsPageIC", id: "ComponentsPageIC", contract: {}})
                await this.#orchestrator.instantiate({component: "SettingsDemo", id: "SettingsDemo", contract: {}})
                await this.#orchestrator.subscribe({
                    target: this.#orchestrator.InteractionComponents("SettingsDemo"),
                    direction: "inbound",
                    intents: ["languageSelected"]
                })

                //await this.#orchestrator.instantiateInteractionComponent({id: "SettingsDemo", className: "SettingsDemo", contract: {}})

                await this.#orchestrator.instantiate({
                    component: "testAPI",
                    id: 'TestAPI',
                    contract: {
                        orchestrator: this.#orchestrator.orchestrators('AuthOrchestrator'),
                        triggerIntent: null
                    },
                    subscriptions: [{
                        recipient: this.#orchestrator.orchestrators('AuthOrchestrator'),
                        intents: ['accessDenied']
                    }]
                })

                // The demo remains usable if PHP is unavailable (e.g. static hosting).
                try {
                    const response = await this.#orchestrator.callApi({
                        api: "TestAPI",
                        service: "getPizza",
                        inputArgs: {}
                    })
                    console.log("[Demo API] getPizza:", response)
                    const denied = await this.#orchestrator.callApi({
                        api: "TestAPI",
                        service: "getPizzaDenied",
                        inputArgs: {}
                    })
                    console.log("[Demo API] getPizzaDenied:", denied)
                } catch (error) {
                    console.warn("[Demo API] Request failed:", error)
                }

                await this.#orchestrator.instantiate({component: "NavigationInteractionComponent", id: "NavigationInteractionComponent", contract: {
                    value: {
                        height: 65,
                        hasBar: true,
                        barWidth: 2,
                        barColor: "#C7F000",
                        hasHomeButton: true
                    },
                    binding: {
                        homePicURL: ()=>{
                            return new URL("../../../kuinuCore/resources/kuinuCompactR32.png", import.meta.url).href
                        },
                        items: ()=>{ return [
                            {id: 'bigPicture', type: "item", label: "Big Picture"},
                            {id: 'protocol', type: "item", label: "Kuinu Protocol"},
                            {id: 'components', type: "item", label: "Components"},
                            {id: 'aiAndKuinu', type: "item", label: "AI & Kuinu"},
                            {id: 'demos', type: "item", label: "Demos & PoCs"},
                            {id: 'runtimeExplorer', type: "item", label: "Runtime Explorer"}
                        ]},
                        active: ()=>{return "#C7F000"},
                        inactive: ()=>{return "transparent"},
                        activeHover: ()=>{return "#C7F000"},
                        inactiveHover: ()=>{return "transparent"},
                    }
                }})
                await this.#orchestrator.subscribe({
                    target: this.#orchestrator.InteractionComponents("NavigationInteractionComponent"),
                    direction: "inbound",
                    intents: ["event"]
                })

            },

            Activated_start: async ()=>{

                await this.#orchestrator.requestPresentation({presentation: "entryWorkspace"})
                await this.#orchestrator.requestPresentation({presentation: "navigation"})
                await this.#showLanding()

            },

            Started_navigate: async args => await this.#navigate(args),
            Started_itemClick: async ({id}) => {
                if (!this.#demosPage) return {outcome:"ignored", context:{reason:"demosPageUnavailable"}}
                return await this.#orchestrator.sendIntent({
                    recipient: this.#demosPage,
                    intentType: "selectPage",
                    intent: {id},
                    async: true
                })
            },
            Started_openDemo: async ({id}) => await this.#openDemo(id),
            Started_languageSelected: async ({language}) => {
                await this.#orchestrator.updateWorkspaceSettings({
                    targetWorkspace: "EntryWorkspace",
                    settings: {language}
                })
                const recipient = this.#orchestrator.InteractionComponents("LanguageContent")
                    ?? this.#orchestrator.InteractionComponents("languageContent")
                if (recipient) {
                    const response = await this.#orchestrator.sendIntent({
                        recipient,
                        intentType: "languageChanged",
                        intent: {language},
                        async: true
                    })
                    if (response.outcome !== "executed") throw new Error("EntryOrchestrator | language content refresh was not executed")
                    return response
                }
                return {outcome: "executed", context: {language}}
            }
        }
    });


    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Internal Functions
    // -------------------------------------------------------------------------------------------------------------------------------------

    #settingsDemoVisible = false
    #agentDemoOrchestrator
    #pizzaFactoryOrchestrator
    #landingPageOrchestrator
    #explorerOrchestrator
    #aiAndKuinuOrchestrator
    #demosOrchestrator
    #demosPage
    #demosLayout
    #demosDerived
    #demosNested

    async #showLanding() {
        if (!this.#landingPageOrchestrator) {
            this.#landingPageOrchestrator = await this.#orchestrator.instantiate({component: "LandingPageOrchestrator", 
                id: "LandingPageOrchestrator", 
                targetWorkspace: "EntryWorkspace", 
                subscriptions: {outbound: ["activate"]}
            })
        }
        return await this.#orchestrator.sendIntent({recipient: this.#landingPageOrchestrator, intentType: "activate", intent: {}, async: true})
    }

    async #navigate(args) {
        let presented = false
        try {
            await this.#orchestrator.requestPresentation({presentation: "loading"})
            presented = true
            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
            return await this.#navigateDestination(args)
        } finally {
            if (presented) await this.#orchestrator.requestPresentation({presentation: "loadingWithdrawal"})
        }
    }

    async #openDemo(id) {
        if (["dataBinding", "nestedCollections", "responsiveLayouts", "settingsLocalization"].includes(id)) {
            await this.#orchestrator.requestPresentation({presentation: "loading"})
            try {
                await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
                return await this.#openLiveDemo(id)
            } finally {
                await this.#orchestrator.requestPresentation({presentation: "loadingWithdrawal"})
            }
        }
        return await this.#openLiveDemo(id)
    }

    async #openLiveDemo(id) {
        if (id === "componentOrchestration") return await this.#navigateDestination({id: "pizzaFactory"})
        if (id === "semanticDiscovery") return await this.#navigateDestination({id: "agent"})
        if (id === "runtimeTransparency" || id === "runtimeExplorer") return await this.#navigate({id: "runtimeExplorer"})
        if (id === "settingsLocalization") {
            await this.#orchestrator.requestPresentation({presentation: "settingsDemo"})
            this.#settingsDemoVisible = true
            return
        }
        if (id === "dataBinding") {
            if (!this.#demosDerived) {
                this.#demosDerived = await this.#orchestrator.instantiate({
                    component: "DerivedComponent",
                    id: "DerivedComponent",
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
            }
            return await this.#orchestrator.requestPresentation({presentation: "demosDerived"})
        }
        if (id === "nestedCollections") {
            if (!this.#demosNested) {
                this.#demosNested = await this.#orchestrator.instantiate({
                    component: "NestedCollection",
                    id: "NestedCollection",
                    contract: {}
                })
            }
            return await this.#orchestrator.requestPresentation({presentation: "demosNested"})
        }
        if (id === "responsiveLayouts") {
            if (!this.#demosLayout) {
                this.#demosLayout = await this.#orchestrator.instantiate({
                    component: "LayoutComponent",
                    id: "LayoutComponent",
                    contract: {}
                })
            }
            return await this.#orchestrator.requestPresentation({
                presentation: "demosLayout"
            })
        }
        return await this.#orchestrator.requestPresentation({presentation: "demosPage"})
    }

    async #navigateDestination({id, element}) {
        if (id === "settingsDemo") {
            await this.#orchestrator.requestPresentation({presentation: "settingsDemo"})
            this.#settingsDemoVisible = true
            return
        }
        if (this.#settingsDemoVisible) {
            this.#settingsDemoVisible = false
        }
        if (id === "agentPrompt") id = "agent"
        if (id === "aiAndKuinu") {
            if (!this.#aiAndKuinuOrchestrator) {
                this.#aiAndKuinuOrchestrator = await this.#orchestrator.instantiate({
                    component: "AIAndKuinuOrchestrator",
                    id: "AIAndKuinuOrchestrator",
                    targetWorkspace: "EntryWorkspace",
                    subscriptions: {outbound: ["activate"]}
                })
            }
            return await this.#orchestrator.sendIntent({
                recipient: this.#aiAndKuinuOrchestrator,
                intentType: "activate",
                intent: {},
                async: true
            })
        }
        if (id === "bigPicture") {
            return await this.#orchestrator.requestPresentation({presentation: "bigPicture"})
        }
        if (id === "protocol") {
            return await this.#orchestrator.requestPresentation({presentation: "protocol"})
        }
        if (id === "components") {
            return await this.#orchestrator.requestPresentation({presentation: "components"})
        }
        if (id === "demos") {
            if (!this.#demosPage) {
                this.#demosPage = await this.#orchestrator.instantiate({
                    component: "DemosPageIC",
                    id: "DemosPageIC",
                    contract: {},
                    subscriptions: {outbound: ["selectPage"]}
                })
            }
            return await this.#orchestrator.requestPresentation({presentation: "demosPage"})
        }
        if (id === "pizzaFactory") {
            if (!this.#pizzaFactoryOrchestrator) {
                this.#pizzaFactoryOrchestrator = await this.#orchestrator.instantiate({component: "PizzaFactoryOrchestrator", 
                    id: "PizzaFactoryOrchestrator", 
                    targetWorkspace: "EntryWorkspace", 
                    subscriptions: {outbound: ["activate"]}
                })
            }
            return await this.#orchestrator.sendIntent({recipient: this.#pizzaFactoryOrchestrator, intentType: "activate", intent: {}, async: true})
        }
        if (id === "runtimeExplorer") {
            if (!this.#explorerOrchestrator) {
                this.#explorerOrchestrator = await this.#orchestrator.instantiate({component: "ExplorerOrchestrator", 
                    id: "ExplorerOrchestrator", targetWorkspace: "EntryWorkspace", subscriptions: {outbound: ["activate"]}
                })
            }
            return await this.#orchestrator.sendIntent({recipient: this.#explorerOrchestrator, intentType: "activate", intent: {}, async: true})
        }
        if (id === "agent") {
            if (!this.#agentDemoOrchestrator) {
                this.#agentDemoOrchestrator = await this.#orchestrator.instantiate({component: "AgentDemoOrchestrator", 
                    id: "AgentDemoOrchestrator", 
                    targetWorkspace: "EntryWorkspace",
                    subscriptions: {outbound: ["activate"]}
                })
            }
            return await this.#orchestrator.sendIntent({recipient: this.#agentDemoOrchestrator, intentType: "activate", intent: {}, async: true})
        }
        if (element === "homeButton" || id === "home") return await this.#showLanding()
        if (id === "classic") {
            return await this.#orchestrator.requestPresentation({presentation: "classic"})
        }
    }
}
