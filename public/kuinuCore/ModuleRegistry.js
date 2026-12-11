// -------------------------------------------------------------------------------------------------------------------------------------------
//         KUINU Nadira | Registry
// -------------------------------------------------------------------------------------------------------------------------------------------
//
//  Registry:
//  -   central storage for modules (InteractionComponents, Workspaces, Orchestrators, APIs)
//  -   holds and provides module metadata
//
// -------------------------------------------------------------------------------------------------------------------------------------------

/* Future feature 'usage': 
self	        Same domain
descendants	    Same domain and its subdomains
ancestors	    Same domain and its parent domains
branch	        Subtree of the immediate parent domain
global	        All domains
explicit	    Specifically declared domains

*/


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
    get parentId() {return this.#parent?.id || null}
    
    #id
    get id() {return this.#id}

    #instanceRegistry = {}
    #moduleRegistry = new Map()
    #domainModel = {}
    #domainsById = new Map([["kuinu", {id: "kuinu", parent: null, domains: new Map(), modules: new Map()}]])
    #moduleIdsByClass = new WeakMap()
    #declarationsByClass = new WeakMap()
    #live = new Set()
    #identities = new WeakMap()
    #kuinuDomainModel
    #userDomainModel
    #kuinuDomainModelUrl
    #categoryTypes = Object.freeze({
        infrastructure: "infrastructure",
        orchestrators: "orchestrator",
        interactionComponents: "interactionComponent",
        apis: "api"
    })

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
                    loadKuinuDomainModel: async (args)=>{await this.#loadKuinuDomainModel(args)},
                    loadDomainModel: async (args)=>{await this.#loadDomainModel(args)},
                    getModule: async (args)=>{return this.#getModule(args)},
                    domainTree: ()=>{return this.#buildDomainTree()},
                    registerInstance: args => this.#registerLive(args),
                    lookupOwnedInstance: args => this.#lookupOwnedInstance(args),
                    unregisterInstance: ({entity}) => this.#unregisterLive(entity),
                    resolveTargets: args => this.#resolveTargets(args),
                    authorizeIntent: args => this.#authorizeIntent(args),
                    resolveClassIdentity: ({entity}) => this.#identities.get(entity)?.id,
                    resolveClassSubscription: args => this.#resolveClassSubscription(args),
                }
            },
            accept: {
                //connectWorkspace: {localId: 'connectKuinu', level: 'instance'}
            }
       })
       this.#gate.expose({entity: this.#parent, service: 'connectRegistry2Kuinu', accessToken: this.#gateToken})

    }


    async #fetchDomainModel(path) {
        const response = await fetch(path)
        if (!response.ok) {
            throw new Error(`Registry | unable to load domain model [${path}]: HTTP ${response.status}`)
        }
        return {model: await response.json(), url: response.url}
    }

    async #loadKuinuDomainModel({path = new URL("./kuinuDomainModel.json", import.meta.url)} = {}) {
        if (this.#kuinuDomainModel) {
            throw new Error("Registry | Kuinu domain model already loaded")
        }
        const {model, url} = await this.#fetchDomainModel(path)
        this.#kuinuDomainModelUrl = url
        await this.#registerDomainModel(model, {}, url)
        this.#kuinuDomainModel = model
    }

    async #loadDomainModel({path} = {}) {
        if (!path) throw new Error("Registry | application domain model URL required")
        if (!this.#kuinuDomainModel) {
            throw new Error("Registry | load the Kuinu domain model first")
        }
        if (this.#userDomainModel) {
            throw new Error("Registry | user domain model already loaded")
        }
        const {model, url} = await this.#fetchDomainModel(path)
        await this.#registerDomainModel(this.#kuinuDomainModel, model, this.#kuinuDomainModelUrl, url)
        this.#userDomainModel = model
    }

    #normalizeAccess(access = {}) {
        if (!access || typeof access !== "object" || Array.isArray(access)) throw new Error("Registry | invalid access policy")
        const scopes = ["self", "descendants", "ancestors", "branch", "global", "explicit"]
        for (const key of Object.keys(access)) {
            if (!["instantiate", "receiveIntents"].includes(key)) throw new Error("Registry | unknown access operation: " + key)
        }
        const normalize = policy => {
            if (typeof policy === "string" && scopes.includes(policy) && policy !== "explicit") return policy
            if (policy && policy.scope === "explicit" && Array.isArray(policy.domains) &&
                policy.domains.length && policy.domains.every(domain => typeof domain === "string" && domain.length > 0) &&
                Object.keys(policy).every(key => ["scope", "domains"].includes(key))) {
                return Object.freeze({scope: "explicit", domains: Object.freeze([...new Set(policy.domains)])})
            }
            throw new Error("Registry | invalid domain access scope")
        }
        return Object.freeze({
            instantiate: normalize(Object.hasOwn(access, "instantiate") ? access.instantiate : "self"),
            receiveIntents: normalize(Object.hasOwn(access, "receiveIntents") ? access.receiveIntents : "self")
        })
    }
    
    #isAncestorOrSelf({ancestor, domain}) {
        for (let current = domain; current; current = current.parent) {
            if (current === ancestor) return true
        }
        return false
    }

    #allowsDomainAccess({sourceDomain, targetDomain, policy}) {
        const source = this.#domainsById.get(sourceDomain)
        const target = this.#domainsById.get(targetDomain)
        if (!source || !target) return false
        switch (policy) {
            case "self": return source === target
            case "descendants": return this.#isAncestorOrSelf({ancestor: target, domain: source})
            case "ancestors": return this.#isAncestorOrSelf({ancestor: source, domain: target})
            case "branch": return this.#isAncestorOrSelf({ancestor: target.parent ?? target, domain: source})
            case "global": return true
            default: return policy?.scope === "explicit" && policy.domains.some(id => this.#domainsById.get(id) === source)
        }
    }

    #assertObject(value, description) {
        if (!value || typeof value !== "object" || Array.isArray(value)) {
            throw new Error(`Registry | invalid ${description}`)
        }
    }

    async #registerDomainModel(kuinuModel, userModel, kuinuUrl, userUrl) {
        this.#assertObject(kuinuModel, "Kuinu domain model")
        this.#assertObject(userModel, "user domain model")
        const frameworkDomains = kuinuModel.domains ?? {}
        this.#assertObject(frameworkDomains, "framework domains")
        for (const name of Object.keys(userModel)) {
            if (!name || name.includes(".") || /\s/.test(name)) throw new Error(`Registry | invalid domain name [${name}]`)
            if (Object.hasOwn(frameworkDomains, name)) {
                throw new Error(`Registry | duplicate root domain [${name}]`)
            }
        }

        const domainModel = {
            kuinu: {
                ...kuinuModel,
                domains: {...frameworkDomains, ...userModel}
            }
        }
        const moduleRegistry = new Map()
        const domainsById = new Map()
        await this.#registerDomain(kuinuModel, "kuinu", moduleRegistry, domainsById, kuinuUrl, null)
        for (const [name, domain] of Object.entries(userModel)) {
            await this.#registerDomain(domain, `kuinu.${name}`, moduleRegistry, domainsById, userUrl, domainsById.get("kuinu"))
        }
        if (userUrl) {
            for (const metadata of moduleRegistry.values()) {
                for (const policy of Object.values(metadata.access)) {
                    if (policy?.scope === "explicit" && policy.domains.some(id => !domainsById.has(id))) throw new Error("Registry | unknown explicit domain: " + metadata.id)
                }
            }
        }
        
        this.#domainModel = domainModel
        this.#moduleRegistry = moduleRegistry
        this.#domainsById = domainsById
    }

    // Class declarations are plain, serializable metadata, never instance code.
    #snapshotDeclaration(value, location, ancestors = new Set()) {
        if (value === null || typeof value === "string" || typeof value === "boolean" ||
            (typeof value === "number" && Number.isFinite(value))) return value
        if (typeof value !== "object" || ancestors.has(value)) {
            throw new Error("Registry | invalid declaration value at " + location)
        }
        const prototype = Object.getPrototypeOf(value)
        if (!Array.isArray(value) && prototype !== Object.prototype && prototype !== null) {
            throw new Error("Registry | declaration must contain plain data at " + location)
        }
        ancestors.add(value)
        const entries = []
        for (const key of Reflect.ownKeys(value)) {
            if (Array.isArray(value) && key === "length") continue
            const descriptor = Object.getOwnPropertyDescriptor(value, key)
            if (typeof key !== "string" || !descriptor.enumerable || !Object.hasOwn(descriptor, "value")) {
                throw new Error("Registry | invalid declaration property at " + location)
            }
            if (Array.isArray(value) && (!/^(0|[1-9][0-9]*)$/.test(key) || Number(key) >= value.length)) {
                throw new Error("Registry | invalid declaration array at " + location)
            }
            entries.push([key, this.#snapshotDeclaration(descriptor.value, location + "." + key, ancestors)])
        }
        ancestors.delete(value)
        if (Array.isArray(value)) {
            if (entries.length !== value.length) throw new Error("Registry | sparse declaration array at " + location)
            return Object.freeze(entries.map(([, item]) => item))
        }
        return Object.freeze(Object.fromEntries(entries))
    }

    // Transitional schema: declarations are optional until all components migrate.
    // Future contract sections are reserved, not executable runtime capabilities.
    #validateDeclaration(declaration, type, moduleId) {
        const common = ["layer", "semantics"]
        const sectionsByType = {
            interactionComponent: ["dataContract", "intentContract", "presentationContract", "settingsContract"],
            orchestrator: ["dataContract", "intentContract", "settingsContract"],
            api: ["serviceContract", "intentContract"],
            workspace: ["presentationContract", "settingsContract"]
        }
        const sections = sectionsByType[type]
        const fail = message => {throw new Error("Registry | declaration [" + moduleId + "/" + declaration.layer + "]: " + message)}
        const assertRecord = (value, name) => {
            if (!value || typeof value !== "object" || Array.isArray(value)) fail("invalid " + name)
        }
        const assertKeys = (value, allowed, name) => {
            assertRecord(value, name)
            for (const key of Object.keys(value)) {
                if (!allowed.includes(key)) fail("unsupported " + name + " property: " + key)
            }
        }
        const assertEntries = (value, name) => {
            assertRecord(value, name)
            for (const [key, entry] of Object.entries(value)) {
                if (!key.trim()) fail("empty entry name in " + name)
                assertRecord(entry, name + "." + key)
            }
        }
        for (const [key, value] of Object.entries(declaration)) {
            if (key === "layer") continue
            if (sections && ![...common, ...sections].includes(key)) fail("unsupported section: " + key)
            if (!sections && ![...common, ...new Set(Object.values(sectionsByType).flat())].includes(key)) fail("unknown section: " + key)
            assertRecord(value, key)
        }
        if (declaration.dataContract) {
            assertKeys(declaration.dataContract, ["input", "output"], "dataContract")
            for (const [direction, contract] of Object.entries(declaration.dataContract)) {
                assertKeys(contract, ["value", "binding", "callback"], "dataContract." + direction)
                for (const [category, entries] of Object.entries(contract)) {
                    assertEntries(entries, "dataContract." + direction + "." + category)
                }
            }
        }
        if (declaration.intentContract) {
            assertKeys(declaration.intentContract, type === "api" ? ["outbound"] : ["inbound", "outbound"], "intentContract")
            for (const [direction, entries] of Object.entries(declaration.intentContract)) {
                assertEntries(entries, "intentContract." + direction)
            }
        }
        if (declaration.serviceContract) assertEntries(declaration.serviceContract, "serviceContract")
        if (declaration.settingsContract) assertEntries(declaration.settingsContract, "settingsContract")
        if (declaration.presentationContract) {
            assertKeys(declaration.presentationContract, ["modalities"], "presentationContract")
            const modalities = declaration.presentationContract.modalities
            if (!Array.isArray(modalities) || !modalities.length ||
                modalities.some(modality => typeof modality !== "string" || !modality.trim()) ||
                new Set(modalities).size !== modalities.length) fail("invalid presentation modalities")
        }
    }

    #resolveDeclarations(componentClass) {
        if (this.#declarationsByClass.has(componentClass)) return this.#declarationsByClass.get(componentClass)
        const layers = new Map()
        const hierarchy = []
        for (let current = componentClass; current && current !== Function.prototype; current = Object.getPrototypeOf(current)) {
            hierarchy.unshift(current)
        }
        for (const declaringClass of hierarchy) {
            const descriptor = Object.getOwnPropertyDescriptor(declaringClass, "declaration")
            if (!descriptor) continue
            if (!Object.hasOwn(descriptor, "value")) throw new Error("Registry | declaration must be a static data property")
            const declaration = this.#snapshotDeclaration(descriptor.value, declaringClass.name)
            const layer = declaration?.layer
            if (!declaration || Array.isArray(declaration) || typeof layer !== "string" || !layer.trim()) {
                throw new Error("Registry | missing declaration layer: " + declaringClass.name)
            }
            if (layers.has(layer)) throw new Error("Registry | duplicate declaration layer: " + layer)
            layers.set(layer, declaration)
        }
        const declarations = Object.freeze(Object.fromEntries(layers))
        this.#declarationsByClass.set(componentClass, declarations)
        return declarations
    }

    async #registerDomain(domain, domainId, moduleRegistry, domainsById, domainModelUrl, parent) {
        this.#assertObject(domain, `domain [${domainId}]`)
        const node = {id: domainId, parent, domains: new Map(), modules: new Map()}
        domainsById.set(domainId, node)
        if (parent) parent.domains.set(domainId, node)
        for (const category of Object.keys(domain)) {
            if (category !== "domains" && !Object.hasOwn(this.#categoryTypes, category)) {
                throw new Error(`Registry | unknown category [${domainId}.${category}]`)
            }
        }
        for (const [category, type] of Object.entries(this.#categoryTypes)) {
            const modules = domain[category] ?? {}
            this.#assertObject(modules, `category [${domainId}.${category}]`)
            for (const [className, metadata] of Object.entries(modules)) {
                const id = `${domainId}.${className}`
                if (!className || className.includes(".") || moduleRegistry.has(id)) {
                    throw new Error(`Registry | invalid or duplicate module [${id}]`)
                }
                this.#assertObject(metadata, `module [${id}]`)
                if (typeof metadata.path !== "string" || !metadata.path.trim()) {
                    throw new Error(`Registry | missing path for [${id}]`)
                }
                const access = this.#normalizeAccess(Object.hasOwn(metadata, "access") ? metadata.access : {})
                const moduleUrl = new URL(metadata.path, domainModelUrl).href
                const existing = this.#moduleRegistry.get(id)
                const module = existing?.url === moduleUrl
                    ? existing.module
                    : await import(moduleUrl)
                if (typeof module[className] !== "function") {
                    throw new Error(`Registry | export [${className}] not found in [${metadata.path}]`)
                }
                const declarations = this.#resolveDeclarations(module[className])
                if (["interactionComponent", "orchestrator", "api"].includes(type) && !Object.keys(declarations).length) {
                    throw new Error("Registry | missing class declaration: " + id)
                }
                for (const declaration of Object.values(declarations)) {
                    this.#validateDeclaration(declaration, type, id)
                }
                moduleRegistry.set(id, {id, className, domain: domainId, type, access, path: metadata.path, url: moduleUrl, module, declarations})
                node.modules.set(className, moduleRegistry.get(id))
            }
        }
        const subDomains = domain.domains ?? {}
        this.#assertObject(subDomains, `subdomains of [${domainId}]`)
        for (const [name, subDomain] of Object.entries(subDomains)) {
            if (!name || name.includes(".") || /\s/.test(name)) {
                throw new Error(`Registry | invalid domain name [${name}]`)
            }
            await this.#registerDomain(subDomain, `${domainId}.${name}`, moduleRegistry, domainsById, domainModelUrl, node)
        }
    }

    #buildDomainTree() {
        if (!this.#domainModel.kuinu) return {}
        const instancesByModule = new Map()
        for (const [ownerId, instances] of Object.entries(this.#instanceRegistry)) {
            for (const [id, entry] of Object.entries(instances)) {
                const moduleId = this.#moduleIdsByClass.get(entry.entity.constructor)
                if (!moduleId) continue
                if (!instancesByModule.has(moduleId)) instancesByModule.set(moduleId, [])
                instancesByModule.get(moduleId).push({ownerId, id, ...entry})
            }
        }
        const buildNode = (domain, domainId) => {
            const node = {id: domainId}
            for (const category of Object.keys(this.#categoryTypes)) {
                node[category] = Object.fromEntries(Object.entries(domain[category] ?? {}).map(([name, metadata]) => [
                    name, {...metadata, instances: instancesByModule.get(`${domainId}.${name}`) ?? []}
                ]))
            }
            node.domains = Object.fromEntries(Object.entries(domain.domains ?? {}).map(([name, child]) => [
                name, buildNode(child, `${domainId}.${name}`)
            ]))
            return node
        }
        return {kuinu: buildNode(this.#domainModel.kuinu, "kuinu")}
    }

    #readonlyRegistryView(target, level = 0) {
        const reject = () => {throw new Error("Registry | cannot modify registry view")}
        return new Proxy(target, {
            get: (object, property) => {
                const value = Reflect.get(object, property)
                return level < 2 && value && typeof value === "object"
                    ? this.#readonlyRegistryView(value, level + 1)
                    : value
            },
            getOwnPropertyDescriptor: (object, property) => {
                const descriptor = Reflect.getOwnPropertyDescriptor(object, property)
                if (descriptor && "value" in descriptor && level < 2 && descriptor.value && typeof descriptor.value === "object") {
                    return {...descriptor, value: this.#readonlyRegistryView(descriptor.value, level + 1)}
                }
                return descriptor
            },
            set: reject,
            deleteProperty: reject,
            defineProperty: reject,
            setPrototypeOf: reject,
            preventExtensions: reject
        })
    }

    get instanceRegistry() {
        return this.#readonlyRegistryView(this.#instanceRegistry)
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
            throw new Error(`▶️ [${registeringEntity}] attempted to register a module with the id "${id}", however this id is already used in the same orchestrator.`)
        }

    }

    getInstances(parentId, prop) {
        if (this.#instanceRegistry?.[parentId]) {
            return new Proxy(this.instanceRegistry?.[parentId], {
                get(target, prop) {
                    if (target[prop]?.entity) {return target[prop]?.entity}
                    else {
                        console.error(`▶️ [${parentId}] attempted to access component [${prop}] however such a component does not exist or is not of the correct type.`)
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

    #registerLive({entity, owner, moduleId, layer}) {
        const id = moduleId ?? this.#moduleIdsByClass.get(entity.constructor)
        const domain = this.#moduleRegistry.get(id)?.domain ?? (id === "kuinu.Workspace" ? "kuinu" : undefined)
        if (!domain || this.#identities.has(entity)) throw new Error("Registry | invalid live instance")
        const visited = new Set([entity])
        let ancestor = owner
        while (ancestor) {
            if (visited.has(ancestor)) throw new Error("Registry | circular instance ownership")
            visited.add(ancestor)
            ancestor = this.#identities.get(ancestor)?.owner.deref()
        }
        const instanceId = entity.id
        if (typeof instanceId !== "string" || !instanceId.trim()) throw new Error("Registry | instance id required")
        if (layer !== undefined && (typeof layer !== "string" || !layer.trim())) throw new Error("Registry | invalid instance layer")
        for (const existing of this.#live) {
            if (!existing.entity.deref()) {
                this.#live.delete(existing)
                continue
            }
            if (existing.owner.deref() === owner && existing.domain === domain && existing.layer === layer && existing.instanceId === instanceId) {
                throw new Error(`Registry | duplicate scoped instance id: ${domain}/${layer ?? "(default)"}/${instanceId}`)
            }
        }
        const entry = Object.freeze({id, domain, instanceId, layer, runtimeId: crypto.randomUUID(), entity: new WeakRef(entity), owner: new WeakRef(owner)})
        this.#identities.set(entity, entry)
        this.#live.add(entry)
    }

    #unregisterLive(entity) {
        this.#live.delete(this.#identities.get(entity))
        this.#identities.delete(entity)
        for (const entry of [...this.#live]) {
            const child = entry.entity.deref()
            if (!child) this.#live.delete(entry)
            else if (entry.owner.deref() === entity) this.#unregisterLive(child)
        }
    }

    #lookupOwnedInstance({owner, id, domain, layer, type}) {
        if (!owner || typeof id !== "string" || !id.trim()) throw new Error("Registry | owner and instance id required")
        const matches = []
        for (const entry of this.#live) {
            const entity = entry.entity.deref()
            if (!entity) continue
            if (entry.owner.deref() !== owner || entry.instanceId !== id) continue
            if (domain !== undefined && entry.domain !== domain) continue
            if (layer !== undefined && entry.layer !== layer) continue
            if (type !== undefined && entity.constructor.type !== type) continue
            matches.push(entity)
        }
        if (matches.length > 1) throw new Error("Registry | ambiguous owned instance: " + id)
        return matches[0]
    }

    #sourceDomain(entity) {
        return entity === this.#parent ? "kuinu" : this.#identities.get(entity)?.domain
    }

    #resolveClassSubscription({sender, recipient}) {
        const resolve = descriptor => {
            if (typeof descriptor?.domain !== "string" || typeof descriptor?.className !== "string") {
                throw new Error("Registry | explicit class and domain required")
            }
            const metadata = this.#domainsById.get(descriptor.domain)?.modules.get(descriptor.className)
            if (!metadata) throw new Error("Registry | unknown subscription class")
            if (!Object.keys(metadata.declarations ?? {}).length) throw new Error("Registry | class declaration unavailable: " + metadata.id)
            return metadata
        }
        const source = resolve(sender)
        const target = resolve(recipient)
        if (!this.#allowsDomainAccess({sourceDomain: source.domain, targetDomain: target.domain, policy: target.access.receiveIntents})) {
            throw new Error("Registry | class intent denied: " + target.id)
        }
        return Object.freeze({
            sender: Object.freeze({id: source.id, declarations: source.declarations}),
            recipient: Object.freeze({id: target.id, declarations: target.declarations})
        })
    }

    #authorizeIntent({sender, recipient}) {
        if (!sender || !recipient) return false
        const sourceDomain = this.#sourceDomain(sender)
        if (!sourceDomain) return false
        if (recipient === this.#parent) {
            return this.#allowsDomainAccess({sourceDomain, targetDomain: "kuinu", policy: "self"})
        }
        const recipientIdentity = this.#identities.get(recipient)
        if (!recipientIdentity) return false
        const metadata = this.#moduleRegistry.get(recipientIdentity.id)
        if (!metadata) return false
        return this.#allowsDomainAccess({sourceDomain, targetDomain: metadata.domain, policy: metadata.access.receiveIntents})
    }

    #resolveTargets({sender, target, instance = "unique"}) {
        const metadata = this.#moduleRegistry.get(target)
        if (!metadata || !this.#allowsDomainAccess({sourceDomain: this.#sourceDomain(sender), targetDomain: metadata.domain, policy: metadata.access.receiveIntents})) throw new Error("Registry | intent denied: " + target)
        const matches = []
        for (const entry of this.#live) {
            const entity = entry.entity.deref()
            if (!entity) { this.#live.delete(entry); continue }
            if (entry.id === target && (instance === "unique" || instance === "all" || entity.id === instance?.id)) matches.push(entity)
        }
        if (!matches.length || (instance !== "all" && matches.length !== 1)) throw new Error("Registry | missing or ambiguous target: " + target)
        return matches
    }

    #getModule(request) {
        const {className, domain, type: requestedType, requestor} = request
        const sourceDomain = this.#sourceDomain(requestor)
        // Transitional compatibility: unqualified names resolve locally first,
        // then only if exactly one module exists across the registered tree.
        let metadata
        if (domain !== undefined) {
            metadata = this.#domainsById.get(domain)?.modules.get(className)
        } else {
            metadata = this.#moduleRegistry.get(className) ?? this.#domainsById.get(sourceDomain)?.modules.get(className)
            if (!metadata) {
                const matches = [...this.#moduleRegistry.values()].filter(module => module.className === className)
                if (matches.length === 1) metadata = matches[0]
            }
        }
        if (!metadata) throw new Error("Registry | missing or ambiguous module: " + (domain ?? "(unspecified)") + " / " + className)
        if (requestedType && metadata.type !== requestedType) {
            console.error(`Registry | module [${metadata.id}] is not of type [${requestedType}]`)
            return null
        }
        if (!this.#allowsDomainAccess({sourceDomain: this.#sourceDomain(request?.requestor), targetDomain: metadata.domain, policy: metadata.access.instantiate})) throw new Error("Registry | instantiation denied: " + metadata.id)
        const classDefinition = this.#createSubclass(metadata.module[metadata.className], metadata.className)
        Object.defineProperty(classDefinition, "kuinuDeclarations", {
            value: metadata.declarations,
            writable: false,
            configurable: false
        })
        this.#moduleIdsByClass.set(classDefinition, metadata.id)
        return {
            classDefinition,
            id: metadata.id,
            type: metadata.type,
            domain: metadata.domain,
            path: metadata.path,
            access: metadata.access,
            declarations: metadata.declarations
        }
    }


}


