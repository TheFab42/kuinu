/**
 * @kuinuComponent
 * @name ModuleRegistry
 * @file public/kuinuCore/ModuleRegistry.js
 *
 * @purpose
 * Runtime authority for domain declarations, module metadata and live instance identity.
 *
 * @responsibilities
 * - Load and validate framework and application domain models
 * - Resolve classes and snapshot declarations
 * - Enforce domain access rules
 * - Register and locate owned instances
 * - Resolve intent targets and class subscription identities
 * - Remove destroyed or failed registrations
 *
 * @interfaces
 * - Kuinu via Gate: module resolution and instance registration
 * - Domain Model JSON and imported classes: declarations and access policies
 * - Messenger via runtime callbacks: intent authorization and target resolution
 * - InstanceLifecycle: ownership and admission records
 * - Gate, StateMachine, ContractHandler and FabElement: lifecycle binding
 *
 * @architecturalContext
 * Defines permitted domain relationships, not actual intent subscriptions. Ownership identity is separate from structural presentation. Registry removal alone is not resource cleanup.
 *
 * @internalStructure
 * - Domain tree and module indexes
 * - Declaration validation and snapshots
 * - Class loading and resolution
 * - Live identity and ownership indexes
 * - Authorization and target lookup
 * - Registration and removal paths
 */

import { FabElement } from "./FabElement.js"
import { ContractHandler } from "./ContractHandler.js"
import { StateMachine } from "./StateMachine.js"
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
import { SemanticIdentity } from "./SemanticIdentity.js"
import { EntityDeclaration } from "./EntityDeclaration.js"
import { LayerDeclaration } from "./LayerDeclaration.js"
import { CompositionDeclaration } from "./CompositionDeclaration.js"

export class ModuleRegistry {
    static declaration = {
        "identity": {
            "id": "ModuleRegistry",
            "name": "ModuleRegistry",
            "type": "Infrastructure"
        },
        "semantics": {
            "purpose": "Govern registration and runtime identity",
            "description": "Loads domain models, validates declarations, resolves class registrations, tracks owned instances, and supplies authorized structural and semantic discovery boundaries. Permitted communication is distinct from actual subscriptions."
        },
        "properties": {},
        "relations": {
            "validates": [
                "declaration"
            ],
            "resolves": [
                "registration",
                "identity"
            ],
            "uses": [
                "semanticIdentityUtility",
                "composition",
                "ownership",
                "authorization"
            ]
        }
    }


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

    #moduleRegistry = new Map()
    #domainModel = {}
    #entityCatalog = new Map()
    #compositionReservations = new WeakMap()
    #domainsById = new Map([["kuinu", {id: "kuinu", parent: null, domains: new Map(), modules: new Map()}]])
    #moduleIdsByClass = new WeakMap()
    #declarationsByClass = new WeakMap()
    #live = new Set()
    #semanticRevision = 0
    #registrationDiagnostics = []
    #identities = new WeakMap()
    #ownedInstances = new WeakMap()
    #instanceLifecycle
    #inspectSubscription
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
     
