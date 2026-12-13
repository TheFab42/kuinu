import { Orchestrator } from "kuinu/Orchestrator.js";

export class EntryOrchestrator extends Orchestrator {

    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Class protocol   
    // -------------------------------------------------------------------------------------------------------------------------------------

    static declaration = {
        ownership: {children: ["kuinu.webPage.LoadingOverlay","kuinu.demo.proofOfConcepts.authentication.AuthOrchestrator","kuinu.Workspace","kuinu.webPage.EntryInteractionComponent2","kuinu.webPage.frameworkDocumentation.BigPicturePage","kuinu.webPage.frameworkDocumentation.ProtocolPage","kuinu.webPage.frameworkDocumentation.ComponentsPageIC","kuinu.widgets.navigation.NavigationInteractionComponent","kuinu.webPage.landingPage.LandingPageOrchestrator","kuinu.demo.pizzaFactory.PizzaFactoryOrchestrator","kuinu.demo.agent.AgentDemoOrchestrator","kuinu.runtimeExplorer.ExplorerOrchestrator"]},
        layer: 'EntryOrchestrator',
        semantics: {
            "purpose": "Initialize the application workspace and coordinate website navigation.",
            "description": "Creates the entry workspace, navigation component and destination components or orchestrators, and routes navigation events.",
            "userGoal": "Navigate between the landing page, documentation, demonstrations and explorer.",
            "concepts": [
                "kuinu.webPage:website",
                "kuinu.webPage:navigation"
            ]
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
        }
    }

    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Instance protocol  
    // -------------------------------------------------------------------------------------------------------------------------------------


    #orchestrator = this.defineOrchestrator({
        layer: EntryOrchestrator.declaration.layer,
        intentMapping: () => ({inbound: {
            start: [{action: "start"}],
            activate: [{action: "activate"}],
            event: [{action: "navigate"}]
        }}),
        stateMachine: () => {return this.#stateMachine},
        dataModel: () => {},
    });      
  
      
    // -------------------------------------------------------------------------------------------------------------------------------------
    //         State Machine
    // -------------------------------------------------------------------------------------------------------------------------------------

    #stateMachine = {
        defaultState: "Instantiated",
        rules: { 
            Instantiated: {definition: {id: 0, priority: -1},
                actions: {
                    activate: {interState: "Activating", target: "Activated", action: async ()=>{

                        await this.#orchestrator.instantiateOrchestrator({
                            className: 'AuthOrchestrator',
                            domain: 'kuinu.demo.proofOfConcepts.authentication',
                            id: 'AuthOrchestrator',
                             subscriptions: {outbound: ['activate']}
                        })

                        await this.#orchestrator.sendIntent({
                            recipient: this.#orchestrator.orchestrators('AuthOrchestrator'),
                            intentType: 'activate',
                            intent: {}
                        })
                

                        await this.#orchestrator.instantiateWorkspace({id: "EntryWorkspace",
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
                        })  

                        await this.#orchestrator.instantiateInteractionComponent({id: "LoadingOverlay", className: "LoadingOverlay", contract: {}})

                        await this.#orchestrator.instantiateInteractionComponent({id: "EntryInteractionComponent2", className: "EntryInteractionComponent2", contract: {
                            value: {version: 'default'},
                            binding: {}
                        }})  

                        await this.#orchestrator.instantiateInteractionComponent({id: "BigPicturePage", className: "BigPicturePage", domain: "kuinu.webPage.frameworkDocumentation", contract: {}})
                        await this.#orchestrator.instantiateInteractionComponent({id: "ProtocolPage", className: "ProtocolPage", domain: "kuinu.webPage.frameworkDocumentation", contract: {}})
                        await this.#orchestrator.instantiateInteractionComponent({id: "ComponentsPageIC", className: "ComponentsPageIC", domain: "kuinu.webPage.frameworkDocumentation", contract: {}})

                        //await this.#orchestrator.instantiateInteractionComponent({id: "SettingsDemo", className: "SettingsDemo", contract: {}})

                        await this.#orchestrator.instantiateAPI({
                            id: 'TestAPI',
                            className: 'TestAPI',
                            domain: 'kuinu.demo.proofOfConcepts.authentication',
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

                        await this.#orchestrator.instantiateInteractionComponent({id: "NavigationInteractionComponent", className: "NavigationInteractionComponent", contract: {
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

                    }},                     
                },
            },   
            Activating: {definition: {id: 1, priority: -1}, actions: {}},
            Activated: {
                definition: {id: 0, priority: -1},
                actions: {
                    start: {interState: "Starting", target: "Started", action: async ()=>{

                        await this.#orchestrator.requestPresentation({claims: [
                            {id: "EntryWorkspace", slot: "main", policy: "Replace"},
                        ]}) 

                        await this.#orchestrator.requestPresentation({targetWorkspace: "EntryWorkspace", claims: [
                            {id: "NavigationInteractionComponent", slot: "header", policy: "Replace"},
                            //{id: "SettingsDemo", slot: "footer", policy: "Replace"},
                        ]})
                        await this.#showLanding()

                    }},
                },
            },   
            Starting: {definition: {id: 1, priority: -1}, actions: {}},
            Started: {
                definition: {id: 0, priority: -1},
                actions: {
                    navigate: {interState: "Started", target: "Started", action: async args => await this.#navigate(args)},
                },
            },         
      
        }     
    }
 
    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Internal Functions
    // -------------------------------------------------------------------------------------------------------------------------------------

    #agentDemoOrchestrator
    #pizzaFactoryOrchestrator
    #landingPageOrchestrator
    #explorerOrchestrator

    async #showLanding() {
        if (!this.#landingPageOrchestrator) {
            this.#landingPageOrchestrator = await this.#orchestrator.instantiateOrchestrator({
                id: "LandingPageOrchestrator", 
                className: "LandingPageOrchestrator", 
                domain: "kuinu.webPage.landingPage", 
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
                this.#pizzaFactoryOrchestrator = await this.#orchestrator.instantiateOrchestrator({
                    id: "PizzaFactoryOrchestrator", 
                    className: "PizzaFactoryOrchestrator", 
                    domain: "kuinu.demo.pizzaFactory", 
                    targetWorkspace: "EntryWorkspace", 
                    subscriptions: {outbound: ["activate"]}
                })
            }
            return await this.#orchestrator.sendIntent({recipient: this.#pizzaFactoryOrchestrator, intentType: "activate", intent: {}, async: true})
        }
        if (id === "runtimeExplorer") {
            if (!this.#explorerOrchestrator) {
                this.#explorerOrchestrator = await this.#orchestrator.instantiateOrchestrator({
                    id: "ExplorerOrchestrator", className: "ExplorerOrchestrator", domain: "kuinu.runtimeExplorer",
                    targetWorkspace: "EntryWorkspace", subscriptions: {outbound: ["activate"]}
                })
            }
            return await this.#orchestrator.sendIntent({recipient: this.#explorerOrchestrator, intentType: "activate", intent: {}, async: true})
        }
        if (id === "agent") {
            if (!this.#agentDemoOrchestrator) {
                this.#agentDemoOrchestrator = await this.#orchestrator.instantiateOrchestrator({
                    id: "AgentDemoOrchestrator", 
                    className: "AgentDemoOrchestrator", 
                    domain: "kuinu.demo.agent",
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



