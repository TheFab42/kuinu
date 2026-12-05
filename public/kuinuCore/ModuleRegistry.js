// -------------------------------------------------------------------------------------------------------------------------------------------
//         KUINU v5 | Registry
// -------------------------------------------------------------------------------------------------------------------------------------------
//
//  Registry:
//  -   central storage for modules (InteractionComponents, Workspaces, Orchestrators, APIs)
//  -   holds and provides module metadata
//
// -------------------------------------------------------------------------------------------------------------------------------------------

/* Future feature 'usage': 
self
descendants
ancestors
branch
global
explicit */


import { Gate } from "./Gate.js"

export class ModuleRegistry {

    static type = "ModuleRegistry"


    // ------------------------------------------------------------------------------------------
    //          Protected API
    // ------------------------------------------------------------------------------------------  

    async accept(connector) {
        this.#gate.accept({accessToken: this.#gateToken, connection: connector})
        //console.log("Class B gate:", this.#gate)
    }

    // ------------------------------------------------------------------------------------------
    //          Base attributes
    // ------------------------------------------------------------------------------------------    

    #parent

    #gate
    #gateToken = {}

    get parent() {return this.#parent}
    set parent(value) {this.#parent = value}
    get parentId() {return requestor?.id || null}
    
    #id
    get id() {return this.#id}

    #instanceRegistry = {}
    #componentRegistry = {}
    #systemRegistryRaw = {}
    #componentRegistryRaw
    #domainModel = {}

    // ------------------------------------------------------------------------------------------
    //          Constructor & internal functions
    // ------------------------------------------------------------------------------------------    
     
    constructor({kuinu}) {
        this.#parent = kuinu
        this.#id = 'kuinuRegistry'

       this.#gate = new Gate({
            accessToken: this.#gateToken,
            parent: this,
            parentClass: "Registry",
            expose: {
                'connectRegistry2Kuinu': {
                    loadSystemRegistry: async (args)=>{await this.#loadSystemRegistry(args)},
                    loadUserRegistry: async (args)=>{await this.#loadUserRegistry(args)},
                    loadDomainModel: async(args)=>{await this.#loadDomainModel(args)},
                    getModule: async (args)=>{return this.#getModule(args)},
                    domainTree: ()=>{return this.#domainTree},
                }
            },
            accept: {
                //connectWorkspace: {localId: 'connectKuinu', level: 'instance'}
            }
       })
       this.#gate.expose({entity: this.#parent, service: 'connectRegistry2Kuinu', accessToken: this.#gateToken})

    }


    async #loadSystemRegistry() {
        //console.log(`⭐️ [Kuinu] bootstrap | loading modules`); 
        const systemRegistryResponse = await fetch("../kuinuCore/systemRegistry.json")
        this.#systemRegistryRaw = await systemRegistryResponse.json();  
        for (let componentName in this.#systemRegistryRaw) {
            const domain = this.#systemRegistryRaw[componentName].domain
            const type = this.#systemRegistryRaw[componentName].type
            const className = componentName
            this.#componentRegistry[componentName] = {}
            this.#componentRegistry[componentName].metadata = this.#systemRegistryRaw[componentName]
            this.#componentRegistry[componentName].module = await import(this.#systemRegistryRaw[componentName].path)
            this.#domainIndex[domain].offeredModules[type][className] = this.#componentRegistry[componentName].module

        }      
        if (Object.keys(this.#systemRegistryRaw).length == 0) {
            console.error(`⭐️ [Kuinu] bootstrap | system modules not found!`);  
        } 
    }        

    async #loadUserRegistry({path}) {

        const userRegistryResponse = await fetch(path)
        this.#componentRegistryRaw = await userRegistryResponse.json();
        for (let componentName in this.#componentRegistryRaw) {
            const domain = this.#componentRegistryRaw[componentName].domain
            const type = this.#componentRegistryRaw[componentName].type
            const className = componentName
            
            this.#componentRegistry[componentName] = {}
            this.#componentRegistry[componentName].metadata = this.#componentRegistryRaw[componentName]
            this.#componentRegistry[componentName].module = await import(this.#componentRegistryRaw[componentName].path)
            this.#domainIndex[domain].offeredModules[type][className] = this.#componentRegistry[componentName].module
            //this.#domainIndex[domain].instances[type][className] = myClass
        }
        if (Object.keys(this.#componentRegistryRaw).length == 0) {
            console.warn(`⭐️ [Kuinu] bootstrap | no modules found in ${path}!`);  
        } else {
            //console.log(`⭐️ [Kuinu] bootstrap | modules loaded: ${path}`)
        }
    }      

    async #loadDomainModel({path}) {
        if (!this.#domainModelRegistered) {
            this.#domainModelPath = path
            //console.log(`⭐️ [Kuinu] bootstrap | loading domain model`);
            const domainModelResponse = await fetch(path)
            this.#domainModel = await domainModelResponse.json();
            if (Object.keys(this.#domainModel).length == 0) {
                console.warn(`⭐️ [Kuinu] bootstrap | no domain model found in ${path}!`);  
            } else {
                //console.log(`⭐️ [Kuinu] bootstrap | domain model loaded: ${path}`)
            } 
            this.#domainTree.kuinu = this.#domainIndex.kuinu
            this.#walk(this.#domainModel, this.#domainTree.kuinu.subDomains)
            //console.log(this.#domainTree)
            this.#domainModelRegistered = true
        }
        else {
            console.error(`⭐️ [Kuinu] bootstrap | attempt to load domainModel, however it has already been loaded from: ${path}!`);  
        }
    }
    #domainModelRegistered = false
    #domainModelPath = ''
    #domainTree = {}
    #domainIndex = {
        kuinu: {
                id: 'kuinu',
                subDomains: {},
                instances: {
                    orchestrator: {},
                    workspace: {},
                    interactionComponent: {},
                    api: {}
                },
                offeredModules: {
                    kuinuCore: {},
                    orchestrator: {},
                    workspace: {},
                    interactionComponent: {},
                    api: {}                    
                }
            }
    }

    #walk(input, tree) {
        for (let domainName in input) {
            this.#domainIndex[domainName] = {
                id: domainName,
                subDomains: {},
                instances: {
                    orchestrator: {},
                    workspace: {},
                    interactionComponent: {},
                    api: {}
                },
                offeredModules: {
                    orchestrator: {},
                    workspace: {},
                    interactionComponent: {},
                    api: {}                    
                }
            }
            tree[domainName] = this.#domainIndex[domainName]
            const entry = input[domainName]
            this.#walk(entry, tree[domainName].subDomains)
        }
    }


    #instanceRegistryView = new Proxy(this.#instanceRegistry, {
        set() {
            throw new Error("Cannot modify nodes from outside");
        },
        deleteProperty() {
            throw new Error("Cannot delete nodes");
        },
        defineProperty() {
            throw new Error("Cannot define nodes from outside");
        }
    });



    get instanceRegistry() {
        return this.#instanceRegistryView
    }


    addInstance({registeringEntity, id, type, instance}) {
        this.#instanceRegistry[registeringEntity] ??= {}
        if (!this.#instanceRegistry[registeringEntity][id]) {
            this.#instanceRegistry[registeringEntity][id] = {
                entity: instance,
                type: instance.constructor.type,
                class: instance.constructor.name            
            }
        }
        else {
            console.error(`▶️ [${registeringEntity}] attempted to register a module with the id "${id}", however this id is already used in the same orchestrator.`)
        }

    }

