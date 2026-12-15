/**
 * @kuinuComponent
 * @name Messenger
 * @file public/kuinuCore/Messenger.js
 *
 * @purpose
 * Application intent communication infrastructure for registered components and declared subscriptions.
 *
 * @responsibilities
 * - Register component identity and intent contracts
 * - Validate domain authorization and contract compatibility
 * - Establish owner, instance and class subscriptions
 * - Resolve recipients and dispatch intents
 * - Validate arguments and results
 * - Track admitted execution and support action sequences
 *
 * @interfaces
 * - Kuinu via Gate: runtime access and registration coordination
 * - ModuleRegistry via callbacks: domain authorization, class identities and targets
 * - ContractHandler: value validation
 * - Orchestrators, ICs and APIs: declared intent contracts and handlers
 * - InstanceLifecycle via callbacks: admission and execution tracking
 *
 * @architecturalContext
 * Domain authorization permits communication, while subscriptions establish intended communication. Messenger does not own business behavior or framework service invocation. Broadcast is not implemented.
 *
 * @internalStructure
 * - Identity registry and class subscription map
 * - Contract and compatibility validation
 * - Subscription preparation and storage
 * - Recipient resolution and dispatch
 * - Action sequence execution
 * - Unregistration and unsubscribe paths
 */

import { Gate } from "./Gate.js"
import { ContractHandler } from "./ContractHandler.js"
import { SubscriptionDeclaration } from "./SubscriptionDeclaration.js"

export class Messenger {
    static declaration = {
        "identity": {
            "id": "Messenger",
            "name": "Messenger",
            "type": "Infrastructure"
        },
        "semantics": {
            "purpose": "Govern application intent exchange",
            "description": "Registers contracts and subscriptions, validates authorization and compatibility, resolves recipients and dispatches intents with argument and result validation. Does not own business behavior or framework service invocation. Awaited dispatch accepts recipient outcomes executed, ignored or failed; executed results are validated against both declared result contracts. Non-awaited dispatch returns accepted, not completion, and logs asynchronous exceptions. Invalid identity, authorization, subscription, contract or response can throw; not all failures are normalized."
        },
        "properties": {},
        "relations": {
            "implements": [
                "intentCommunication"
            ],
            "uses": [
                "intendedSubscription",
                "authorization"
            ]
        }
    }

    static type = "Messenger"
    #kuinu
    #masterToken
    #registry = new WeakMap()
    #authorizeIntent
    #resolveClassIdentity
    #resolveClassSubscription
    #classSubscriptions = new Map()
    #resolveTargets
    #resolveSubscriptionDeclarations
    #resolveSubscriptionTargets
    #resolveRuntimeIdentity
    #declaredSubscriptions = new Map()
    #unifiedSubscriptions = new Map()
    #assertAlive
    #beginExecution
    #gate
    #gateToken = {}

    constructor({kuinu, masterToken, intentContract, receiveIntent, authorizeIntent, resolveTargets, resolveClassIdentity, resolveClassSubscription,
        resolveSubscriptionDeclarations = () => [], resolveSubscriptionTargets = () => [], resolveRuntimeIdentity = async () => null,
        assertAlive = () => {}, beginExecution = () => () => {}}) {
        if (!kuinu || !masterToken || typeof authorizeIntent !== "function" || typeof resolveTargets !== "function") {
            throw new Error("Messenger | invalid initialization")
        }
        this.#assertAlive = assertAlive
        this.#beginExecution = beginExecution
        this.#kuinu = kuinu
        this.#masterToken = masterToken
        this.#authorizeIntent = authorizeIntent
        this.#resolveTargets = resolveTargets
        this.#resolveClassIdentity = resolveClassIdentity
        this.#resolveClassSubscription = resolveClassSubscription
        this.#resolveSubscriptionDeclarations = resolveSubscriptionDeclarations
        this.#resolveSubscriptionTargets = resolveSubscriptionTargets
        this.#resolveRuntimeIdentity = resolveRuntimeIdentity
        this.#register({entity: kuinu, token: masterToken, intentContract, receiveIntent})
        this.#gate = new Gate({
            parent: this, parentClass: "Messenger", accessToken: this.#gateToken,
            expose: {connectMessenger2Kuinu: {access: async () => this.#access()}},
            accept: {connectKuinu2Messenger: {localId: "connectKuinu", level: "instance"}}
        })
        this.#gate.expose({entity: kuinu, exposeSelf: () => this, service: "connectMessenger2Kuinu", accessToken: this.#gateToken})
    }

    async accept(connector) {
        this.#gate.accept({accessToken: this.#gateToken, connection: connector})
    }