    constructor({kuinu, instanceLifecycle, inspectSubscription}) {
        this.#inspectSubscription = inspectSubscription
        this.#instanceLifecycle = instanceLifecycle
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
                    semanticSnapshot: ()=>this.#semanticSnapshot(),
                    authorizeSemanticRead: args => this.#authorizeSemanticRead(args),
                    discoverStructure: args => this.#discoverStructure(args),
                    discoverDomainModel: args => this.#discoverDomainModel(args),
                    registerInstance: args => this.#registerLive(args),
                    reserveComposition: args => this.#reserveComposition(args),
                    releaseComposition: ({owner, token}) => this.#compositionReservations.get(owner)?.delete(token),
                    lookupOwnedInstance: args => this.#lookupOwnedInstance(args),
                    resolveRuntimeEntity: args => this.#resolveRuntimeEntity(args),
                    resolveAgenticCapabilities: args => this.#resolveAgenticCapabilities(args),
                    resolveAgenticCapability: args => this.#resolveAgenticCapability(args),
                    unregisterInstance: ({entity}) => this.#unregisterLive(entity),
                    unregisterDestroyedInstance: ({entity}) => this.#unregisterDestroyedInstance(entity),
                    ownedInstances: ({owner}) => [...(this.#ownedInstances.get(owner) ?? [])],
                    resolveTargets: args => this.#resolveTargets(args),
                    resolveSubscriptionDeclarations: args => this.#resolveSubscriptionDeclarations(args),
                    resolveSubscriptionTargets: args => this.#resolveSubscriptionTargets(args),
                    resolveRuntimeIdentity: ({entity}) => {
                        const entry = [...this.#live].find(record => record.entity.deref() === entity)
                        return entry ? SemanticIdentity.instance(entry.runtimeId) : null
                    },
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

    #validateDiscovery(discovery) {
        this.#assertObject(discovery, "semantic discovery policy")
        if (Object.keys(discovery).some(key => !["read", "structure"].includes(key))) throw new Error("Registry | unknown discovery operation")
        for (const policy of Object.values(discovery)) this.#normalizeAccess({instantiate: policy})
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

    #rejectModule(metadata, reason, diagnostics, domainsById, moduleRegistry) {
        const node = domainsById.get(metadata?.domain)
        if (!metadata || !node?.modules.has(metadata.className)) return
        node.modules.delete(metadata.className)
        moduleRegistry.delete(metadata.id)
        diagnostics.push(Object.freeze({
            status: "unavailable",
            domain: metadata.domain,
            entity: metadata.id,
            source: metadata.url ?? metadata.path ?? null,
            reason,
            dependencyImpact: "This component is unavailable; dependent declarations require independent validation."
        }))
        console.error(`Registry | component rejected [${metadata.id}]`, reason)
    }

    #recordKnowledgeDiagnostic(node, entity, source, reason, diagnostics) {
        node.knowledgeStatus.complete = false
        const diagnostic = Object.freeze({
            status: "incomplete",
            domain: node.id,
            entity,
            source: source ?? node.domainModelUrl ?? null,
            reason,
            dependencyImpact: "Semantic knowledge depending on this declaration is unavailable."
        })
        node.knowledgeStatus.diagnostics.push(diagnostic)
        diagnostics.push(diagnostic)
        console.error(`Registry | incomplete knowledge [${node.id}:${entity}]`, reason)
    }

    #replaceDomainSemantics(node, replacement) {
        const semantics = {...(node.semanticMetadata.semantics ?? {}), ...replacement}
        node.semanticMetadata = Object.freeze({...node.semanticMetadata, semantics: this.#snapshotDeclaration(semantics, node.id + ".semantics")})
    }

    #rejectConcept(node, name, reason, source, diagnostics) {
        const concepts = {...(node.semanticMetadata.knowledge?.concepts ?? {})}
        if (!Object.hasOwn(concepts, name)) return
        delete concepts[name]
        const knowledge = {...node.semanticMetadata.knowledge, concepts}
        node.semanticMetadata = Object.freeze({...node.semanticMetadata,
            knowledge: this.#snapshotDeclaration(knowledge, node.id + ".knowledge")})
        this.#recordKnowledgeDiagnostic(node, node.id + ":" + name,
            source ?? node.conceptSources?.get(name), reason, diagnostics)
    }

    #removeCompositionMember(metadata, memberName, layer) {
        const removeMember = (composition, subscriptions) => ({
            composition: Object.fromEntries(Object.entries(composition ?? {}).filter(([name]) => name !== memberName)),
            subscriptions: Object.fromEntries(Object.entries(subscriptions ?? {}).filter(([, entry]) =>
                entry.target?.composition !== memberName))
        })
        if (layer === null && metadata.entityDeclaration?.layer?.composition) {
            const current = metadata.entityDeclaration
            const filtered = removeMember(current.layer.composition, current.layer.subscriptions)
            metadata.entityDeclaration = this.#snapshotDeclaration({
                ...current,
                layer: {...current.layer, ...filtered}
            }, metadata.id + ".entityDeclaration")
        }
        const declarations = {}
        for (const [name, declaration] of Object.entries(metadata.declarations)) {
            if (layer !== null && name !== layer) {
                declarations[name] = declaration
                continue
            }
            const behavior = declaration.targetBehavior
            if (!behavior?.composition) {
                declarations[name] = declaration
                continue
            }
            const filtered = removeMember(behavior.composition, behavior.subscriptions)
            declarations[name] = this.#snapshotDeclaration({
                ...declaration,
                targetBehavior: {...behavior, ...filtered}
            }, metadata.id + "/" + name)
        }
        metadata.declarations = Object.freeze(declarations)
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
        const registrationDiagnostics = []
        await this.#registerDomain(kuinuModel, "kuinu", moduleRegistry, domainsById, kuinuUrl, null, registrationDiagnostics)
        for (const [name, domain] of Object.entries(userModel)) {
            await this.#registerDomain(domain, `kuinu.${name}`, moduleRegistry, domainsById, userUrl, domainsById.get("kuinu"), registrationDiagnostics)
        }
        if (userUrl) {
            for (const metadata of moduleRegistry.values()) {
                for (const policy of Object.values(metadata.access)) {
                    if (policy?.scope === "explicit" && policy.domains.some(id => !domainsById.has(id))) {
                        this.#rejectModule(metadata, "unknown explicit access domain", registrationDiagnostics, domainsById, moduleRegistry)
                    }
                }
            }
        }
        
        if (userUrl) {
            const validateConcept = reference => {
                const {domain, name} = SemanticIdentity.conceptReference(reference)
                const concepts = domainsById.get(domain)?.semanticMetadata.knowledge?.concepts ?? {}
                if (!Object.hasOwn(concepts, name)) throw new Error("Registry | unknown semantic concept: " + reference)
            }
            // Validate ownership against the complete registered class catalog.
            // This is a declaration check, not runtime component instantiation.
            for (const metadata of [...moduleRegistry.values()]) {
                for (const declaration of Object.values(metadata.declarations)) {
                    for (const targetId of declaration.ownership?.children ?? []) {
                        const target = moduleRegistry.get(targetId)
                        const type = target?.module[target.className]?.type
                        if (!["Workspace", "Orchestrator", "interactionComponent"].includes(type)) {
                            this.#rejectModule(metadata, "invalid declared ownership target [" + targetId + "]",
                                registrationDiagnostics, domainsById, moduleRegistry)
                            break
                        }
                    }
                    if (!moduleRegistry.has(metadata.id)) break
                }
            }
            for (const node of domainsById.values()) {
                const {semantics, knowledge} = node.semanticMetadata
                if (knowledge && Object.hasOwn(knowledge, "concepts")) {
                    this.#assertObject(knowledge.concepts, "knowledge concepts")
                }
                if (semantics && Object.hasOwn(semantics, "knowledgeImports")) {
                    if (!Array.isArray(semantics.knowledgeImports)) {
                        this.#recordKnowledgeDiagnostic(node, "knowledgeImports", node.domainModelUrl,
                            "invalid knowledge imports", registrationDiagnostics)
                        this.#replaceDomainSemantics(node, {knowledgeImports: []})
                    } else {
                        const validImports = []
                        for (const imported of semantics.knowledgeImports) {
                            try {
                                SemanticIdentity.domain(imported)
                                if (!domainsById.has(imported)) throw new Error("unknown knowledge import: " + imported)
                                validImports.push(imported)
                            } catch (error) {
                                this.#recordKnowledgeDiagnostic(node, "knowledgeImports", node.domainModelUrl,
                                    error.message, registrationDiagnostics)
                            }
                        }
                        if (validImports.length !== semantics.knowledgeImports.length) this.#replaceDomainSemantics(node, {knowledgeImports: validImports})
                    }
                }
                if (semantics && Object.hasOwn(semantics, "capabilities")) {
                    const validCapabilities = {}
                    for (const [name, capability] of Object.entries(semantics.capabilities)) {
                        try {
                            SemanticIdentity.domainCapability(node.id, name)
                            this.#assertObject(capability, "domain capability")
                            if (Object.hasOwn(capability, "concept")) validateConcept(capability.concept)
                            const provider = capability.provider
                            this.#assertObject(provider, "capability provider")
                            const metadata = moduleRegistry.get(provider.class)
                            const declaration = metadata?.declarations[provider.layer]
                            const target = declaration?.semantics?.capabilities
                            if (!target || typeof provider.capability !== "string" ||
                                !Object.hasOwn(target, provider.capability)) {
                                throw new Error("unknown capability provider: " + node.id + ":" + name)
                            }
                            validCapabilities[name] = capability
                        } catch (error) {
                            this.#recordKnowledgeDiagnostic(node, name, node.domainModelUrl,
                                "domain capability unavailable: " + error.message, registrationDiagnostics)
                        }
                    }
                    if (Object.keys(validCapabilities).length !== Object.keys(semantics.capabilities).length) {
                        this.#replaceDomainSemantics(node, {capabilities: validCapabilities})
                    }
                }
            }
        }
        // Validate explicit identities only after all concepts and classes are known.
        // A bad declaration is quarantined with its own registration, not the catalog.
        const entityCandidates = []
        for (const node of domainsById.values()) {
            for (const [name, concept] of Object.entries(node.semanticMetadata.knowledge?.concepts ?? {})) {
                if (!Object.hasOwn(concept, "identity")) continue
                try {
                    EntityDeclaration.validate(concept, {concept: true})
                    if (concept.identity.id !== name) throw new Error("concept identity does not match registration")
                } catch (error) {
                    this.#rejectConcept(node, name, error.message, undefined, registrationDiagnostics)
                    continue
                }
                const registration = node.id + ":" + name
                entityCandidates.push({id: concept.identity.id, source: registration, declaration: concept,
                    registrations: [registration], domain: node.id, node, conceptName: name})
            }
        }
        for (const metadata of [...moduleRegistry.values()]) {
            const componentClass = metadata.module[metadata.className]
            const descriptor = Object.getOwnPropertyDescriptor(componentClass, "declaration")
            if (!descriptor?.value || !Object.hasOwn(descriptor.value, "identity")) continue
            try {
                const declaration = this.#snapshotDeclaration(descriptor.value, metadata.id)
                EntityDeclaration.validate(declaration)
                entityCandidates.push({id: declaration.identity.id, source: componentClass, declaration,
                    registrations: [metadata.id], domain: metadata.domain, metadata})
                metadata.entityDeclaration = declaration
            } catch (error) {
                this.#rejectModule(metadata, "invalid entity declaration: " + error.message,
                    registrationDiagnostics, domainsById, moduleRegistry)
            }
        }
        const candidatesById = new Map()
        for (const candidate of entityCandidates) {
            if (!candidatesById.has(candidate.id)) candidatesById.set(candidate.id, [])
            candidatesById.get(candidate.id).push(candidate)
        }
        const rejectedEntities = new Set()
        const entities = new Map()
        for (const [id, candidates] of candidatesById) {
            if (candidates.every(candidate => candidate.source === candidates[0].source)) {
                entities.set(id, {...candidates[0], registrations: candidates.flatMap(candidate => candidate.registrations)})
                continue
            }
            rejectedEntities.add(id)
            for (const candidate of candidates) {
                const reason = "duplicate entity identity: " + id
                if (candidate.node) this.#rejectConcept(candidate.node, candidate.conceptName, reason,
                    undefined, registrationDiagnostics)
                else this.#rejectModule(candidate.metadata, reason, registrationDiagnostics, domainsById, moduleRegistry)
            }
        }
        const foundationalRelations = new Set([
            "contains","represents","produces","requires","hasIngredient","uses","refersTo",
            "associatedWith","instanceOf","inverseOf","bakes","bakedBy","consumes","fedBy","feeds"
        ])
        let changed = true
        while (changed) {
            changed = false
            const pendingEntities = []
            for (const candidate of [...entities.values()]) {
                let reason, pendingReason
                for (const [relation, targets] of Object.entries(candidate.declaration.relations ?? {})) {
                    const relationMatches = [...entities.values()].filter(entry =>
                        entry.declaration.identity.type === "Concept" &&
                        (entry.id === relation || entry.registrations.some(registration => registration.endsWith(":" + relation))))
                    if (relationMatches.length !== 1 && !foundationalRelations.has(relation)) {
                        reason = "unknown or ambiguous relationship type: " + relation
                        break
                    }
                    for (const target of targets) {
                        const matches = target.includes(":")
                            ? [...entities.values()].filter(entry => entry.registrations.includes(target))
                            : entities.has(target) ? [entities.get(target)] : []
                        if (matches.length !== 1) {
                            const failure = "missing, ambiguous or rejected relationship target: " + relation + " -> " + target
                            if (!userUrl && !candidate.node && target.includes(":") &&
                                !domainsById.has(target.split(":")[0])) {
                                pendingReason ??= failure
                                continue
                            }
                            reason = failure
                            break
                        }
                    }
                    if (reason) break
                }
                if (!reason && !pendingReason) continue
                if (!reason) {
                    pendingEntities.push({candidate, reason: pendingReason})
                    continue
                }
                entities.delete(candidate.id)
                changed = true
                rejectedEntities.add(candidate.id)
                if (candidate.node) this.#rejectConcept(candidate.node, candidate.conceptName, reason,
                    undefined, registrationDiagnostics)
                else this.#rejectModule(candidate.metadata, reason, registrationDiagnostics, domainsById, moduleRegistry)
            }
            if (!changed && pendingEntities.length) {
                for (const {candidate, reason} of pendingEntities) {
                    entities.delete(candidate.id)
                    for (const registration of candidate.registrations) {
                        const metadata = moduleRegistry.get(registration)
                        this.#recordKnowledgeDiagnostic(domainsById.get(metadata.domain), registration,
                            metadata.url, reason, registrationDiagnostics)
                    }
                }
                changed = true
            }
        }
        // Rejecting a relationship target invalidates only its declaring entity.
        // Descriptive knowledge imports and semantic annotations remain non-executable.
        for (const metadata of [...moduleRegistry.values()]) {
            const componentClass = metadata.module[metadata.className]
            const descriptor = Object.getOwnPropertyDescriptor(componentClass, "declaration")
            if (descriptor?.value && Object.hasOwn(descriptor.value, "identity") &&
                rejectedEntities.has(descriptor.value.identity.id)) {
                this.#rejectModule(metadata, "entity identity or relationship was rejected",
                    registrationDiagnostics, domainsById, moduleRegistry)
            }
        }
        for (const node of domainsById.values()) {
            const semantics = node.semanticMetadata.semantics
            if (semantics?.capabilities) {
                    const validCapabilities = {}
                    for (const [name, capability] of Object.entries(semantics.capabilities)) {
                        try {
                            if (Object.hasOwn(capability, "concept")) validateConcept(capability.concept)
                            const provider = capability.provider
                            const metadata = moduleRegistry.get(provider?.class)
                            const target = metadata?.declarations[provider?.layer]?.semantics?.capabilities
                            if (!target || !Object.hasOwn(target, provider.capability)) {
                                throw new Error("capability provider is unavailable")
                            }
                            validCapabilities[name] = capability
                        } catch (error) {
                            this.#recordKnowledgeDiagnostic(node, name, node.domainModelUrl,
                                "domain capability unavailable: " + error.message, registrationDiagnostics)
                        }
                    }
                    if (Object.keys(validCapabilities).length !== Object.keys(semantics.capabilities).length) {
                        this.#replaceDomainSemantics(node, {capabilities: validCapabilities})
                    }
            }
            for (const metadata of node.modules.values()) {
                    for (const declaration of Object.values(metadata.declarations)) {
                        for (const reference of declaration.semantics?.concepts ?? []) {
                            try { validateConcept(reference) }
                            catch (error) {
                                this.#recordKnowledgeDiagnostic(node, metadata.id, metadata.url,
                                    "incomplete descriptive knowledge reference [" + reference + "]: " + error.message,
                                    registrationDiagnostics)
                            }
                        }
                    }
            }
        }
        const compositionEntities = new Map([...entities.values()]
            .flatMap(entry => entry.registrations.map(registration => [registration, entry])))
        const checkComposition = (metadata, composition, layer) => {
            if (!composition) return true
            for (const [memberName, member] of Object.entries(composition)) {
                const candidate = entities.get(member.entity)
                const targetRegistration = candidate?.registrations.length === 1 ? candidate.registrations[0] : null
                const target = targetRegistration ? moduleRegistry.get(targetRegistration) : null
                const ownerType = metadata.module[metadata.className]?.type
                const targetType = target?.module[target.className]?.type
                if (target && this.#compositionAllowed(ownerType, targetType)) continue
                let minimum = 1
                try { minimum = CompositionDeclaration.bounds(member.cardinality).min } catch {}
                if (minimum === 0) {
                    this.#removeCompositionMember(metadata, memberName, layer)
                    registrationDiagnostics.push(Object.freeze({
                        status: "incomplete", domain: metadata.domain, entity: metadata.id,
                        source: metadata.url, reason: "optional composition participant unavailable: " + member.entity,
                        dependencyImpact: "The optional composition relationship was rejected; the owner remains operational."
                    }))
                    continue
                }
                this.#rejectModule(metadata, "mandatory composition participant unavailable: " + member.entity,
                    registrationDiagnostics, domainsById, moduleRegistry)
                return false
            }
            return true
        }
        for (const metadata of [...moduleRegistry.values()]) {
            const entityComposition = metadata.entityDeclaration?.layer?.composition
            if (!checkComposition(metadata, entityComposition, null)) continue
            for (const [layer, declaration] of Object.entries(metadata.declarations)) {
                if (!checkComposition(metadata, declaration.targetBehavior?.composition, layer)) break
            }
        }
        for (const metadata of moduleRegistry.values()) {
            const compositions = [
                metadata.entityDeclaration?.layer?.composition,
                ...Object.values(metadata.declarations).map(declaration => declaration.targetBehavior?.composition)
            ].filter(Boolean)
            const compositionChildren = compositions.flatMap(composition =>
                Object.values(composition).map(member => {
                    const entity = compositionEntities.get(member.entity)
                    return entity?.registrations.length === 1 ? entity.registrations[0] : null
                }).filter(Boolean))
            const ownershipChildren = Object.values(metadata.declarations)
                .flatMap(declaration => declaration.ownership?.children ?? [])
            metadata.compositionChildren = Object.freeze([...new Set([...compositionChildren, ...ownershipChildren])])
        }
        const projectDomain = (domain, domainId) => {
            const projected = {}
            const node = domainsById.get(domainId)
            for (const [key, value] of Object.entries(domain)) {
                if (Object.hasOwn(this.#categoryTypes, key)) {
                    projected[key] = Object.fromEntries(Object.entries(value ?? {}).filter(([name]) =>
                        moduleRegistry.has(domainId + "." + name)))
                } else if (key === "domains") {
                    projected.domains = Object.fromEntries(Object.entries(value ?? {}).map(([name, child]) =>
                        [name, projectDomain(child, domainId + "." + name)]))
                } else if (["semantics", "knowledge", "discovery"].includes(key)) {
                    projected[key] = node?.semanticMetadata[key] ?? {}
                } else {
                    projected[key] = value
                }
            }
            return projected
        }
        const registeredDomainModel = {kuinu: projectDomain(domainModel.kuinu, "kuinu")}
        this.#entityCatalog = entities
        this.#domainModel = registeredDomainModel
        this.#moduleRegistry = moduleRegistry
        this.#domainsById = domainsById
        this.#registrationDiagnostics = registrationDiagnostics
        this.#semanticRevision++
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
        const common = ["layer", "semantics", "ownership"]
        const sectionsByType = {
            interactionComponent: ["dataContract", "dataModel", "intentContract", "intentMapping", "composition", "subscriptions", "exposure", "presentationContract", "presentation", "settingsContract", "serviceContract", "stateMachine"],
            orchestrator: ["dataContract", "dataModel", "intentContract", "intentMapping", "composition", "subscriptions", "exposure", "presentationContract", "presentation", "settingsContract", "serviceContract", "stateMachine"],
            api: ["serviceContract", "intentContract"],
            workspace: ["dataContract", "dataModel", "intentContract", "intentMapping", "composition", "subscriptions", "exposure", "presentationContract", "presentation", "settingsContract", "serviceContract", "stateMachine"]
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
            if (key === "layer" || key === "targetBehavior") continue
            if (sections && ![...common, ...sections].includes(key)) fail("unsupported section: " + key)
            if (!sections && ![...common, ...new Set(Object.values(sectionsByType).flat())].includes(key)) fail("unknown section: " + key)
            assertRecord(value, key)
        }
        if (declaration.ownership) {
            assertKeys(declaration.ownership, ["children"], "ownership")
            const children = declaration.ownership.children
            if (!Array.isArray(children) || children.length > 250 ||
                children.some(id => typeof id !== "string" ||
                    !/^kuinu(?:[.][A-Za-z_$][A-Za-z0-9_$]*)+$/.test(id)) ||
                new Set(children).size !== children.length) fail("invalid ownership children")
        }
        if (declaration.semantics) {
            const semantics = declaration.semantics
            if (Object.hasOwn(semantics, "concepts") &&
                (!Array.isArray(semantics.concepts) || semantics.concepts.some(id =>
                    typeof id !== "string" || !/^kuinu(?:\.[^.:\s]+)*:[^.:\s]+$/.test(id)))) fail("invalid semantic concept reference")
            if (Object.hasOwn(semantics, "capabilities")) {
                assertEntries(semantics.capabilities, "semantics.capabilities")
                for (const capability of Object.values(semantics.capabilities)) {
                    if (Object.hasOwn(capability, "discovery")) this.#validateDiscovery(capability.discovery)
                    if (typeof capability.intent !== "string" ||
                        !Object.hasOwn(declaration.intentContract?.inbound ?? {}, capability.intent)) fail("semantic capability requires an existing inbound intent")
                }
            }
            if (Object.hasOwn(semantics, "contextual")) {
                assertEntries(semantics.contextual, "semantics.contextual")
                for (const field of Object.values(semantics.contextual)) {
                    if (field.source === "input") {
                        if (typeof field.name !== "string" ||
                            !["value", "binding"].some(mode => Object.hasOwn(declaration.dataContract?.input?.[mode] ?? {}, field.name))) fail("unknown contextual input")
                    } else if (field.source === "setting") {
                        if (typeof field.name !== "string" || !Object.hasOwn(declaration.settingsContract ?? {}, field.name)) fail("unknown contextual setting")
                    } else fail("unsupported contextual semantic source")
                }
            }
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
            if (modalities !== undefined && (!Array.isArray(modalities) || !modalities.length ||
                modalities.some(modality => typeof modality !== "string" || !modality.trim()) ||
                new Set(modalities).size !== modalities.length)) fail("invalid presentation modalities")
        }
        if (declaration.presentation) {
            assertRecord(declaration.presentation, "presentation")
            for (const [name, presentation] of Object.entries(declaration.presentation)) {
                assertKeys(presentation, ["component", "workspace", "target", "intent", "policy", "priority", "reveal"], "presentation." + name)
                if (typeof presentation.component !== "string" || typeof presentation.workspace !== "string" ||
                    typeof presentation.target !== "string" || typeof presentation.intent !== "string") fail("invalid presentation." + name)
                if (presentation.component === presentation.workspace) fail("cyclic presentation workspace relationship")
                if (!["present", "withdraw", "show", "hide"].includes(presentation.intent)) fail("invalid presentation intent")
                if (presentation.policy !== undefined && !["coexist", "replace", "stay"].includes(String(presentation.policy).toLowerCase())) fail("invalid presentation policy")
            }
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
            if (declaration && Object.hasOwn(declaration, "identity")) {
                EntityDeclaration.validate(declaration)
                if (Object.hasOwn(declaration, "layer")) {
                    if (!["InteractionComponent", "Orchestrator", "API", "Workspace"].includes(declaration.identity.type)) throw new Error("Registry | unsupported target executable type")
                    const layer = declaration.identity.id
                    if (layers.has(layer)) throw new Error("Registry | duplicate declaration layer: " + layer)
                    const normalized = LayerDeclaration.normalize(declaration.layer, {
                        component: declaringClass.name, layer,
                        entityType: declaration.identity.type
                    })
                    const hasCompositionDeclaration = Object.hasOwn(declaration.layer, "composition")
                    const {stateMachine, intentMapping, dataModel, composition, subscriptions, ...contracts} = normalized
                    const entityContracts = declaration.identity.type === "API"
                        ? Object.fromEntries(Object.entries(contracts).filter(([key]) =>
                            ["intentContract", "serviceContract", "ownership"].includes(key)))
                        : contracts
                    if (declaration.identity.type === "API" && entityContracts.intentContract) {
                        entityContracts.intentContract = {
                            outbound: entityContracts.intentContract.outbound ?? {}
                        }
                    }
                    try {
                        CompositionDeclaration.validate(composition, subscriptions)
                    } catch (error) {
                        throw new Error(`Registry | declaration [${declaringClass.name}/${layer}]: ${error.message}`)
                    }
                    layers.set(layer, Object.freeze({...entityContracts, layer, semantics: declaration.semantics ?? {}, targetBehavior: Object.freeze({
                        stateMachine, intentMapping, dataModel,
                        composition: hasCompositionDeclaration ? composition : undefined,
                        subscriptions
                    })}))
                }
                continue
            }
            const layer = declaration?.layer
            if (!declaration || Array.isArray(declaration) || typeof layer !== "string" || !layer.trim()) {
                throw new Error("Registry | missing declaration layer: " + declaringClass.name)
            }
            if (layers.has(layer)) throw new Error("Registry | duplicate declaration layer: " + layer)
            layers.set(layer, declaration)
        }
        const resolved = LayerDeclaration.resolveReferences(layers, {component: componentClass.name})
        const declarations = Object.freeze(Object.fromEntries(resolved))
        this.#declarationsByClass.set(componentClass, declarations)
        return declarations
    }

    async #registerDomain(domain, domainId, moduleRegistry, domainsById, domainModelUrl, parent, registrationDiagnostics) {
        this.#assertObject(domain, `domain [${domainId}]`)
        const semanticMetadata = {}
        const knowledgeErrors = []
        const conceptSources = new Map()
        for (const section of ["semantics", "knowledge", "discovery"]) {
            if (!Object.hasOwn(domain, section)) continue
            this.#assertObject(domain[section], domainId + "." + section)
            if (section === "discovery") this.#validateDiscovery(domain[section])
            if (section === "semantics") {
                for (const capability of Object.values(domain[section].capabilities ?? {})) {
                    if (capability && Object.hasOwn(capability, "discovery")) this.#validateDiscovery(capability.discovery)
                }
            }
            let metadata = domain[section]
            if (section === "knowledge" && Object.hasOwn(metadata, "concepts")) {
                this.#assertObject(metadata.concepts, "knowledge concepts")
                const conceptEntries = Object.entries(metadata.concepts)
                const results = await Promise.allSettled(conceptEntries.map(async ([name, concept]) => {
                    this.#assertObject(concept, "knowledge concept")
                    SemanticIdentity.concept(domainId, name)
                    if (!Object.hasOwn(concept, "path")) {
                        if (Object.hasOwn(concept, "identity")) {
                            EntityDeclaration.validate(concept, {concept: true})
                            if (concept.identity.id !== name) throw new Error("Registry | concept identity does not match registration")
                        }
                        return [name, this.#snapshotDeclaration(concept, domainId + ":" + name), domainModelUrl]
                    }
                    if (Object.keys(concept).length !== 1 || typeof concept.path !== "string" || !concept.path.trim()) {
                        throw new Error("Registry | invalid concept file reference: " + domainId + ":" + name)
                    }
                    const url = new URL(concept.path, domainModelUrl)
                    const response = await fetch(url.href)
                    if (!response.ok) throw new Error("Registry | unable to load concept: " + domainId + ":" + name)
                    const declaration = await response.json()
                    this.#assertObject(declaration, "knowledge concept file")
                    if (Object.hasOwn(declaration, "path")) throw new Error("Registry | nested concept file reference")
                    if (Object.hasOwn(declaration, "identity")) {
                        EntityDeclaration.validate(declaration, {concept: true})
                        if (declaration.identity.id !== name) throw new Error("Registry | concept identity does not match registration")
                    }
                    return [name, this.#snapshotDeclaration(declaration, domainId + ":" + name), url.href]
                }))
                const concepts = []
                for (let index = 0; index < results.length; index++) {
                    const result = results[index]
                    if (result.status === "fulfilled") {
                        concepts.push([result.value[0], result.value[1]])
                        conceptSources.set(result.value[0], result.value[2])
                    }
                    else knowledgeErrors.push({
                        entity: domainId + ":" + conceptEntries[index][0],
                        source: conceptEntries[index][1]?.path
                            ? new URL(conceptEntries[index][1].path, domainModelUrl).href
                            : domainModelUrl,
                        reason: result.reason?.message ?? String(result.reason)
                    })
                }
                metadata = {...metadata, concepts: Object.fromEntries(concepts)}
            }
            semanticMetadata[section] = this.#snapshotDeclaration(metadata, domainId + "." + section)
        }
        const node = {id: domainId, parent, domains: new Map(), modules: new Map(),
            semanticMetadata: Object.freeze(semanticMetadata), domainModelUrl,
            conceptSources,
            knowledgeStatus: {complete: knowledgeErrors.length === 0, diagnostics: []}}
        domainsById.set(domainId, node)
        if (parent) parent.domains.set(domainId, node)
        for (const failure of knowledgeErrors) {
            this.#recordKnowledgeDiagnostic(node, failure.entity, failure.source, failure.reason, registrationDiagnostics)
        }
        for (const category of Object.keys(domain)) {
            if (!["domains", "semantics", "knowledge", "discovery"].includes(category) && !Object.hasOwn(this.#categoryTypes, category)) {
                throw new Error(`Registry | unknown category [${domainId}.${category}]`)
            }
        }
        for (const [category, type] of Object.entries(this.#categoryTypes)) {
            const modules = domain[category] ?? {}
            this.#assertObject(modules, `category [${domainId}.${category}]`)
            for (const [className, metadata] of Object.entries(modules)) {
                const id = `${domainId}.${className}`
                let moduleUrl
                try {
                    if (!className || className.includes(".") || moduleRegistry.has(id)) {
                        throw new Error("invalid or duplicate module")
                    }
                    this.#assertObject(metadata, `module [${id}]`)
                    if (typeof metadata.path !== "string" || !metadata.path.trim()) {
                        throw new Error("missing module path")
                    }
                    if (Object.hasOwn(metadata, "discovery")) this.#validateDiscovery(metadata.discovery)
                    const access = this.#normalizeAccess(Object.hasOwn(metadata, "access") ? metadata.access : {})
                    moduleUrl = new URL(metadata.path, domainModelUrl).href
                    const existing = this.#moduleRegistry.get(id)
                    const module = existing?.url === moduleUrl
                        ? existing.module
                        : await import(moduleUrl)
                    if (typeof module[className] !== "function") {
                        throw new Error("class export not found: " + className)
                    }
                    const declarations = this.#resolveDeclarations(module[className])
                    if (["interactionComponent", "orchestrator", "api"].includes(type) && !Object.keys(declarations).length) {
                        throw new Error("missing class declaration")
                    }
                    for (const declaration of Object.values(declarations)) {
                        this.#validateDeclaration(declaration, type, id)
                    }
                    const registered = {id, className, domain: domainId, type, access,
                        discovery: metadata.discovery ? this.#snapshotDeclaration(metadata.discovery, id + '.discovery') : undefined,
                        path: metadata.path, url: moduleUrl, module, declarations}
                    moduleRegistry.set(id, registered)
                    node.modules.set(className, registered)
                } catch (error) {
                    const diagnostic = Object.freeze({
                        status: "unavailable",
                        domain: domainId,
                        entity: id,
                        source: moduleUrl ?? metadata?.path ?? domainModelUrl,
                        reason: error.message,
                        dependencyImpact: "This component was not registered; mandatory dependants are validated separately."
                    })
                    registrationDiagnostics.push(diagnostic)
                    console.error(`Registry | component rejected [${id}]`, error)
                }
            }
        }
        const subDomains = domain.domains ?? {}
        this.#assertObject(subDomains, `subdomains of [${domainId}]`)
        for (const [name, subDomain] of Object.entries(subDomains)) {
            if (!name || name.includes(".") || /\s/.test(name)) {
                throw new Error(`Registry | invalid domain name [${name}]`)
            }
            await this.#registerDomain(subDomain, `${domainId}.${name}`, moduleRegistry, domainsById, domainModelUrl, node, registrationDiagnostics)
        }
    }

    // Trusted infrastructure snapshot only; never expose directly to discovery consumers.
    #semanticSnapshot() {
        return Object.freeze({
            revision: this.#semanticRevision,
            entities: Object.freeze([...this.#entityCatalog.values()].map(entry => Object.freeze({
                entityId: entry.declaration.identity.id,
                entityType: entry.declaration.identity.type,
                domain: entry.domain ?? null,
                declaration: entry.declaration,
                registrations: Object.freeze([...entry.registrations])
            }))),
            domains: Object.freeze([...this.#domainsById.values()].map(node => Object.freeze({
                id: node.id, parent: node.parent?.id ?? null,
                metadata: node.semanticMetadata ?? Object.freeze({}),
                knowledgeStatus: Object.freeze({
                    complete: node.knowledgeStatus?.complete ?? true,
                    diagnostics: Object.freeze([...(node.knowledgeStatus?.diagnostics ?? [])])
                }),
                source: node.domainModelUrl ?? null
            }))),
            registrationDiagnostics: Object.freeze([...this.#registrationDiagnostics]),
            classes: Object.freeze([...this.#moduleRegistry.values()].map(metadata => Object.freeze({
                id: metadata.id, domain: metadata.domain, type: metadata.type,
                componentType: ({
                    Orchestrator: "orchestrator",
                    interactionComponent: "interactionComponent",
                    Workspace: "workspace",
                    API: "api"
                })[metadata.module[metadata.className]?.type] ?? null,
                declarations: metadata.declarations,
                entityDeclaration: metadata.entityDeclaration ?? null
            }))),
            instances: Object.freeze([...this.#live].flatMap(entry => {
                const entity = entry.entity.deref()
                const owner = entry.owner.deref()
                if (!entity || !owner) return []
                return [Object.freeze({
                    id: entry.runtimeId, name: entry.instanceId, classId: entry.id, layer: entry.layer ?? null,
                    domain: entry.domain, ownerId: this.#identities.get(owner)?.runtimeId ?? null,
                    lifecycle: this.#instanceLifecycle?.state(entity) ?? null
                })]
            }))
        })
    }

    #buildDomainTree() {
        if (!this.#domainModel.kuinu) return {}
        const instancesByModule = new Map()
        for (const entry of this.#live) {
            const entity = entry.entity.deref()
            const owner = entry.owner.deref()
            if (!entity || !owner) continue
            if (!instancesByModule.has(entry.id)) instancesByModule.set(entry.id, [])
            instancesByModule.get(entry.id).push(Object.freeze({
                id: entry.instanceId,
                runtimeId: entry.runtimeId,
                ownerId: owner.id,
                ownerRuntimeId: this.#identities.get(owner)?.runtimeId,
                domain: entry.domain,
                layer: entry.layer,
                type: entity.constructor.type,
                class: entity.constructor.name
            }))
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

    #createSubclass(BaseClass, className) {
        
        if (!BaseClass) {
            console.error(`Registry | create class instance of ${className} requested, but no such class registered`)
            return
        }
        return class extends BaseClass {
            static _className = className
        };
    }    

    #compositionAllowed(ownerType, targetType) {
        const allowed = ownerType === "Orchestrator" ?
            new Set(["Orchestrator", "interactionComponent", "API", "Workspace"]) :
            ownerType === "interactionComponent" ?
            new Set(["interactionComponent"]) : new Set()
        return allowed.has(targetType)
    }

    #reserveComposition({owner, member, layer}) {
        this.#instanceLifecycle.assertAlive(owner)
        const metadata = this.#moduleRegistry.get(this.#identities.get(owner)?.id)
        let composition
        let subscriptions
        if (layer !== undefined) {
            const declaration = metadata?.declarations?.[layer]
            composition = declaration?.targetBehavior?.composition
            subscriptions = declaration?.targetBehavior?.subscriptions
        } else {
            const declaration = Object.values(metadata?.declarations ?? {}).find(candidate =>
                candidate?.targetBehavior?.composition)
            composition = metadata?.entityDeclaration?.layer?.composition ?? declaration?.targetBehavior?.composition
            subscriptions = metadata?.entityDeclaration?.layer?.subscriptions ?? declaration?.targetBehavior?.subscriptions
        }
        if (!composition) throw new Error("Registry | owner has no declared composition")
        const reservations = this.#compositionReservations.get(owner) ?? new Map()
        const plan = CompositionDeclaration.plan({
            composition, member,
            subscriptions: subscriptions ?? {},
            registrations: [...this.#moduleRegistry.values()].flatMap(entry => entry.entityDeclaration ?
                [{entity: entry.entityDeclaration.identity.id, id: entry.id}] : []),
            liveCount: [...(this.#ownedInstances.get(owner) ?? [])].filter(child =>
                this.#identities.get(child)?.compositionMember === member).length,
            pendingCount: [...reservations.values()].filter(value => value.member === member).length
        })
        const target = this.#moduleRegistry.get(plan.registration.id)
        if (!this.#getModule({className: target.className, domain: target.domain, requestor: owner})) throw new Error("Registry | composition access denied")
        const type = target.module[target.className].type
        const ownerType = metadata.module[metadata.className]?.type
        if (!this.#compositionAllowed(ownerType, type)) throw new Error("Registry | unsupported named factory type")
        const token = crypto.randomUUID()
        reservations.set(token, {member, registration: target.id})
        this.#compositionReservations.set(owner, reservations)
        return {token, className: target.className, domain: target.domain, type,
            outbound: [...new Set(plan.subscriptions.flatMap(entry =>
                entry.outbound ?? (entry.direction === "outbound" ? entry.intents : []) ?? []))]}
    }

    #registerLive({entity, owner, moduleId, layer, compositionToken, context}) {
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
        // Enforce explicit composition at the authoritative ownership boundary.
        // Legacy owners without a composition declaration retain their existing behavior.
        const ownerMetadata = this.#moduleRegistry.get(this.#identities.get(owner)?.id)
        let composition = ownerMetadata?.entityDeclaration?.layer?.composition
        let subscriptions = ownerMetadata?.entityDeclaration?.layer?.subscriptions ?? {}
        if (layer !== undefined) {
            composition = ownerMetadata?.declarations?.[layer]?.targetBehavior?.composition
            subscriptions = ownerMetadata?.declarations?.[layer]?.targetBehavior?.subscriptions ?? {}
        }
        const targetMetadata = this.#moduleRegistry.get(id)
        const targetType = targetMetadata?.module[targetMetadata.className]?.type
        const isFabElement = targetType === "FabElement"
        let compositionMember
        if (composition !== undefined && !isFabElement) {
            CompositionDeclaration.validate(composition, subscriptions)
            const reservations = this.#compositionReservations.get(owner)
            const reservation = reservations?.get(compositionToken)
            if (!reservation || reservation.registration !== id) throw new Error("Registry | valid composition reservation required")
            compositionMember = reservation.member
            const liveCount = [...(this.#ownedInstances.get(owner) ?? [])].filter(child =>
                this.#identities.get(child)?.compositionMember === compositionMember).length
            CompositionDeclaration.plan({
                composition, subscriptions, member: compositionMember, liveCount,
                pendingCount: [...reservations.entries()].filter(([token, value]) => token !== compositionToken && value.member === compositionMember).length,
                registrations: [...this.#moduleRegistry.values()].flatMap(metadata =>
                    metadata.entityDeclaration ? [{entity: metadata.entityDeclaration.identity.id, id: metadata.id}] : [])
            })
        }
        const instanceId = entity.id
        if (typeof instanceId !== "string" || !instanceId.trim()) throw new Error("Registry | instance id required")
        if (layer !== undefined && (typeof layer !== "string" || !layer.trim())) throw new Error("Registry | invalid instance layer")
        for (const existing of this.#live) {
            if (!existing.entity.deref()) {
                if (this.#live.delete(existing)) this.#semanticRevision++
                continue
            }
            if (existing.owner.deref() === owner && existing.domain === domain && existing.layer === layer && existing.instanceId === instanceId) {
                throw new Error(`Registry | duplicate scoped instance id: ${domain}/${layer ?? "(default)"}/${instanceId}`)
            }
        }
        const entry = Object.freeze({id, domain, instanceId, layer, compositionMember, context: context ?? null,
            runtimeId: crypto.randomUUID(), entity: new WeakRef(entity), owner: new WeakRef(owner)})
        this.#instanceLifecycle?.register(entity, owner)
        if (this.#instanceLifecycle) {
            const assertAlive = target => this.#instanceLifecycle.assertAlive(target)
            Gate.bindLifecycle(entity, assertAlive, entities => this.#instanceLifecycle.beginExecution(entities))
            StateMachine.bindLifecycle(entity, assertAlive, entities => this.#instanceLifecycle.beginExecution(entities))
            ContractHandler.bindLifecycle(entity, entities => this.#instanceLifecycle.beginExecution(entities))
            FabElement.bindLifecycle(entity, entities => this.#instanceLifecycle.beginExecution(entities))
        }
        this.#identities.set(entity, entry)
        this.#live.add(entry)
        this.#semanticRevision++
        if (!this.#ownedInstances.has(owner)) this.#ownedInstances.set(owner, new Set())
        this.#ownedInstances.get(owner).add(entity)
        if (compositionMember !== undefined) this.#compositionReservations.get(owner).delete(compositionToken)
    }

    #unregisterDestroyedInstance(entity) {
        const identity = this.#identities.get(entity)
        if (!identity || this.#instanceLifecycle?.state(entity) !== "Destroying") {
            throw new Error("Registry | invalid destruction unregistration")
        }
        if (this.#ownedInstances.get(entity)?.size) {
            throw new Error("Registry | owned instances remain during destruction")
        }
        const owner = identity.owner.deref()
        if (owner && identity.compositionMember !== undefined) {
            const ownerMetadata = this.#moduleRegistry.get(this.#identities.get(owner)?.id)
            const composition = ownerMetadata?.declarations?.[identity.layer]?.targetBehavior?.composition ??
                ownerMetadata?.entityDeclaration?.layer?.composition
            const cardinality = composition?.[identity.compositionMember]?.cardinality
            if (typeof cardinality !== "string") throw new Error("Registry | missing composition cardinality")
            const bounds = CompositionDeclaration.bounds(cardinality)
            const remaining = [...(this.#ownedInstances.get(owner) ?? [])].filter(child =>
                child !== entity && this.#identities.get(child)?.compositionMember === identity.compositionMember).length
            if (bounds && remaining < bounds.min) throw new Error("Registry | minimum cardinality violated: " + identity.compositionMember)
        }
        if (owner) this.#ownedInstances.get(owner)?.delete(entity)
        if (this.#live.delete(identity)) this.#semanticRevision++
        this.#identities.delete(entity)
        this.#ownedInstances.delete(entity)
    }

    #unregisterLive(entity) {
        const identity = this.#identities.get(entity)
        // Legacy recursive unregistration is registration rollback, not full destruction.
        this.#instanceLifecycle?.failRegistration(entity)
        const owner = identity?.owner.deref()
        if (owner) this.#ownedInstances.get(owner)?.delete(entity)
        if (this.#live.delete(identity)) this.#semanticRevision++
        this.#identities.delete(entity)
        this.#ownedInstances.delete(entity)
        for (const entry of [...this.#live]) {
            const child = entry.entity.deref()
            if (!child) (this.#live.delete(entry) && this.#semanticRevision++)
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

    #resolveRuntimeEntity({runtimeId, requester} = {}) {
        if (typeof runtimeId !== "string" || !requester) throw new Error("Registry | invalid runtime target")
        let parsed
        try { parsed = JSON.parse(runtimeId) } catch { throw new Error("Registry | invalid runtime identity") }
        if (!Array.isArray(parsed) || parsed.length !== 2 || parsed[0] !== "instance") {
            throw new Error("Registry | invalid runtime identity")
        }
        if (!this.#instanceLifecycle?.isAlive(requester)) throw new Error("Registry | runtime target denied")
        const caller = this.#identities.get(requester)
        if (!caller) throw new Error("Registry | runtime target denied")
        for (const entry of this.#live) {
            const entity = entry.entity.deref()
            if (!entity || SemanticIdentity.instance(entry.runtimeId) !== runtimeId ||
                !this.#instanceLifecycle?.isAlive(entity)) continue
            const metadata = this.#moduleRegistry.get(entry.id)
            if (!metadata || !this.#allowsDomainAccess({
                sourceDomain: caller.domain,
                targetDomain: metadata.domain,
                policy: this.#structuralPolicy(metadata)
            })) throw new Error("Registry | runtime target denied")
            return entity
        }
        throw new Error("Registry | runtime target unavailable")
    }

    #runtimeEntry({runtimeId, requester}) {
        if (typeof runtimeId !== "string" || !requester) throw new Error("Registry | invalid runtime target")
        let parsed
        try { parsed = JSON.parse(runtimeId) } catch { throw new Error("Registry | invalid runtime identity") }
        if (!Array.isArray(parsed) || parsed.length !== 2 || parsed[0] !== "instance") {
            throw new Error("Registry | invalid runtime identity")
        }
        if (!this.#instanceLifecycle?.isAlive(requester)) throw new Error("Registry | runtime target denied")
        const caller = this.#identities.get(requester)
        if (!caller) throw new Error("Registry | runtime target denied")
        for (const entry of this.#live) {
            const entity = entry.entity.deref()
            if (!entity || SemanticIdentity.instance(entry.runtimeId) !== runtimeId ||
                !this.#instanceLifecycle?.isAlive(entity)) continue
            const metadata = this.#moduleRegistry.get(entry.id)
            if (!metadata || !this.#allowsDomainAccess({
                sourceDomain: caller.domain,
                targetDomain: metadata.domain,
                policy: this.#structuralPolicy(metadata)
            })) throw new Error("Registry | runtime target denied")
            return {entry, entity, metadata}
        }
        throw new Error("Registry | runtime target unavailable")
    }

    #resolveAgenticCapabilities({runtimeId, requester} = {}) {
        const {entity, metadata} = this.#runtimeEntry({runtimeId, requester})
        const declaration = metadata.entityDeclaration?.layer
        if (!declaration) throw new Error("Registry | target has no behavioral layer")
        const inbound = declaration.intentContract?.inbound ?? {}
        const capabilities = Object.freeze(Object.entries(declaration.exposure ?? {})
            .filter(([, exposure]) => exposure.agentic === true)
            .filter(([name, exposure]) => {
                const intent = exposure.intent ?? name
                return Object.hasOwn(inbound, intent)
            })
            .map(([name, exposure]) => {
                const intent = exposure.intent ?? name
                const parameters = inbound[intent]?.parameters ?? {}
                const fixed = exposure.arguments ?? {}
                const suppliedParameters = Object.fromEntries(Object.entries(parameters)
                    .filter(([key]) => !Object.hasOwn(fixed, key)))
                return Object.freeze({
                    name,
                    intent,
                    semantics: exposure.semantics ?? {},
                    suppliedParameters,
                    fixedArgumentNames: Object.freeze(Object.keys(fixed))
                })
            }))
        return Object.freeze({targetId: runtimeId, targetName: entity.constructor?.declaration?.identity?.name ?? entity.id, capabilities})
    }

    #resolveAgenticCapability({runtimeId, requester, capability} = {}) {
        if (typeof capability !== "string") throw new Error("Registry | invalid capability")
        const {metadata} = this.#runtimeEntry({runtimeId, requester})
        const declaration = metadata.entityDeclaration?.layer
        const exposure = declaration?.exposure?.[capability]
        if (!exposure?.agentic) throw new Error("Registry | capability is not agentically exposed")
        const intent = exposure.intent ?? capability
        if (!Object.hasOwn(declaration.intentContract?.inbound ?? {}, intent)) {
            throw new Error("Registry | capability intent unavailable")
        }
        return Object.freeze({
            name: capability,
            intent,
            fixedArguments: Object.freeze({...exposure.arguments ?? {}}),
            parameterContract: Object.freeze({...declaration.intentContract.inbound[intent].parameters ?? {}})
        })
    }

    // Structural authorization inherits from the nearest enclosing domain,
    // unless the registered component explicitly overrides that policy.
    #structuralPolicy(metadata) {
        if (Object.hasOwn(metadata.discovery ?? {}, "structure")) return metadata.discovery.structure
        for (let domain = this.#domainsById.get(metadata.domain); domain; domain = domain.parent) {
            if (Object.hasOwn(domain.semanticMetadata?.discovery ?? {}, "structure")) {
                return domain.semanticMetadata.discovery.structure
            }
        }
        return undefined
    }

    // Read-only, caller-scoped structural projection. No raw registry record,
    // instance reference, semantic contract or capability crosses this boundary.
    #discoverStructure({requester, limit = 500} = {}) {
        if (!Number.isSafeInteger(limit) || limit < 1 || limit > 2000) {
            throw new Error("Registry | invalid structural discovery limit")
        }
        const caller = this.#identities.get(requester)
        if (!caller || this.#instanceLifecycle?.state(requester) !== "Alive") {
            throw new Error("Registry | structural discovery denied")
        }
        const role = metadata => {
            const type = metadata.module[metadata.className]?.type
            return type === "Workspace" ? "workspace" :
                type === "Orchestrator" ? "orchestrator" :
                type === "interactionComponent" ? "interactionComponent" :
                type === "API" ? "api" : null
        }
        const registered = [...this.#moduleRegistry.values()]
            .filter(metadata => role(metadata) && this.#allowsDomainAccess({
                sourceDomain: caller.domain, targetDomain: metadata.domain,
                policy: this.#structuralPolicy(metadata)
            }))
        const allowed = new Map(registered.map(metadata => [metadata.id, role(metadata)]))
        const classes = registered.map(metadata => Object.freeze({
            id: SemanticIdentity.class(metadata.id), kind: "class",
            classId: metadata.id, domain: metadata.domain, componentType: role(metadata)
        })).sort((a, b) => a.id.localeCompare(b.id))
        const instances = [...this.#live].flatMap(entry => {
            const entity = entry.entity.deref()
            if (!entity || this.#instanceLifecycle?.state(entity) !== "Alive") return []
            const parent = entity.parent
            const parentIdentity = parent ? this.#identities.get(parent) : null
            const parentType = parentIdentity ? allowed.get(parentIdentity.id) : null
            const slotShell = entry.id === "kuinu.FabElement" && parentType === "workspace"
            const componentType = allowed.get(entry.id) ?? (slotShell ? "workspace" : null)
            if (!componentType) return []
            const owner = entry.owner.deref()
            return [Object.freeze({
                id: SemanticIdentity.instance(entry.runtimeId), kind: "instance",
                name: entry.instanceId, classId: entry.id, domain: entry.domain, componentType,
                ownerId: owner ? this.#identities.get(owner)?.runtimeId ?? null : null,
                ...(parentIdentity ? {parentId: parentIdentity.runtimeId} : {}),
                ...(slotShell ? {structuralRole: "workspaceSlot"} : {})
            })]
        }).sort((a, b) => a.id.localeCompare(b.id))
        const all = [...classes, ...instances]
        const selected = all.slice(0, limit)
        const selectedIds = new Set(selected.map(node => node.id))
        const edges = []
        const declaredEdges = new Set()
        for (const metadata of registered) {
            const from = SemanticIdentity.class(metadata.id)
            if (!selectedIds.has(from)) continue
            for (const declaration of Object.values(metadata.declarations)) {
                for (const targetId of metadata.compositionChildren ?? declaration.ownership?.children ?? []) {
                    const to = SemanticIdentity.class(targetId)
                    const id = JSON.stringify([from, "declaredOwns", to])
                    if (!selectedIds.has(to) || declaredEdges.has(id)) continue
                    declaredEdges.add(id)
                    edges.push(Object.freeze({id, from, to, kind: "declaredOwns"}))
                }
            }
        }
        for (const node of selected) {
            if (node.kind !== "instance") continue
            const classId = SemanticIdentity.class(node.classId)
            if (selectedIds.has(classId)) edges.push(Object.freeze({
                id: JSON.stringify([node.id, "instanceOf", classId]),
                from: node.id, to: classId, kind: "instanceOf"
            }))
            if (node.ownerId) {
                const ownerId = SemanticIdentity.instance(node.ownerId)
                if (selectedIds.has(ownerId)) edges.push(Object.freeze({
                    id: JSON.stringify([ownerId, "owns", node.id]),
                    from: ownerId, to: node.id, kind: "owns"
                }))
            }
            if (node.parentId) {
                const parentId = SemanticIdentity.instance(node.parentId)
                if (selectedIds.has(parentId)) edges.push(Object.freeze({
                    id: JSON.stringify([parentId, "parentOf", node.id]),
                    from: parentId, to: node.id, kind: "parentOf"
                }))
            }
        }
        // Both endpoints have already passed caller-bound structural discovery.
        // Direction is subscriber (recipient) → subscribed subject (sender).
        const liveById = new Map([...this.#live].map(entry => [SemanticIdentity.instance(entry.runtimeId),entry.entity.deref()]))
        for (const subscriber of selected) for (const subject of selected) {
            if (subscriber.kind !== subject.kind) continue
            const declared = subscriber.kind === "class"
            const args = declared ? {senderClass:subject.classId,recipientClass:subscriber.classId} :
                {sender:liveById.get(subject.id),recipient:liveById.get(subscriber.id)}
            if (!this.#inspectSubscription?.(args)) continue
            const kind = declared ? "declaredSubscribes" : "subscribes"
            edges.push(Object.freeze({id:JSON.stringify([subscriber.id,kind,subject.id]),from:subscriber.id,to:subject.id,kind}))
        }
        edges.sort((a, b) => a.id.localeCompare(b.id))
        const nodes = selected.map(node => {
            const {ownerId, parentId, ...publicNode} = node
            return Object.freeze(publicNode)
        })
        return Object.freeze({
            // Global revisions could disclose mutation of unauthorized components.
            revision: null, nodes: Object.freeze(nodes),
            edges: Object.freeze(edges), limit, total: all.length,
            truncated: all.length > limit, complete: all.length <= limit
        })
    }


    // This caller-bound domain projection is a view of the registry's existing
    // access predicate. It does not grant permissions or expose policy objects.
    #discoverDomainModel({requester, limit = 2000} = {}) {
        if (!Number.isSafeInteger(limit) || limit < 1 || limit > 2000) {
            throw new Error("Registry | invalid domain discovery limit")
        }
        const caller = this.#identities.get(requester)
        if (!caller || this.#instanceLifecycle?.state(requester) !== "Alive") {
            throw new Error("Registry | domain discovery denied")
        }
        const permitted = ({targetDomain, policy}) => policy !== undefined &&
            this.#allowsDomainAccess({sourceDomain: caller.domain, targetDomain, policy})
        const domainPolicy = node => {
            for (let current = node; current; current = current.parent) {
                const policy = current.semanticMetadata?.discovery?.structure
                if (policy !== undefined) return policy
            }
            return undefined
        }
        const visibleDomains = [...this.#domainsById.values()].filter(node =>
            permitted({targetDomain: node.id, policy: domainPolicy(node)}))
        const visibleDomainIds = new Set(visibleDomains.map(node => node.id))
        const role = metadata => {
            const type = metadata.module[metadata.className]?.type
            return ({Workspace: "workspace", Orchestrator: "orchestrator",
                interactionComponent: "interactionComponent", API: "api"})[type] ??
                (metadata.type === "api" ? "api" : null)
        }
        // A component must independently satisfy its registered structural
        // policy. Its domain must also be visible to preserve safe hierarchy.
        const visibleClasses = [...this.#moduleRegistry.values()].filter(metadata =>
            role(metadata) && visibleDomainIds.has(metadata.domain) &&
            permitted({targetDomain: metadata.domain, policy: this.#structuralPolicy(metadata)}))
        const visibleClassIds = new Set(visibleClasses.map(metadata => metadata.id))
        const visibleInstances = [...this.#live].flatMap(entry => {
            if (!visibleClassIds.has(entry.id)) return []
            const entity = entry.entity.deref()
            if (!entity || this.#instanceLifecycle?.state(entity) !== "Alive") return []
            return [{entry, entity}]
        })
        const allNodes = [
            ...visibleDomains.map(domain => ({
                id: SemanticIdentity.domain(domain.id), kind: "domain", domain: domain.id,
                parentId: domain.parent && visibleDomainIds.has(domain.parent.id) ?
                    SemanticIdentity.domain(domain.parent.id) : null
            })),
            ...visibleClasses.map(metadata => ({
                id: SemanticIdentity.class(metadata.id), kind: "class",
                classId: metadata.id, domain: metadata.domain, componentType: role(metadata)
            })),
            ...visibleInstances.map(({entry}) => ({
                id: SemanticIdentity.instance(entry.runtimeId), kind: "instance",
                classId: entry.id, name: entry.instanceId, domain: entry.domain,
                componentType: role(this.#moduleRegistry.get(entry.id))
            }))
        ].sort((a,b) => a.id.localeCompare(b.id))
        const nodes = allNodes.slice(0, limit)
        const selectedIds = new Set(nodes.map(node => node.id))
        const edges = []
        for (const node of nodes) {
            if (node.kind === "domain" && node.parentId && selectedIds.has(node.parentId)) {
                edges.push({from: node.parentId, to: node.id, kind: "domainContains"})
            }
            if (node.kind === "class" || node.kind === "instance") {
                const domainId = SemanticIdentity.domain(node.domain)
                if (selectedIds.has(domainId)) edges.push({
                    from: domainId, to: node.id, kind: "domainMember"
                })
            }
        }
        // Evaluate the actual registry predicate, without translating/rebuilding
        // the access scopes in the consumer. Source/recipient classes are independently
        // structurally visible. Authorization is possible access, not subscription.
        const classes = nodes.filter(node => node.kind === "class")
        const instances = nodes.filter(node => node.kind === "instance")
        const endpointGroups = [classes, instances]
        const authorized = [], authorizationLimit = 12000
        let authorizationTruncated = false
        for (const endpoints of endpointGroups) {
            for (const source of endpoints) {
                for (const target of endpoints) {
                    const recipient = this.#moduleRegistry.get(target.classId)
                    if (!recipient) continue
                    for (const [operation, policy] of [
                        ["receiveIntents", recipient.access.receiveIntents],
                        ["instantiate", recipient.access.instantiate]
                    ]) {
                        if (!this.#allowsDomainAccess({
                            sourceDomain: source.domain, targetDomain: target.domain, policy
                        })) continue
                        if (authorized.length >= authorizationLimit) {
                            authorizationTruncated = true
                            break
                        }
                        authorized.push({from: source.id, to: target.id, operation})
                    }
                    if (authorizationTruncated) break
                }
                if (authorizationTruncated) break
            }
            if (authorizationTruncated) break
        }
        const domainCounts = new Map(visibleDomains.map(domain => [domain.id, {classes: 0, instances: 0}]))
        for (const node of nodes) {
            if (node.kind === "class" && domainCounts.has(node.domain)) domainCounts.get(node.domain).classes++
            if (node.kind === "instance" && domainCounts.has(node.domain)) domainCounts.get(node.domain).instances++
        }
        const projectedNodes = nodes.map(node => Object.freeze(node.kind === "domain" ?
            {...node, counts: Object.freeze(domainCounts.get(node.domain) ?? {classes: 0, instances: 0})} : node))
        const projectEdge = edge => Object.freeze({
            ...edge, id: JSON.stringify([edge.from, edge.kind ?? edge.operation, edge.to])
        })
        return Object.freeze({
            revision: null, nodes: Object.freeze(projectedNodes),
            edges: Object.freeze(edges.map(projectEdge).sort((a,b) => a.id.localeCompare(b.id))),
            authorization: Object.freeze(authorized.map(projectEdge).sort((a,b) => a.id.localeCompare(b.id))),
            limit, total: allNodes.length, truncated: allNodes.length > limit,
            complete: allNodes.length <= limit, authorizationTruncated
        })
    }

    // Only Kuinu's protected Gate may supply the actual requesting entity.
    #authorizeSemanticRead({requester, semanticId}) {
        const caller = this.#identities.get(requester)
        if (!caller || this.#instanceLifecycle?.state(requester) !== "Alive") return false
        let parts
        try { parts = JSON.parse(semanticId) } catch { return false }
        if (!Array.isArray(parts)) return false
        const [kind, qualifiedId, name, capabilityName] = parts
        let targetDomain, policy
        if (kind === "entity") {
            const entry = [...this.#entityCatalog.values()].find(candidate =>
                candidate.declaration.identity.id === qualifiedId)
            if (!entry) return false
            targetDomain = entry.domain
            policy = targetDomain ? this.#domainsById.get(targetDomain)?.semanticMetadata?.discovery?.read : undefined
        } else if (["domain", "concept", "domainCapability"].includes(kind)) {
            const node = this.#domainsById.get(qualifiedId)
            if (!node) return false
            targetDomain = node.id
            policy = node.semanticMetadata?.discovery?.read
            if (kind === "domainCapability") {
                const capability = node.semanticMetadata?.semantics?.capabilities?.[name]
                if (!capability) return false
                policy = capability.discovery?.read
            }
        } else if (kind === "instance") {
            const entry = [...this.#live].find(item => item.runtimeId === qualifiedId)
            const entity = entry?.entity.deref()
            if (!entity || this.#instanceLifecycle?.state(entity) !== "Alive") return false
            const metadata = this.#moduleRegistry.get(entry.id)
            if (!metadata) return false
            targetDomain = entry.domain
            policy = metadata.discovery?.read
        } else if (["class", "layer", "layerCapability"].includes(kind)) {
            const metadata = this.#moduleRegistry.get(qualifiedId)
            if (!metadata) return false
            targetDomain = metadata.domain
            policy = metadata.discovery?.read
            if (kind === "layerCapability") {
                policy = metadata.declarations[name]?.semantics?.capabilities?.[capabilityName]?.discovery?.read
            }
        } else return false
        return this.#allowsDomainAccess({sourceDomain: caller.domain, targetDomain, policy})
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

    #resolveSubscriptionDeclarations({declarer}) {
        const identity = this.#identities.get(declarer)
        if (!identity) return Object.freeze([])
        const metadata = this.#moduleRegistry.get(identity.id)
        if (!metadata) return Object.freeze([])
        const declarations = []
        for (const [layer, target] of Object.entries(metadata.declarations ?? {})) {
            const subscriptions = target?.targetBehavior?.subscriptions
            if (subscriptions && Object.keys(subscriptions).length) {
                declarations.push(Object.freeze({layer, subscriptions}))
            }
        }
        const common = metadata.entityDeclaration?.layer?.subscriptions
        if (common && Object.keys(common).length &&
            !declarations.some(entry => entry.subscriptions === common)) {
            declarations.push(Object.freeze({layer: identity.layer ?? metadata.entityDeclaration.identity.id, subscriptions: common}))
        }
        return Object.freeze(declarations)
    }

    #resolveSubscriptionTargets({declarer, target, scope, context}) {
        if (!declarer || !target || typeof target !== "object") return Object.freeze([])
        const identity = this.#identities.get(declarer)
        if (!identity) return Object.freeze([])
        const matches = []
        for (const entry of this.#live) {
            const entity = entry.entity.deref()
            if (!entity) continue
            if (!this.#instanceLifecycle?.isAlive(entity)) continue
            if (entity === declarer) continue

            if (target.composition !== undefined && entry.compositionMember !== target.composition) continue
            if (target.entity !== undefined) {
                const metadata = this.#moduleRegistry.get(entry.id)
                if (entry.id !== target.entity &&
                    metadata?.entityDeclaration?.identity?.id !== target.entity) continue
            }
            if (target.instance !== undefined &&
                entry.instanceId !== target.instance && entry.runtimeId !== target.instance) continue

            if (scope === "owned" && entry.owner.deref() !== declarer) continue
            if (scope === "descendants") {
                let owner = entry.owner.deref()
                let found = false
                const visited = new Set()
                while (owner && !visited.has(owner)) {
                    if (owner === declarer) { found = true; break }
                    visited.add(owner)
                    owner = this.#identities.get(owner)?.owner.deref()
                }
                if (!found) continue
            }
            if (scope === "instance" &&
                entry.instanceId !== target.instance && entry.runtimeId !== target.instance) continue
            if (scope === "context") {
                const declarerContext = this.#identities.get(declarer)?.context
                const participantContext = this.#identities.get(entity)?.context
                if (context !== undefined && context !== declarerContext) continue
                if (!declarerContext || !participantContext || declarerContext !== participantContext) continue
            }
            matches.push(entity)
        }
        return Object.freeze(matches)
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
        const allowed = this.#allowsDomainAccess({sourceDomain, targetDomain: metadata.domain, policy: metadata.access.receiveIntents})
        if (recipientIdentity.id.endsWith(".LanguageContent")) console.info("[Access probe]", sourceDomain, metadata.domain, metadata.access.receiveIntents, allowed)
        return allowed
    }

    #resolveTargets({sender, target, instance = "unique"}) {
        const metadata = this.#moduleRegistry.get(target)
        if (!metadata || !this.#allowsDomainAccess({sourceDomain: this.#sourceDomain(sender), targetDomain: metadata.domain, policy: metadata.access.receiveIntents})) throw new Error("Registry | intent denied: " + target)
        const matches = []
        for (const entry of this.#live) {
            const entity = entry.entity.deref()
            if (!entity) { (this.#live.delete(entry) && this.#semanticRevision++); continue }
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