    getInstances(parentId, prop) {
        console.log(parentId, prop, this.#instanceRegistry)
        if (this.#instanceRegistry?.[parentId]) {
            return new Proxy(this.instanceRegistry?.[parentId], {
                get(target, prop) {
                    if (target[prop]?.entity) {return target[prop]?.entity}
                    else {
                        console.error(`▶️ [${parentId}] attempted to access component [${prop}] of type [${type}], however such a component does not exist or is not of the correct type.`)
                        return null
                    }
                }
            });    
        }   
        else {
            console.error(`▶️ [${parentId}] attempted to access a component, however such a component does not exist or is not of the correct type.`, parentId, this.instanceRegistry)
        } 
    }

    getInstance(parentId, id) {
        return this.#instanceRegistry[parentId]?.[id]?.entity || null      
    }    

    clearNode(nodeName) {
        if (this.#instanceRegistry[nodeName]) {
            this.#instanceRegistry[nodeName] = {}
        }
    }

    #createSubclass(BaseClass, className) {
        
        if (!BaseClass) {
            console.error(`Registry | create class instance of ${className} requested, but no such class registered`)
            return
        }
        return class extends BaseClass {
            static _className = className
        };
    }    

    #getModule(className) {
        const myBaseClass = this.#componentRegistry[className]?.module
        if (!myBaseClass) {
            console.warn(`📚 [Registry] | the module [${className}] does not exist.`)
            return null
        }
        else {
            const myClass = this.#createSubclass(myBaseClass[className], className)
            const domain = this.#componentRegistry[className].metadata.domain
            if (!this.#domainIndex[domain]) {
                console.error(`📚 [Registry] | the module [${className}] claims to belong to domain '${domain}', however such a domain does not exist in the domain register file (${this.#domainModelPath})`)
                return
            }
            
            const type = this.#componentRegistry[className].metadata.type

            //console.log(this.#domainIndex[domain].instances, type)
            this.#domainIndex[domain].offeredModules[type][className] = myClass
            return {
                classDefinition: myClass,
                type: type,
                domain: domain,
                path: this.#componentRegistry[className].metadata.path
            }
        }
    }    


}


