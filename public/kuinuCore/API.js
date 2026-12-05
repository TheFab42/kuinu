// -------------------------------------------------------------------------------------------------------------------------------------
//         KUINU v5 | Micro-Frontends (InteractionComponents)
// -------------------------------------------------------------------------------------------------------------------------------------
//
// APIs:
// - source / fetch data (async)
// - can be used in Workspaces and orchestrators
// - provide data for InteractionComponents
// - can take care of mapping / conversions etc.

import { Messenger } from "./Messenger.js"
import { Gate } from "./Gate.js"

export class API {

    get id() {
        return this.#id
    }
    // ------------------------------------------------------------------------------------------------------------------------------------
    //         Protected API
    // -------------------------------------------------------------------------------------------------------------------------------------
    

    async accept(connector) {
        console.error("ACCEPT", connector)
        this.#gate.accept({accessToken: this.#gateToken, connection: connector})
    }    

    #registerService({}) {

    }

    static type = "API"
    static baseType = "API"

    #defined
    #definition 

    defineAPI(definition) {

/*         if (this.#defined) {
            console.error(`[kuinu] define InteractionComponent | critical error: component has already been defined!`)
            return
        } */

        this.#defined = true;

        // retain child's capabilities privately
       this.#definition = Object.freeze({...definition});   

        return Object.freeze({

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
        const serviceDefinition = this.#definition.serviceDefinition()
        console.log(this.#definition.serviceDefinition())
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
                    }                       
                }
            },
            accept: {
                'connectOrchestrator2API': {localId: 'accessOrchestrator', level: 'instance'},
            }
            
        })   
        this.#gate.expose({entity: orchestrator, service: 'connectAPI2Orchestrator', accessToken: this.#gateToken}) 

    }

    async get ({service, parameters, retryIntent = {type: "authentication"}, retryPayload = {}, }) {
        // do the call & get data, and
        // evaluate if there is an auth error
        if (0 == 0) { // test -> assumption there is an error
            await this.#gate.invoke({
                entity: this.#orchestrator,
                service: 'accessOrchestrator',
                functionname: 'triggerDeniedAuth',
                args: {action: this.#triggerIntent, retryIntent: retryIntent, retryPayload: retryPayload}
            })  
        }    
        else {
  
        } 
    }    

    async request(payload = {}, method = "POST", url = this.baseUrl) {
        try {
            const response = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const data = await response.json();

            if (!data.success) throw new Error(data.error || "API error");
            return data.result;
        } catch (err) {
            console.error(`[API] Request failed:`, err);
            throw err;
        }
    }

    async  loadJson(path) {
        const response = await fetch(path);

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        return await response.json();
    }


    registerApi(name, api) {   
        //console.log("registering API", name, this)
        const myAPI = new api({
            parentOrchestrator: this.parentOrchestrator,
            parentWorkspace: this.parentWorkspace,
            kuinu: this.kuinu,
            id: name,
        })
        this.apis[name] = myAPI;
    }    

    registerService() {

    }

    get runtimeContext() {return this.kuinu}

    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Intent handling
    // -------------------------------------------------------------------------------------------------------------------------------------

    async #emitIntent(intent) {await this.messenger.emitIntent(intent)}

    async  _handleIntent(intent) {
            //await this._handleIntentCollection(intent)
            await this.handleIntent(intent)
        }

    async handleIntent(intent) {}    
}