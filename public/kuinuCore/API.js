// -------------------------------------------------------------------------------------------------------------------------------------
//         KUINU v5 | Micro-Frontends (InteractionComponents)
// -------------------------------------------------------------------------------------------------------------------------------------
//
// APIs:
// - source / fetch data (async)
// - can be used in Workspaces and orchestrators
// - provide data for InteractionComponents
// - can take care of mapping / conversions etc.

import { Gate } from "./Gate.js"

export class API {

    get id() {
        return this.#id
    }
    // ------------------------------------------------------------------------------------------------------------------------------------
    //         Protected API
    // -------------------------------------------------------------------------------------------------------------------------------------
    
    #registerService({}) {
        // see if needed -> the idea would be an at runtime registration of a new service
    }

    static type = "API"
    static baseType = "API"

    #defined
    #definition 

    defineAPI(definition) {

        this.#defined = true;

        // retain child's capabilities privately
       this.#definition = Object.freeze({...definition});   

        return Object.freeze({
            fetch: async (args) => {
                return await this.#fetch()
            },
            getData: async (args) => {
                //return await this.#dataHandler(args)
            },
            registerService: ()=>{
                return this.#registerService(args)
            }

        });
    }

    #apis = {}
    #id
    #parentOrchestrator
    #parentWorkspace
    #kuinu
    #orchestrator
    #triggerIntent
    #gate
    #gateToken = {}

    #service(id) {
        return this.#definition.serviceDefinition()[id]
    }

    constructor({id, parentOrchestrator, parentWorkspace, kuinu, orchestrator, triggerIntent}) {
        this.#kuinu = kuinu
        this.#parentOrchestrator = parentOrchestrator
        this.#parentWorkspace = parentWorkspace
        this.#id = id
        this.#orchestrator = orchestrator
        this.#triggerIntent = triggerIntent
        this.#gate = new Gate({
            accessToken: this.#gateToken,
            parent: this,
            parentClass: "API",
            expose: {
                'connectAPI2Orchestrator': {
                    testConnection: ()=>{
                        console.warn(`[${this.id}] API | connection to Kuinu successful`)
                    },                                        
                },    // connectAPI2Owner 
                'connectAPI2Owner': {
                    callApi: async (args)=>{
                        return await this.#fetch({
                            service: args.service,
                            inputArgs: args.inputArgs
                        })
                    }                                             
                }    // connectAPI2Owner                         
            },
            accept: {
                'connectOrchestrator2API': {localId: 'accessOrchestrator', level: 'instance'},
            }
            
        })   
        // connect the orchestrator that instantiated the API
        this.#gate.expose({entity: parentOrchestrator, service: 'connectAPI2Owner', accessToken: this.#gateToken}) 
        // connect the orchestrator that is referred in the API to be triggered in case of an error
        this.#gate.expose({entity: orchestrator, service: 'connectAPI2Orchestrator', accessToken: this.#gateToken}) 
        
    }

    async #fetch({
        service, 
        inputArgs
    }) {

        const payload = {
            ... inputArgs,
            ... (this.#definition.serviceDefinition())[service].parameters
        }
        console.log("DEBUG - Try to fetch with:",
            (this.#definition.serviceDefinition())[service].url,
            (this.#definition.serviceDefinition())[service].method,
            payload,
        )
        try {
            const response = await fetch(
                (this.#definition.serviceDefinition())[service].url, {
                method: (this.#definition.serviceDefinition())[service].method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            console.log("DEBUG - response:", response)
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            return response;
        } catch (err) {
            console.error(`[API] Request failed:`, err);
            throw err;
        }        

    }



}