/**
 * @kuinuComponent
 * @name Gate
 * @file public/kuinuCore/Gate.js
 *
 * @purpose
 * Capability-based connection mechanism for direct framework-level service invocation.
 *
 * @responsibilities
 * - Establish token-checked service handshakes
 * - Expose and accept named services
 * - Invoke connected services with caller identity
 * - Check lifecycle admission and track execution
 * - Release incoming and outgoing connections during destruction
 *
 * @interfaces
 * - Framework component owners: expose and accept service definitions
 * - ModuleRegistry: binds lifecycle guards and execution tracking
 * - Kuinu: privileged cleanup invocation and connection release
 * - Connected entities: named service invocation
 *
 * @architecturalContext
 * Gate carries framework capabilities, not application intents. Messenger handles intent contracts and subscriptions. Cleanup operations use a separate restricted invocation path; connection retention and authorization hardening remain documented concerns.
 *
 * @internalStructure
 * - Module-level handover and lifecycle indexes
 * - Per-instance service definitions and connection maps
 * - Reciprocal handshake
 * - Synchronous lookup and asynchronous invocation
 * - Cleanup allowlist and reverse connection tracking
 */

const handover = new WeakMap();
const lifecycleGuards = new WeakMap();
const executionTrackers = new WeakMap();
const gatesByEntity = new WeakMap();
const incomingGates = new WeakMap();
const releasedEntities = new WeakSet();

export class Gate {
    static declaration = {
        "identity": {
            "id": "Gate",
            "name": "Gate",
            "type": "Infrastructure"
        },
        "semantics": {
            "purpose": "Connect protected framework services",
            "description": "Establishes token-checked connections and invokes named services with caller identity and lifecycle admission; cleanup uses a restricted path."
        },
        "properties": {},
        "relations": {
            "implements": [
                "frameworkService"
            ],
            "uses": [
                "instanceLifetime"
            ]
        }
    }


    #debug = false
    #accessToken
    #parent
    #parentClass
    #exposedServices = {}
    #acceptedServices = {}
    #connections = new WeakMap();
    #connectedEntities = new Set();
    get parentClass() {
        return this.#parentClass
    }
    
    constructor({parentClass, accessToken, parent, expose, accept}) {
        if (!accessToken || !parent) {
            throw new Error("Gate | token and parent required")
        }
        this.#accessToken = accessToken
        this.#parent = parent
        this.#parentClass = parentClass
        this.#exposedServices = expose || {}
        this.#acceptedServices = accept || {}
        if (releasedEntities.has(parent)) throw new Error("Gate | released owner")
        const gates = gatesByEntity.get(parent) ?? new Set()
        gates.add(this)
        gatesByEntity.set(parent, gates)
    }

    // Bind once to the runtime's lifecycle authority for this Gate owner.
    static bindLifecycle(entity, assertAlive, beginExecution) {
        if (lifecycleGuards.has(entity) || typeof assertAlive !== "function") throw new Error("Gate | invalid lifecycle binding")
        lifecycleGuards.set(entity, assertAlive)
        if (typeof beginExecution === "function") executionTrackers.set(entity, beginExecution)
    }