    async #subscribeDeclaration({subscriber, token, masterToken, name, declaration}) {
        if (typeof name !== "string" || !name.trim()) throw new Error("Messenger | invalid subscription name")
        if (masterToken !== this.#masterToken) this.#verifyIdentity(subscriber, token)
        const normalized = SubscriptionDeclaration.normalize({[name]: declaration})[name]
        const runtimeId = await this.#resolveRuntimeIdentity?.(subscriber)
        if (!runtimeId) throw new Error("Messenger | runtime subscription identity unavailable")
        const source = "runtime:" + runtimeId + ":" + name
        this.#declaredSubscriptions.set(source, {
            source, declarer: subscriber, layer: null, name,
            declaration: normalized, provenance: "runtime-explicit"
        })
        return await this.#refreshSubscriptions({masterToken: this.#masterToken})
    }

    async #unsubscribeDeclaration({subscriber, token, masterToken, name}) {
        if (masterToken !== this.#masterToken) this.#verifyIdentity(subscriber, token)
        if (typeof name !== "string" || !name.trim()) throw new Error("Messenger | invalid subscription name")
        const runtimeId = await this.#resolveRuntimeIdentity?.(subscriber)
        if (!runtimeId) throw new Error("Messenger | runtime subscription identity unavailable")
        const source = "runtime:" + runtimeId + ":" + name
        this.#declaredSubscriptions.delete(source)
        await this.#refreshSubscriptions({masterToken: this.#masterToken})
        return true
    }

    #subscriptionScopeAllowed(declarer, participant, scope) {
        if (scope === "owned") return this.#entry(participant).owner === declarer
        if (scope === "descendants") return this.#isAncestor(declarer, participant)
        if (scope === "instance") return participant !== undefined
        if (scope === "context") return participant !== undefined
        return false
    }

    async #establishDeclaredSubscriptions({declarer, masterToken, subscriptions}) {
        if (masterToken !== this.#masterToken) throw new Error("Messenger | invalid master token")
        this.#entry(declarer)
        const resolved = subscriptions ?? await this.#resolveSubscriptionDeclarations({declarer})
        const runtimeId = await this.#resolveRuntimeIdentity(declarer)
        if (!runtimeId) throw new Error("Messenger | runtime subscription identity unavailable")
        for (const [index, declarationGroup] of Object.entries(resolved)) {
            const group = declarationGroup?.subscriptions ? declarationGroup : {layer: undefined, subscriptions: declarationGroup}
            const normalizedSubscriptions = SubscriptionDeclaration.normalize(
            group.subscriptions ?? {}
        )

            for (const [name, raw] of Object.entries(normalizedSubscriptions)) {
                const source = "application:" + runtimeId + ":" + name + ":" + index + ":" + (group.layer ?? "default")
                console.log("[Subscription]", declarer.id, name, raw)
                this.#declaredSubscriptions.set(source, {
                    source, declarer, layer: group.layer, name,
                    declaration: raw, provenance: "application-declared"
                })
            }
        }
        return await this.#refreshSubscriptions({masterToken})
    }

    async #refreshSubscriptions({masterToken}) {
        if (masterToken !== this.#masterToken) throw new Error("Messenger | invalid master token")
        const retained = new Map()
        for (const record of this.#declaredSubscriptions.values()) {
            if (!this.#registry.has(record.declarer)) continue
            const declaration = record.declaration
            const direction = declaration.direction
            const scope = declaration.scope
            const targets = await this.#resolveSubscriptionTargets({
                declarer: record.declarer,
                target: declaration.target,
                scope,
                context: declaration.context
            })
            for (const target of targets) {
                if (!this.#subscriptionScopeAllowed(record.declarer, target, scope)) continue
                const sender = direction === "inbound" ? target : record.declarer
                const recipient = direction === "inbound" ? record.declarer : target
                try {
                    const subscription = await this.#prepareSubscription(sender, recipient, declaration.intents)
                    if (!subscription) continue
                    const key = record.source + ":" + sender.id + ":" + recipient.id
                    retained.set(key, {record, subscription})
                    this.#storeUnifiedSubscription({subscription, source: record.source, provenance: record.provenance})
                } catch (error) {
                    if (!/domain access denied|incompatible subscription intent|no compatible subscription/i.test(error.message)) throw error
                }
            }
        }
        this.#reconcileUnifiedSubscriptions(retained)
        return this.#subscriptionKnowledge({masterToken})
    }

    #reconcileUnifiedSubscriptions(retained) {
        for (const [sender, recipients] of [...this.#unifiedSubscriptions]) {
            for (const [recipient, sources] of [...recipients]) {
                for (const [source, data] of [...sources]) {
                    let found = false
                    for (const item of retained.values()) {
                        if (item.record.source === source &&
                            item.subscription.sender === sender &&
                            item.subscription.recipient === recipient) found = true
                    }
                    if (!found) sources.delete(source)
                }
                if (!sources.size) recipients.delete(recipient)
            }
            if (!recipients.size) this.#unifiedSubscriptions.delete(sender)
        }
    }

    #storeUnifiedSubscription({subscription, source, provenance}) {
        const recipients = this.#unifiedSubscriptions.get(subscription.sender) ?? new Map()
        const sources = recipients.get(subscription.recipient) ?? new Map()
        sources.set(source, Object.freeze({
            sender: subscription.sender,
            recipient: subscription.recipient,
            senderEntry: subscription.senderEntry,
            recipientEntry: subscription.recipientEntry,
            intents: subscription.intents,
            provenance,
            source
        }))
        recipients.set(subscription.recipient, sources)
        this.#unifiedSubscriptions.set(subscription.sender, recipients)
    }

    #releaseSubscriptions({declarer, masterToken}) {
        if (masterToken !== this.#masterToken) throw new Error("Messenger | invalid master token")
        for (const [source, record] of [...this.#declaredSubscriptions]) {
            if (record.declarer === declarer) this.#declaredSubscriptions.delete(source)
        }
        for (const [sender, recipients] of [...this.#unifiedSubscriptions]) {
            for (const [recipient, sources] of [...recipients]) {
                for (const [source, data] of [...sources]) {
                    if (this.#declaredSubscriptions.has(source) === false &&
                        (data.sender === declarer || data.recipient === declarer)) sources.delete(source)
                }
                if (!sources.size) recipients.delete(recipient)
            }
            if (!recipients.size) this.#unifiedSubscriptions.delete(sender)
        }
        return true
    }

    #subscriptionKnowledge({masterToken, requester}) {
        if (masterToken !== undefined && masterToken !== this.#masterToken) throw new Error("Messenger | invalid master token")
        const declarations = []
        for (const record of this.#declaredSubscriptions.values()) {
            if (requester && record.declarer !== requester) continue
            declarations.push(Object.freeze({
                id: record.name,
                layer: record.layer ?? null,
                target: record.declaration.target,
                scope: record.declaration.scope,
                direction: record.declaration.direction,
                intents: Object.freeze([...record.declaration.intents]),
                provenance: "application-declared"
            }))
        }
        const established = []
        for (const [sender, recipients] of this.#unifiedSubscriptions) {
            for (const [recipient, sources] of recipients) {
                if (requester && sender !== requester && recipient !== requester) continue
                for (const data of sources.values()) {
                    established.push(Object.freeze({
                        senderId: sender.id,
                        recipientId: recipient.id,
                        intents: Object.freeze(data.intents.map(intent => intent.intentType)),
                        provenance: data.provenance,
                        source: data.source
                    }))
                }
            }
        }
        return Object.freeze({declarations: Object.freeze(declarations), established: Object.freeze(established)})
    }

    #access() {
        return {
            // Private Kuinu discovery callback; never exposed in the component Messenger API.
            inspectSubscription: ({sender, recipient, senderClass, recipientClass, masterToken}) => {
                if (masterToken !== this.#masterToken) throw new Error("Messenger | invalid master token")
                if (senderClass && recipientClass) return Boolean(this.#classSubscriptions.get(JSON.stringify([senderClass,recipientClass]))?.length)
                const source = this.#registry.get(sender), target = this.#registry.get(recipient)
                const record = source?.subscribers.get(recipient)
                return Boolean(target && record?.recipientEntry === target && record.intents.length)
            },
            register: args => this.#register(args),
            unregister: args => this.#unregister(args),
            subscribe: args => this.#subscribe(args),
            connectOwned: args => this.#connectOwned(args),
            connectInstantiation: args => this.#connectInstantiation(args),
            subscribeClasses: args => this.#subscribeClasses(args),
            unsubscribe: args => this.#unsubscribe(args),
            setConnection: args => this.#setConnection(args),
            establishDeclaredSubscriptions: args => this.#establishDeclaredSubscriptions(args),
            subscribeDeclaration: args => this.#subscribeDeclaration(args),
            unsubscribeDeclaration: args => this.#unsubscribeDeclaration(args),
            refreshSubscriptions: args => this.#refreshSubscriptions(args),
            releaseSubscriptions: args => this.#releaseSubscriptions(args),
            subscriptionKnowledge: args => this.#subscriptionKnowledge(args),
            sendIntent: args => this.#sendIntent(args),
            executeActions: args => this.#executeActions(args),
            broadcast: async () => {throw new Error("Messenger | broadcast not implemented")}
        }
    }

    #validateContract(contract) {
        if (!contract || typeof contract !== "object" || Array.isArray(contract)) throw new Error("Messenger | invalid intent contract")
        for (const direction of ["inbound", "outbound"]) {
            const definition = contract[direction]
            if (definition !== undefined && (!definition || typeof definition !== "object" || Array.isArray(definition))) {
                throw new Error("Messenger | invalid " + direction + " contract")
            }
        }
    }

    #register({entity, token, owner = entity?.owner, intentContract, intentContracts, defaultLayer, receiveIntent}) {
        if (!entity || typeof entity !== "object" || !token || typeof token !== "object") throw new Error("Messenger | invalid registration")
        if (this.#registry.has(entity)) throw new Error("Messenger | duplicate registration")
        if (!intentContract && !intentContracts) throw new Error("Messenger | missing contract")
        if (intentContract) this.#validateContract(intentContract)
        if (intentContracts) {
            if (!defaultLayer || !Object.hasOwn(intentContracts, defaultLayer)) throw new Error("Messenger | invalid default layer")
            for (const contract of Object.values(intentContracts)) this.#validateContract(contract)
        }
        const contracts = intentContracts ? Object.values(intentContracts) : [intentContract]
        if ((contracts.some(contract => Object.keys(contract.inbound ?? {}).length) || receiveIntent !== undefined) && typeof receiveIntent !== "function") throw new Error("Messenger | invalid receive handler")
        this.#registry.set(entity, {token, owner, intentContract, intentContracts, defaultLayer, receiveIntent, subscribers: new WeakMap()})
        return true
    }

    #entry(entity) {
        const entry = this.#registry.get(entity)
        if (!entry) throw new Error("Messenger | unregistered entity: " + entity?.id)
        return entry
    }

    #verifyIdentity(entity, token) {
        const entry = this.#entry(entity)
        if (entry.token !== token) throw new Error("Messenger | invalid identity token")
        return entry
    }

    #unregister({entity, token, masterToken}) {
        if (!this.#registry.has(entity)) return false
        if (entity === this.#kuinu) throw new Error("Messenger | cannot unregister Kuinu")
        if (masterToken !== this.#masterToken) this.#verifyIdentity(entity, token)
        this.#releaseSubscriptions({declarer: entity, masterToken: this.#masterToken})
        for (const [sender, recipients] of [...this.#unifiedSubscriptions]) {
            if (sender === entity) this.#unifiedSubscriptions.delete(sender)
            for (const [recipient, sources] of [...recipients]) {
                if (recipient === entity) recipients.delete(recipient)
            }
            if (!recipients.size) this.#unifiedSubscriptions.delete(sender)
        }
        return this.#registry.delete(entity)
    }

    #contract(entry, layer) {
        if (entry.intentContracts) {
            const resolvedLayer = layer ?? entry.defaultLayer
            if (!Object.hasOwn(entry.intentContracts, resolvedLayer)) throw new Error("Messenger | unknown layer: " + resolvedLayer)
            return {layer: resolvedLayer, contract: entry.intentContracts[resolvedLayer]}
        }
        if (layer !== undefined) throw new Error("Messenger | unexpected layer")
        return {layer: undefined, contract: entry.intentContract}
    }

    #layers(entry) {
        return entry.intentContracts ? Object.entries(entry.intentContracts).map(([layer, contract]) => ({layer, contract})) : [this.#contract(entry)]
    }

    async #validateDomainAccess(sender, recipient) {
        if (await this.#authorizeIntent({sender, recipient}) !== true) throw new Error("Messenger | domain access denied")
    }

    #subscriptionAuthority({subscriber, target, token, masterToken}) {
        this.#entry(subscriber)
        this.#entry(target)
        if (masterToken !== this.#masterToken && token !== this.#masterToken) this.#verifyIdentity(subscriber, token)
    }

    #parameterRules(definition) {
        const rules = definition?.parameters
        if (rules === undefined) return undefined
        if (!rules || typeof rules !== "object" || Array.isArray(rules)) throw new Error("Messenger | invalid parameter contract")
        for (const [name, rule] of Object.entries(rules)) {
            if (!rule || typeof rule.dataType !== "string" ||
                (rule.enum !== undefined && (!Array.isArray(rule.enum) || !rule.enum.every(value => ContractHandler.validateValue(value, rule))))) {
                throw new Error("Messenger | invalid parameter declaration: " + name)
            }
        }
        return rules
    }

    #validateParameterCompatibility(outbound, inbound, intentType) {
        const supplied = this.#parameterRules(outbound)
        const expected = this.#parameterRules(inbound)
        if (supplied === undefined || expected === undefined) return

        for (const [name, rule] of Object.entries(expected)) {
            if (rule.optional !== true && (!Object.hasOwn(supplied, name) || supplied[name].optional === true)) {
                throw new Error("Messenger | missing required parameter: " + intentType + "." + name)
            }
        }

        for (const [name, rule] of Object.entries(supplied)) {
            const target = Object.hasOwn(expected, name) ? expected[name] : undefined
            if (!target || rule.dataType !== target.dataType ||
                (rule.defaultValue === null && target.defaultValue !== null) ||
                (target.enum && (!rule.enum || !rule.enum.every(value => target.enum.includes(value))))) {
                throw new Error("Messenger | incompatible parameter: " + intentType + "." + name)
            }
            if (target.format !== undefined) {
                const compatible = typeof target.format === "string"
                    ? target.format === rule.format
                    : rule.format && typeof rule.format === "object" &&
                        Object.entries(target.format).every(([key, type]) => rule.format[key] === type)
                if (!compatible) throw new Error("Messenger | incompatible parameter format: " + intentType + "." + name)
            }
        }
    }

    #validateParameters(definition, args, intentType) {
        const rules = this.#parameterRules(definition)
        if (rules === undefined) return
        if (!args || typeof args !== "object" || Array.isArray(args)) throw new Error("Messenger | expected parameter object: " + intentType)
        for (const name of Object.keys(args)) {
            if (!Object.hasOwn(rules, name)) throw new Error("Messenger | undeclared parameter: " + intentType + "." + name)
        }
        for (const [name, rule] of Object.entries(rules)) {
            if (!Object.hasOwn(args, name) || args[name] === undefined) {
                if (rule.optional === true) continue
                throw new Error("Messenger | missing parameter: " + intentType + "." + name)
            }
            if (!ContractHandler.validateValue(args[name], rule)) throw new Error("Messenger | invalid parameter: " + intentType + "." + name)
        }
    }

    #validateResultCompatibility(outbound, inbound, intentType) {
        this.#validateParameterCompatibility(outbound, inbound, intentType)
        const expected = outbound?.result
        const provided = inbound?.result
        for (const definition of [expected, provided]) {
            if (definition === undefined) continue
            if (!definition || typeof definition.dataType !== "string" ||
                (definition.enum !== undefined && (!Array.isArray(definition.enum) ||
                    !definition.enum.length || !definition.enum.every(value => ContractHandler.validateValue(value, definition))))) {
                throw new Error("Messenger | invalid result contract: " + intentType)
            }
        }
        if (!expected || !provided) return
        if (expected.dataType !== provided.dataType ||
            (provided.optional === true && expected.optional !== true) ||
            (provided.defaultValue === null && expected.defaultValue !== null &&
                (!provided.enum || provided.enum.includes(null))) ||
            (expected.enum && (!provided.enum || !provided.enum.every(value => expected.enum.includes(value))))) {
            throw new Error("Messenger | incompatible result contract: " + intentType)
        }
        if (expected.format !== undefined) {
            const compatible = typeof expected.format === "string"
                ? expected.format === provided.format
                : provided.format && typeof provided.format === "object" &&
                    Object.entries(expected.format).every(([key, type]) => provided.format[key] === type)
            if (!compatible) throw new Error("Messenger | incompatible result format: " + intentType)
        }
    }

    async #prepareSubscription(sender, recipient, intents, automatic = false) {
        const senderEntry = this.#entry(sender)
        const recipientEntry = this.#entry(recipient)
        const compatible = []
        for (const source of this.#layers(senderEntry)) {
            for (const target of this.#layers(recipientEntry)) {
                const outbound = Object.keys(source.contract.outbound ?? {})
                const inbound = Object.keys(target.contract.inbound ?? {})
                const candidates = outbound.filter(intent => inbound.includes(intent))
                for (const intentType of candidates) compatible.push({intentType, sourceLayer: source.layer, targetLayer: target.layer})
            }
        }
        if (automatic && !compatible.length) return null
        if (automatic && await this.#authorizeIntent({sender, recipient}) !== true) return null
        await this.#validateDomainAccess(sender, recipient)
        let selected = compatible
        if (intents !== undefined) {
            if (!Array.isArray(intents)) throw new Error("Messenger | invalid intent selection")
            selected = []
            for (const intent of intents) {
                const definition = typeof intent === "string" ? {intentType: intent} : intent
                const matches = compatible.filter(candidate => candidate.intentType === definition?.intentType &&
                    (definition.sourceLayer === undefined || candidate.sourceLayer === definition.sourceLayer) &&
                    (definition.targetLayer === undefined || candidate.targetLayer === definition.targetLayer))
                if (!matches.length) throw new Error("Messenger | incompatible subscription intent")
                selected.push(...matches)
            }
        }
        if (!selected.length || typeof recipientEntry.receiveIntent !== "function") throw new Error("Messenger | no compatible subscription")
        for (const {intentType, sourceLayer, targetLayer} of selected) {
            this.#validateResultCompatibility(this.#contract(senderEntry, sourceLayer).contract.outbound[intentType],
                this.#contract(recipientEntry, targetLayer).contract.inbound[intentType], intentType)
        }
        return {sender, recipient, senderEntry, recipientEntry, intents: selected}
    }

    async #subscribe({subscriber, target, token, masterToken, intents, mutual = false, reverseIntents, direction = mutual ? "mutual" : "inbound"}) {
        this.#subscriptionAuthority({subscriber, target, token, masterToken})
        if (!["inbound", "outbound", "mutual"].includes(direction)) throw new Error("Messenger | invalid subscription direction")
        if (direction !== "inbound" && masterToken !== this.#masterToken && token !== this.#masterToken &&
            this.#entry(target).owner !== subscriber) throw new Error("Messenger | outbound subscription requires target ownership")
        const subscriptions = []
        if (direction !== "outbound") subscriptions.push(await this.#prepareSubscription(target, subscriber, intents))
        if (direction !== "inbound") subscriptions.push(await this.#prepareSubscription(subscriber, target, direction === "mutual" ? reverseIntents : intents))
        for (const {sender, recipient, senderEntry, recipientEntry} of subscriptions) {
            if (this.#registry.get(sender) !== senderEntry || this.#registry.get(recipient) !== recipientEntry) throw new Error("Messenger | subscription entity unavailable")
        }
        for (const {senderEntry, recipient, recipientEntry, intents} of subscriptions) {
            this.#storeSubscription({senderEntry, recipient, recipientEntry, intents})
        }
        return true
    }

    #storeSubscription({senderEntry, recipient, recipientEntry, intents}) {
        const previous = senderEntry.subscribers.get(recipient)
        const merged = previous?.recipientEntry === recipientEntry ? [...previous.intents] : []
        for (const intent of intents) {
            if (!merged.some(existing => existing.intentType === intent.intentType && existing.sourceLayer === intent.sourceLayer && existing.targetLayer === intent.targetLayer)) merged.push(intent)
        }
        senderEntry.subscribers.set(recipient, {recipientEntry, intents: merged})
    }

    async #connectInstantiation({owner, sender, recipient, intents, masterToken, automatic = false}) {
        if (masterToken !== this.#masterToken) throw new Error("Messenger | invalid master token")
        const ownerEntry = this.#entry(owner)
        if (automatic && (recipient !== owner || intents !== undefined)) throw new Error("Messenger | invalid automatic subscription")
        if (![sender, recipient].every(entity => entity === owner || this.#entry(entity).owner === owner) || sender === recipient) {
            throw new Error("Messenger | instantiation subscription requires owned endpoints")
        }
        const subscription = await this.#prepareSubscription(sender, recipient, intents, automatic)
        if (!subscription) return false
        const {senderEntry, recipientEntry} = subscription
        if (this.#registry.get(owner) !== ownerEntry || this.#registry.get(sender) !== senderEntry || this.#registry.get(recipient) !== recipientEntry) {
            throw new Error("Messenger | subscription entity unavailable")
        }
        this.#storeSubscription(subscription)
        if (automatic) {
            this.#storeUnifiedSubscription({
                subscription,
                source: "framework-policy:automatic-owner:" + (sender.id ?? "") + ":" + (recipient.id ?? ""),
                provenance: "framework-policy"
            })
        }
        return true
    }

    async #connectOwned({owner, token, sender, recipient, intents}) {
        this.#verifyIdentity(owner, token)
        if (![sender, recipient].every(entity => entity === owner || this.#entry(entity).owner === owner)) {
            throw new Error("Messenger | connection requires ownership of both endpoints")
        }
        const subscription = await this.#prepareSubscription(sender, recipient, intents)
        const {senderEntry, recipientEntry} = subscription
        if (this.#registry.get(sender) !== senderEntry || this.#registry.get(recipient) !== recipientEntry) throw new Error("Messenger | subscription entity unavailable")
        this.#storeSubscription(subscription)
        return true
    }

    #unsubscribe(args) {
        this.#subscriptionAuthority(args)
        return this.#entry(args.target).subscribers.delete(args.subscriber)
    }

    async #setConnection({sender, recipient, masterToken, mutual = false, intents, reverseIntents}) {
        if (masterToken !== this.#masterToken) throw new Error("Messenger | invalid master token")
        return await this.#subscribe({subscriber: recipient, target: sender, masterToken, mutual, intents, reverseIntents})
    }

    #isAncestor(ancestor, entity) {
        const visited = new Set()
        let current = this.#registry.get(entity)?.owner
        while (current && !visited.has(current)) {
            if (!this.#registry.has(current)) return false
            if (current === ancestor) return true
            visited.add(current)
            current = this.#registry.get(current)?.owner
        }
        return false
    }

    async #classKey(sender, recipient) {
        if (typeof this.#resolveClassIdentity !== "function") return null
        const senderClass = await this.#resolveClassIdentity(sender)
        const recipientClass = await this.#resolveClassIdentity(recipient)
        if (typeof senderClass !== "string" || !senderClass ||
            typeof recipientClass !== "string" || !recipientClass) return null
        return JSON.stringify([senderClass, recipientClass])
    }

    // Class subscriptions use immutable Registry declarations, not live representatives.
    // Component callers may declare only relationships involving their own class.
    async #subscribeClasses({sender, recipient, intents, masterToken, requestor, token}) {
        const privileged = masterToken === this.#masterToken
        const requestorEntry = privileged ? undefined : this.#verifyIdentity(requestor, token)
        if (!Array.isArray(intents) || !intents.length) throw new Error("Messenger | explicit class intents required")
        if (typeof this.#resolveClassSubscription !== "function") throw new Error("Messenger | class subscription resolver unavailable")
        const resolved = await this.#resolveClassSubscription({sender, recipient})
        if (!privileged) {
            const requestorClass = await this.#resolveClassIdentity(requestor)
            if (this.#registry.get(requestor) !== requestorEntry ||
                ![resolved.sender.id, resolved.recipient.id].includes(requestorClass)) {
                throw new Error("Messenger | class subscription requires endpoint authority")
            }
        }
        const compatible = []
        for (const [sourceLayer, source] of Object.entries(resolved.sender.declarations)) {
            for (const [targetLayer, target] of Object.entries(resolved.recipient.declarations)) {
                for (const intentType of Object.keys(source.intentContract?.outbound ?? {})) {
                    if (Object.hasOwn(target.intentContract?.inbound ?? {}, intentType)) {
                        compatible.push({intentType, sourceLayer, targetLayer})
                    }
                }
            }
        }
        const selected = []
        for (const intent of intents) {
            const definition = typeof intent === "string" ? {intentType: intent} : intent
            const matches = compatible.filter(candidate => candidate.intentType === definition?.intentType &&
                (definition.sourceLayer === undefined || candidate.sourceLayer === definition.sourceLayer) &&
                (definition.targetLayer === undefined || candidate.targetLayer === definition.targetLayer))
            if (!matches.length) throw new Error("Messenger | incompatible class subscription intent")
            selected.push(...matches)
        }
        if (!privileged && this.#registry.get(requestor) !== requestorEntry) throw new Error("Messenger | subscription requestor unavailable")
        for (const {intentType, sourceLayer, targetLayer} of selected) {
            this.#validateResultCompatibility(resolved.sender.declarations[sourceLayer].intentContract.outbound[intentType],
                resolved.recipient.declarations[targetLayer].intentContract.inbound[intentType], intentType)
        }
        const key = JSON.stringify([resolved.sender.id, resolved.recipient.id])
        const declared = this.#classSubscriptions.get(key) ?? []
        for (const intent of selected) {
            if (!declared.some(existing => existing.intentType === intent.intentType &&
                existing.sourceLayer === intent.sourceLayer && existing.targetLayer === intent.targetLayer)) declared.push(intent)
        }
        this.#classSubscriptions.set(key, declared)
        return true
    }

    #validateSubscription(senderEntry, recipientEntry, recipient, intentType, sourceLayer, targetLayer, classKey, sender) {
        const subscription = senderEntry.subscribers.get(recipient)
        const matches = intent => intent.intentType === intentType && intent.sourceLayer === sourceLayer && intent.targetLayer === targetLayer
        if (subscription?.recipientEntry === recipientEntry && subscription.intents.some(matches)) return
        const unified = this.#unifiedSubscriptions.get(sender)?.get(recipient)
        if (unified) {
            for (const data of unified.values()) {
                if (data.sender === sender && data.recipient === recipient &&
                    data.intents.some(matches)) return
            }
        }
        if (classKey &&
            (this.#isAncestor(sender, recipient) || this.#isAncestor(recipient, sender)) &&
            this.#classSubscriptions.get(classKey)?.some(matches)) return
        throw new Error("Messenger | intent not subscribed: " + intentType)
    }

    async #dispatch({sender, recipient, token, intentType, args = {}, async = true, strict = false, sourceLayer, targetLayer}) {
        const senderEntry = this.#verifyIdentity(sender, token)
        const recipientEntry = this.#entry(recipient)
        this.#assertAlive(sender)
        this.#assertAlive(recipient)
        const source = this.#contract(senderEntry, sourceLayer)
        const target = this.#contract(recipientEntry, targetLayer)
        if (typeof intentType !== "string" || !intentType) throw new Error("Messenger | invalid intent")
        if (!Object.hasOwn(source.contract.outbound ?? {}, intentType)) throw new Error("Messenger | undeclared outbound intent")
        if (!Object.hasOwn(target.contract.inbound ?? {}, intentType)) throw new Error("Messenger | undeclared inbound intent")
        const classKey = this.#classSubscriptions.size ? await this.#classKey(sender, recipient) : null
        this.#validateSubscription(senderEntry, recipientEntry, recipient, intentType, source.layer, target.layer, classKey, sender)
        await this.#validateDomainAccess(sender, recipient)
        if (this.#registry.get(sender) !== senderEntry || this.#registry.get(recipient) !== recipientEntry) throw new Error("Messenger | dispatch entity unavailable")
        this.#validateSubscription(senderEntry, recipientEntry, recipient, intentType, source.layer, target.layer, classKey, sender)
        const senderClass = await this.#resolveClassIdentity?.(sender)
        if (this.#registry.get(sender) !== senderEntry || this.#registry.get(recipient) !== recipientEntry) throw new Error("Messenger | dispatch entity unavailable")
        this.#validateSubscription(senderEntry, recipientEntry, recipient, intentType, source.layer, target.layer, classKey, sender)
        this.#validateParameters(source.contract.outbound[intentType], args, intentType)
        this.#validateParameters(target.contract.inbound[intentType], args, intentType)
        const execute = async () => {
            this.#assertAlive(sender)
            this.#assertAlive(recipient)
            const finish = this.#beginExecution([sender, recipient])
            try {
                const response = await recipientEntry.receiveIntent({intent: intentType, args, async: true, strict, sourceLayer: source.layer, targetLayer: target.layer, senderId: sender.id, senderClass})
                if (!response || !["executed", "ignored", "failed"].includes(response.outcome)) {
                    throw new Error("Messenger | invalid execution response: " + intentType)
                }
                if (response.outcome === "executed") {
                    for (const definition of [target.contract.inbound[intentType]?.result, source.contract.outbound[intentType]?.result]) {
                        if (definition === undefined) continue
                        if (!definition || typeof definition.dataType !== "string") throw new Error("Messenger | invalid result contract: " + intentType)
                        if (response.result === undefined && definition.optional === true) continue
                        if (!ContractHandler.validateValue(response.result, definition)) throw new Error("Messenger | invalid intent result: " + intentType)
                    }
                }
                return response
            } finally {
                finish()
            }
        }
        if (async) return await execute()
        execute().catch(error => console.error("Messenger | asynchronous intent failed", error))
        return {outcome: "accepted"}
    }

    async #sendIntent({intent = {}, ancestor, ...args}) {
        this.#assertAlive(args.sender)
        if (ancestor !== undefined) {
            this.#verifyIdentity(args.sender, args.token)
            if (args.recipient !== undefined || typeof ancestor?.domain !== "string" || typeof ancestor?.className !== "string") throw new Error("Messenger | invalid ancestor selector")
            const classId = ancestor.domain + "." + ancestor.className
            const visited = new Set()
            let current = this.#entry(args.sender).owner
            while (current && !visited.has(current) && this.#registry.has(current)) {
                visited.add(current)
                if (await this.#resolveClassIdentity(current) === classId) {
                    if (!this.#isAncestor(current, args.sender)) throw new Error("Messenger | ancestor unavailable")
                    args.recipient = current
                    break
                }
                current = this.#registry.get(current)?.owner
            }
            if (!args.recipient) throw new Error("Messenger | ancestor not found: " + classId)
        }
        return await this.#dispatch({...args, args: intent})
    }

    async #executeActions({sender, token, sequence, sourceLayer}) {
        this.#assertAlive(sender)
        this.#verifyIdentity(sender, token)
        const {execution = "sequential", actions} = Array.isArray(sequence) ? {actions: sequence} : sequence ?? {}
        if (!Array.isArray(actions) || !["sequential", "parallel"].includes(execution)) throw new Error("Messenger | invalid sequence")
        const execute = async ({target, instance = "unique", action, args = {}, targetLayer}) => {
            const recipients = await this.#resolveTargets({sender, target, instance})
            if (!Array.isArray(recipients) || !recipients.length) throw new Error("Messenger | target unavailable")
            const results = []
            for (const recipient of recipients) {
                if (!(await this.#resolveTargets({sender, target, instance})).includes(recipient)) throw new Error("Messenger | target unavailable")
                const response = await this.#dispatch({sender, recipient, token, intentType: action, args, strict: true, sourceLayer, targetLayer})
                if (response.outcome !== "executed") {
                    const error = new Error("Messenger | action sequence interrupted: " + action)
                    error.response = response
                    throw error
                }
                results.push(instance === "all" ? {recipientId: recipient.id, response} : response)
            }
            return instance === "all" ? results : results[0]
        }
        if (execution === "parallel") return await Promise.all(actions.map(execute))
        const results = []
        for (const action of actions) results.push(await execute(action))
        return results
    }
}
