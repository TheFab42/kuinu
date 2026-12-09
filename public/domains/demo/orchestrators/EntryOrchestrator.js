import { Orchestrator } from "kuinu/Orchestrator.js";

export class EntryOrchestrator extends Orchestrator {

    static declaration = {
        layer: 'EntryOrchestrator',
        semantics: {
            purpose: "this orchestrator creates the app-specific workspacecontainer and a navigation bar. It subsequently manages the navigation.",
            userGoal: "...XYZ",
            guidance: "..."
        },
        dataContract: {
            input: {
                value: {
                    version: {dataType: 'string', defaultValue: 'default'}
                },
                binding: {},
                callback: {}        
            }
        },
        intentContract: {
            inbound: {
                start: {},
                activate: {},
                event: {},
                explore: {},
            },
            outbound: {
                activate: {},
            }
        }
    }


    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Initial Registration & Semantics
    // -------------------------------------------------------------------------------------------------------------------------------------


    #orchestrator = this.defineOrchestrator({
        layer: EntryOrchestrator.declaration.layer,
        intentMapping: () => ({inbound: {
            start: [{action: "start"}],
            activate: [{action: "activate"}],
            event: [{action: "navigate"}],
            explore: [{action: "navigate"}]
        }}),
        stateMachine: () => {return this.#stateMachine},
        dataModel: () => {return this.#dataModel},
    });      
  


    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Data Contract & Internal Data Model
    // -------------------------------------------------------------------------------------------------------------------------------------
        

    #dataModel = {}

    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Intent Contract
    // -------------------------------------------------------------------------------------------------------------------------------------
    
      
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
                            domain: 'kuinu.demo',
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
                                header: { max: 1, gridArea: "header", policies: ["Invisible", "Replace", "Coexist", "Priority"]},
                                main: { max: 1, gridArea: "main", policies: ["Invisible", "Replace", "Coexist", "Priority"]},
                                sidebarLeft: { max: 1, gridArea: "sidebarLeft", policies: ["Invisible", "Replace", "Coexist"]},
                                sidebarRight: { max: 1, gridArea: "sidebarRight", policies: ["Invisible", "Replace", "Coexist"]},
                                footer: { max: 1, gridArea: "footer", policies: ["Invisible", "Replace", "Coexist"]},
                                modal: { max: 1, gridArea: "modal", policies: ["Invisible", "Replace", "Coexist"]},                
                            },
                            style: [
                                {
                                when: {breakpoint: "screen"},  
                                style: {display: "grid", width: "100%", gridTemplateAreas: '"header header header" "sidebarLeft main sidebarRight" "footer footer footer"', gridTemplateColumns: "max-content auto max-content", backgroundColor: "transparent"}
                                },       
                                {
                                when: {breakpoint: "laptop"},  
                                style: {display: "grid", width: "100%", gridTemplateAreas: '"header header header" "sidebarLeft main sidebarRight" "footer footer footer"', gridTemplateColumns: "max-content auto max-content", backgroundColor: "transparent"}
                                },      
                                {
                                when: {breakpoint: "mobile"},  
                                style: {display: "grid", width: "100%", gridTemplateAreas: '"header" "main" "footer"', gridTemplateColumns: "100%", backgroundColor: "transparent"}
                                },                      
                            ]
                        })  

                        await this.#orchestrator.instantiateInteractionComponent({id: "EntryInteractionComponent2", className: "EntryInteractionComponent2", contract: {
                            value: {version: 'default'},
                            binding: {}
                        }})  

                        await this.#orchestrator.instantiateInteractionComponent({id: "SettingsDemo", className: "SettingsDemo", contract: {}})

                        await this.#orchestrator.instantiateAPI({
                            id: 'TestAPI',
                            className: 'TestAPI',
                            domain: 'kuinu.demo',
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
                                    {id: 'agent', type: "item", label: "Agent & Intent PoC"},
                                    {id: 'pizzaFactory', type: "item", label: "Feed the kuinu"},
                                    {id: 'classic', type: "item", label: "Classic Demo"}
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
                            {id: "SettingsDemo", slot: "footer", policy: "Replace"},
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

    #landingPageOrchestrator
    async #showLanding() {
        if (!this.#landingPageOrchestrator) {
            this.#landingPageOrchestrator = await this.#orchestrator.instantiateOrchestrator({id: "LandingPageOrchestrator", className: "LandingPageOrchestrator", domain: "kuinu.demo", targetWorkspace: "EntryWorkspace", subscriptions: {outbound: ["activate"]}})
        }
        return await this.#orchestrator.sendIntent({recipient: this.#landingPageOrchestrator, intentType: "activate", intent: {}})
    }

    #agentDemoOrchestrator

    #pizzaFactoryOrchestrator

    async #navigate({id, element}) {
        if (id === "pizzaFactory") {
            if (!this.#pizzaFactoryOrchestrator) {
                this.#pizzaFactoryOrchestrator = await this.#orchestrator.instantiateOrchestrator({id: "PizzaFactoryOrchestrator", className: "PizzaFactoryOrchestrator", domain: "kuinu.demo", targetWorkspace: "EntryWorkspace", subscriptions: {outbound: ["activate"]}})
            }
            return await this.#orchestrator.sendIntent({recipient: this.#pizzaFactoryOrchestrator, intentType: "activate", intent: {}})
        }
        if (id === "agent") {
            if (!this.#agentDemoOrchestrator) {
                this.#agentDemoOrchestrator = await this.#orchestrator.instantiateOrchestrator({
                    id: "AgentDemoOrchestrator", className: "AgentDemoOrchestrator", domain: "kuinu.demo",
                    targetWorkspace: "EntryWorkspace",
                    subscriptions: {outbound: ["activate"]}
                })
            }
            return await this.#orchestrator.sendIntent({recipient: this.#agentDemoOrchestrator, intentType: "activate", intent: {}})
        }
        if (element === "homeButton" || id === "home") return await this.#showLanding()
        if (id === "classic") {
            return await this.#orchestrator.requestPresentation({targetWorkspace: "EntryWorkspace", claims: [
                {id: "EntryInteractionComponent2", slot: "main", policy: "Replace"}
            ]})
        }
    }

    async #initialize() {  



              

    /*     
    
     */

       // await this.#orchestrator.instantiateAPI({id: "AuthenticationAPI", className: "AuthenticationAPI"});

        
    }

    async #start(){