    #rememberConnection(entity) {
        this.#connectedEntities.add(entity)
        const gates = incomingGates.get(entity) ?? new Set()
        gates.add(this)
        incomingGates.set(entity, gates)
    }

    #forgetConnection(entity) {
        this.#connections.delete(entity)
        this.#connectedEntities.delete(entity)
        const gates = incomingGates.get(entity)
        gates?.delete(this)
        if (!gates?.size) incomingGates.delete(entity)
    }

    releaseEntity({entity, accessToken}) {
        if (this.#parentClass !== "Kuinu" || !accessToken || accessToken !== this.#accessToken) {
            throw new Error("Gate | unauthorized connection cleanup")
        }
        releasedEntities.add(entity)
        for (const gate of [...(incomingGates.get(entity) ?? [])]) gate.#forgetConnection(entity)
        for (const gate of gatesByEntity.get(entity) ?? []) {
            for (const target of [...gate.#connectedEntities]) gate.#forgetConnection(target)
            gate.#exposedServices = {}
            gate.#acceptedServices = {}
        }
        gatesByEntity.delete(entity)
        incomingGates.delete(entity)
    }

    #assertInvocationAllowed(entity) {
        if (releasedEntities.has(this.#parent) || releasedEntities.has(entity)) throw new Error("Gate | released connection endpoint")
        lifecycleGuards.get(this.#parent)?.(this.#parent)
        lifecycleGuards.get(entity)?.(entity)
    }

    expose({entity, service, accessToken, exposeSelf}) {
        //if (typeof(exposeSelf) == "function") {console.warn("EXPOSE", this.#parentClass, exposeSelf())}
        if (!entity || !service || !accessToken) {
            if (!entity) {console.error(`[gate] expose | ${this.#parent.id} - entity not defined`)}    
            if (!service) {console.error(`[gate] expose | ${this.#parent.id} - service not defined`)}    
            if (!accessToken) {console.error(`[gate] expose | ${this.#parent.id} - accessToken not defined`)}         
            return
        }
        if (this.#compareToken(accessToken)) { // make sure only the owner can expose the service
            this.#assertInvocationAllowed(entity)  
            if (this.#debug) {console.log(`[gate] | service "${service}" exposed - ${this.#parentClass}[${this.#parent.id}] to ${entity.constructor.type}[${entity.id}]`)}
            if (!entity.accept) {
                console.error(entity)
            }
            if (entity.accept) {
                const myService = this.#exposedServices[service]

                if (!myService) {
                    console.error(`[gate] expose | service "${service}" not defined`)
                    return
                }                
                entity.accept((() => { // enclosure (protect token handling)
                    const transactionToken = {};              
                    handover.set(transactionToken, {
                        id: service,
                        service: Object.freeze({...myService}),
                        proposerGate: this,
                        exposingEntity: this.#parent,
                        targetEntity: entity,
                        acceptReturn: (args)=>{
                            this.#acceptReturn(args)
                        }
                    });                      
                    return {
                        transactionToken
                    };
                })())
            }
        }
    }


    accept({accessToken, connection}) {
        if (this.#compareToken(accessToken)) {

            const transactionToken = connection.transactionToken
            const myConnection = handover.get(transactionToken)
            if (!myConnection) {
                console.error(`[gate] accept | invalid transaction token`)
                return
            }


            this.#assertInvocationAllowed(myConnection.exposingEntity)
            const localProperties = this.#acceptedServices[myConnection.id]
            const entityCheck = (myConnection.targetEntity === this.#parent)

            if (!localProperties || !entityCheck) {
                if (!localProperties) {
                    console.error(`[gate] accept | ${this.#parentClass} [${this.#parent.id}] wanted to accept ${myConnection.id} from ${myConnection.exposingEntity.id}, however there is no such service defined in accepted connections`)
                }  
                if (!entityCheck) {console.error(`[gate] accept | ${this.#parentClass} [${this.#parent.id}] wanted to accept ${myConnection.id} from ${myConnection.exposingEntity.id}, however the entity defined by the exposing requestor does not match`)}      
                return
            }
            const entity = myConnection.exposingEntity
            const myService = this.#connections.get(entity) || {}
            //console.warn(myConnection.exposingEntity)
            if (myService[localProperties.localId]) {
                console.error(`[gate] accept | service "${localProperties.localId}" already exists`)
                return
            }            

            handover.delete(transactionToken)

            this.#connections.set(entity, {
                ...myService,
                [localProperties.localId]: myConnection.service
            });
            this.#rememberConnection(entity)

                const targetGate = myConnection.proposerGate
                const exposingEntity = myConnection.exposingEntity
                const acceptFunction = myConnection.acceptReturn            
            if (this.#acceptedServices[myConnection.id].return) {
                // case class wants to return a service
                const targetService = this.#exposedServices[this.#acceptedServices[myConnection.id].return]
                const serviceName = this.#acceptedServices[myConnection.id].return
                acceptFunction({entity: exposingEntity, serviceName: serviceName, service: targetService, exposer: this.#parent, exposingGate: this})
            }
            else {
                // do nothing - used for Debug
                if (this.#debug) {console.log(`[gate] | ${targetGate.parentClass}[${myConnection.exposingEntity?.id}] to ${this.#parentClass}[${this.#parent?.id}] - accept service "${myConnection?.id}" as "${localProperties?.localId}". No service offered in return.`)}
            }
            
        }
    }
    
    
    #acceptReturn({entity, serviceName, service, exposer, exposingGate}) {
        if (this.#parent === entity) {
            this.#assertInvocationAllowed(exposer)
            const localId = this.#acceptedServices[serviceName]?.localId
            
            const storedServices = this.#connections.get(exposer) || {}
            if (!localId || !service) {
                console.error(`[gate] acceptReturn | invalid return service`)
                return
            }          

            if (storedServices[localId]) {
                console.error(`[gate] acceptReturn | service "${localId}" already exists`)
                return
            } 

            this.#connections.set(exposer, {
                ...storedServices,
                [localId]: Object.freeze({...service})
            })
            this.#rememberConnection(exposer)
        }
    }

    #beginExecution(entity) {
        const track = executionTrackers.get(this.#parent) ?? executionTrackers.get(entity)
        return track ? track([this.#parent, entity]) : () => {}
    }

    invokeSync({entity, service, functionname, args}) {
        if (!entity || !service || !functionname) throw new Error("Gate | entity, service and functionname required")
        this.#assertInvocationAllowed(entity)
        const fn = this.#connections.get(entity)?.[service]?.[functionname]
        if (typeof fn !== "function") throw new Error("Gate | unavailable synchronous capability")
        if (functionname !== "lookupOwnedInstance") throw new Error("Gate | capability is not synchronous")
        const finish = this.#beginExecution(entity)
        try {
            const result = fn(args, this.#parent)
            if (result && typeof result.then === "function") throw new Error("Gate | asynchronous result from synchronous capability")
            return result
        } finally {
            finish()
        }
    }

    // Cleanup is a separate capability, never an option on ordinary invocation.
    async invokeCleanup({entity, service, functionname, args, accessToken}) {
        if (accessToken !== this.#accessToken || this.#parentClass !== "Kuinu") {
            throw new Error("Gate | unauthorized cleanup invocation")
        }
        const allowed = {
            connectWorkspace: ["releasePresentation", "prepareDisposal"],
            connectFabelement: ["releaseResources", "detachStructure"]
        }
        if (!Object.hasOwn(allowed, service) || !allowed[service].includes(functionname)) {
            throw new Error("Gate | invalid cleanup capability")
        }
        const fn = this.#connections.get(entity)?.[service]?.[functionname]
        if (typeof fn !== "function") throw new Error("Gate | unavailable cleanup capability")
        return await fn(args, this.#parent)
    }

    async invoke({entity, service, functionname, args}){

            if (!entity || !service || !functionname) {
                throw new Error("Gate | entity, service and functionname required")
            }

        if (["releasePresentation", "releaseResources", "prepareDisposal", "detachStructure"].includes(functionname)) throw new Error("Gate | cleanup capability requires privileged invocation")
        this.#assertInvocationAllowed(entity)
        const myConnection = this.#connections.get(entity);
        
        if (!myConnection?.[service]) {
            throw new Error(`[gate] invoke function | ${this.#parentClass}[${this.#parent.id}] tried to invoke service '${service}' on entity [${entity?.id}]. However, such a service does not exist.`)
        }
        if (!myConnection?.[service]?.[functionname]) {
            throw new Error(`[gate] invoke function | ${this.#parentClass}[${this.#parent.id}] tried to invoke service '${service}', function '${functionname}'. However, such a function does not exist.`)
        }        
        if (myConnection[service][functionname]) {
            const finish = this.#beginExecution(entity)
            try {
                return await myConnection[service][functionname](args, this.#parent)
            } finally {
                finish()
            }
        }
    }

    #compareToken(token) {
        if (token && token === this.#accessToken) {return true}
        else {
            if (token) {console.error(`▶️ [${this.#parent.id}] verify token | invalid token`)}
            else {console.error(`▶️ [${this.#parent.id}] verify token | missing token`)}
            return false
        }
    } 


}