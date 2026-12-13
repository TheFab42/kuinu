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
            ownership: {children: ["kuinu.webPage.LoadingOverlay","kuinu.demo.proofOfConcepts.authentication.AuthOrchestrator","kuinu.Workspace","kuinu.webPage.EntryInteractionComponent2","kuinu.webPage.frameworkDocumentation.BigPicturePage","kuinu.webPage.frameworkDocumentation.ProtocolPage","kuinu.webPage.frameworkDocumentation.ComponentsPageIC","kuinu.widgets.navigation.NavigationInteractionComponent","kuinu.webPage.landingPage.LandingPageOrchestrator","kuinu.demo.pizzaFactory.PizzaFactoryOrchestrator","kuinu.demo.agent.AgentDemoOrchestrator","kuinu.runtimeExplorer.ExplorerOrchestrator"]},
            composition: {
                entryWorkspace: {entity: "Workspace", cardinality: "1"},
                testAPI: {entity: "TestAPI", cardinality: "1"},
                AuthOrchestrator: {entity: "AuthOrchestrator", cardinality: "1"},
                LoadingOverlay: {entity: "LoadingOverlay", cardinality: "1"},
                EntryInteractionComponent2: {entity: "EntryInteractionComponent2", cardinality: "1"},
                BigPicturePage: {entity: "BigPicturePage", cardinality: "1"},
                ProtocolPage: {entity: "ProtocolPage", cardinality: "1"},
                ComponentsPageIC: {entity: "ComponentsPageIC", cardinality: "1"},
                NavigationInteractionComponent: {entity: "NavigationInteractionComponent", cardinality: "1"},
                LandingPageOrchestrator: {entity: "LandingPageOrchestrator", cardinality: "1"},
                PizzaFactoryOrchestrator: {entity: "PizzaFactoryOrchestrator", cardinality: "1"},
                ExplorerOrchestrator: {entity: "ExplorerOrchestrator", cardinality: "1"},
                AgentDemoOrchestrator: {entity: "AgentDemoOrchestrator", cardinality: "1"}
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
                },
                outbound: {
                    activate: {},
                }
            },

            intentMapping: ({
                inbound: {
                    start: [{action: "start"}],
                    activate: [{action: "activate"}],
                    event: [{action: "navigate"}]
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
                        settings: {fontSize: 24},
                        slots: {
                        header: { max: 1, gridArea: "header", policies: ["Invisible", "Replace", "Coexist"]},
                        main: { max: 1, gridArea: "main", policies: ["Invisible", "Replace", "Coexist"]},
                        sidebarLeft: { max: 1, gridArea: "sidebarLeft", policies: ["Invisible", "Replace", "Coexist"]},
                        sidebarRight: { max: 1, gridArea: "sidebarRight", policies: ["Invisible", "Replace", "Coexist"]},
                        footer: { max: 1, gridArea: "footer", policies: ["Invisible", "Replace", "Coexist"]},
                        modal: { max: 1, gridArea: "modal", policies: ["Invisible", "Replace", "Coexist"]},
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
                        style: {display: "grid", width: "100%", gridTemplateAreas: '"header" "main" "footer"', gridTemplateColumns: "minmax(0, 1fr)", minWidth: "0", minHeight: "100dvh", gridTemplateRows: "auto minmax(0, 1fr) auto", backgroundColor: "transparent"}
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
                            {id: 'agent', type: "item", label: "Agent/Component PoC"},
                            {id: 'pizzaFactory', type: "item", label: "Agent/StateMachines PoC"},
                            {id: 'classic', type: "item", label: "Derived Components PoC"},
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

                await this.#orchestrator.requestPresentation({claims: [
                    {id: "EntryWorkspace", slot: "main", policy: "Replace"},
                ]})

                await this.#orchestrator.requestPresentation({targetWorkspace: "EntryWorkspace", claims: [
                    {id: "NavigationInteractionComponent", slot: "header", policy: "Replace"},
                    //{id: "SettingsDemo", slot: "footer", policy: "Replace"},
                ]})
                await this.#showLanding()

            },

            Started_navigate: async args => await this.#navigate(args)
        }
    });


    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Internal Functions
    // -------------------------------------------------------------------------------------------------------------------------------------

    #agentDemoOrchestrator
    #pizzaFactoryOrchestrator
    #landingPageOrchestrator
    #explorerOrchestrator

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
            await this.#orchestrator.requestPresentation({targetWorkspace: "EntryWorkspace", claims: [
                {id: "LoadingOverlay", slot: "modal", policy: "Replace"}
            ]})
            presented = true
            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
            return await this.#navigateDestination(args)
        } finally {
            if (presented) await this.#orchestrator.requestPresentation({targetWorkspace: "EntryWorkspace", claims: [
                {id: "LoadingOverlay", action: "withdraw"}
            ]})
        }
    }

    async #navigateDestination({id, element}) {
        if (id === "bigPicture") {
            return await this.#orchestrator.requestPresentation({targetWorkspace: "EntryWorkspace", claims: [
                {id: "BigPicturePage", slot: "main", policy: "Replace"}
            ]})
        }
        if (id === "protocol") {
            return await this.#orchestrator.requestPresentation({targetWorkspace: "EntryWorkspace", claims: [
                {id: "ProtocolPage", slot: "main", policy: "Replace"}
            ]})
        }
        if (id === "components") {
            return await this.#orchestrator.requestPresentation({targetWorkspace: "EntryWorkspace", claims: [
                {id: "ComponentsPageIC", slot: "main", policy: "Replace"}
            ]})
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
            return await this.#orchestrator.requestPresentation({targetWorkspace: "EntryWorkspace", claims: [
                {id: "EntryInteractionComponent2", slot: "main", policy: "Replace"}
            ]})
        }
    }
}