/*                    

        await this.#orchestrator.requestPresentation({targetWorkspace: "EntryWorkspace", claims: [
            {id: "EntryInteractionComponent", slot: "main", policy: "Replace"},
            {id: "NavigationInteractionComponent", slot: "header", policy: "Replace"},
        ]})   */   

    }


    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Run Orchestrator
    // -------------------------------------------------------------------------------------------------------------------------------------


    #startOrchestrator(targetLabel) {
        this.InteractionComponents["EntryInteractionComponent"].hide()
        if (targetLabel == "Start") {
            if (this.orchestrators["AppOverviewWF"].state == "Started") {this.orchestrators["AppOverviewWF"].refresh({})}
            else {this.orchestrators["AppOverviewWF"].start({})}
        }
        
    }    

    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Intent Handling
    // -------------------------------------------------------------------------------------------------------------------------------------

    async handleIntent({sender, intent, token}) {
        if (intent.InteractionComponent === "NavigationInteractionComponent") {this.#startOrchestrator(intent.context.label)}
        else if (intent.type === 'lifecycle') {
            //if (intent.transition === 'start') {this.#start(intent)}
        }
        else if (intent.type === 'authentication') {}     
        else {console.warn(`[${this.id}] Unknown intent:`, intent)}
    }


    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Helper Functions
    // -------------------------------------------------------------------------------------------------------------------------------------

    #bgPicvalue(){
        return [
            {breakpoint: "screen", backgroundImage: "url(./resources/kg1.jpeg)", backgroundColor: "rgba(255, 238, 247, 0.85)", backgroundBlendMode: "overlay", backgroundSize: "auto auto"},
            {breakpoint: "laptop", backgroundImage: "url(./resources/kg1.jpeg)", backgroundColor: "rgba(255, 238, 247, 0.85)", backgroundBlendMode: "overlay", backgroundSize: "auto auto"},
            {breakpoint: "mobile", backgroundImage: "url(./resources/kg1.jpeg)", backgroundColor: "rgba(255, 238, 247, 0.85)", backgroundBlendMode: "overlay", backgroundSize: "auto auto"},         
        ]
    }

}



