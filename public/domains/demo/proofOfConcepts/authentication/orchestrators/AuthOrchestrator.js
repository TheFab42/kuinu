import { Orchestrator } from "kuinu/Orchestrator.js";

export class AuthOrchestrator extends Orchestrator {
    static declaration = {
        identity: {
            id: "AuthOrchestrator",
            name: "Auth Orchestrator",
            type: "Orchestrator"
        },

        semantics: {
            "purpose": "Demonstrate access-denied workflow handling",
            "description": "Transitions from instantiated to activated and then to AccessDenied on the corresponding intent; does not implement credential recovery.",
            "concepts": [
                "kuinu.demo.proofOfConcepts.authentication:accessDeniedHandling",
                "kuinu.webPage.frameworkDocumentation:orchestration"
            ]
        },

        layer: {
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
                    accessDenied: {},
                    activate: {},
                    start: {},
                },
                outbound: {

                }
            },

            intentMapping: ({
                inbound: {
                    accessDenied: [{action: "accessDenied"}],
                    activate: [{action: "activate"}]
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
                            accessDenied: {interState: "AccessDenied", target: "AccessDenied", action: "Activated_accessDenied"},
                        },
                    },
                    AccessDenied: {definition: {id: 1, priority: 99}, actions: {}},
                }
            })
        }
    }


    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Initial Registration & Semantics
    // -------------------------------------------------------------------------------------------------------------------------------------



    #orchestrator = this.defineOrchestrator({
        layer: AuthOrchestrator.declaration.identity.id,

        actions: {
            Instantiated_activate: async ()=>{
                console.log("Auth Orchestrator Activated")
                // do basic stuff
            },

            Activated_accessDenied: async (args)=>{
                console.log("Auth Orchestrator: Access is denied. args:", args)

            }
        }
    });



    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Internal Functions
    // -------------------------------------------------------------------------------------------------------------------------------------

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
