/**
 * @kuinuComponent
 * @name InstanceLifecycle
 * @file public/kuinuCore/InstanceLifecycle.js
 *
 * @purpose
 * Tracks framework instance ownership, execution admission and permanent destruction independently of application state machines.
 *
 * @responsibilities
 * - Register instance ownership and lifecycle state
 * - Reject new work involving closing ownership subtrees
 * - Track admitted executions until settlement
 * - Authorize destruction and status queries by owner identity
 * - Separate immediate acceptance from asynchronous completion
 * - Prepare the subtree before descendant-first cleanup
 *
 * @interfaces
 * - ModuleRegistry: registration and ownership lookup
 * - Kuinu: destruction coordination and resource cleanup callbacks
 * - Gate, Messenger, StateMachine, ContractHandler and FabElement via runtime bindings: admission and execution tracking
 *
 * @architecturalContext
 * Does not define application behavior or directly release DOM and communication resources. Cleanup is delegated. Settlement is cooperative and failure is terminal. Overlapping destruction and detached asynchronous work remain integration concerns.
 *
 * @internalStructure
 * - WeakMap of instance records
 * - Ancestor-aware admission checks
 * - Execution completion tracking
 * - Owner-authorized request and status methods
 * - Subtree discovery, preparation and cleanup
 * - Terminal success and failure recording
 */

export class InstanceLifecycle {
    static declaration = {
        "identity": {
            "id": "InstanceLifecycle",
            "name": "InstanceLifecycle",
            "type": "Infrastructure"
        },
        "semantics": {
            "purpose": "Govern instance lifetime",
            "description": "Tracks ownership, admission and execution settlement; coordinates owner-authorized permanent destruction with delegated descendant-first cleanup."
        },
        "properties": {},
        "relations": {
            "implements": [
                "instanceLifetime"
            ],
            "uses": [
                "ownership"
            ],
            "distinguishesFrom": [
                "behavioralExecution"
            ]
        }
    }

    #instances = new WeakMap()

    register(entity, owner) {
        if (!entity || !owner || this.#instances.has(entity)) {
            throw new Error("Lifecycle | invalid instance registration")
        }
        this.assertAlive(owner)
        this.#instances.set(entity, {owner, state: "Alive", destruction: null, failure: undefined, executions: new Set()})
    }

    state(entity) {
        return this.#instances.get(entity)?.state
    }

    isAlive(entity) {
        let current = entity
        while (current) {
            const record = this.#instances.get(current)
            if (!record) break
            if (record.state !== "Alive") return false
            current = record.owner
        }
        return true
    }

    assertAlive(entity) {
        // An ancestor entering destruction immediately closes admission for its subtree.
        let current = entity
        while (current) {
            const record = this.#instances.get(current)
            if (!record) break
            if (record.state !== "Alive") {
                throw new Error("Lifecycle | instance or owner is not alive: " + entity.id)
            }
            current = record.owner
        }
    }

    beginExecution(entities) {
        const records = [...new Set(entities)].map(entity => {
            this.assertAlive(entity)
            return this.#instances.get(entity)
        }).filter(Boolean)
        let finish
        const completion = new Promise(resolve => {finish = resolve})
        for (const record of records) record.executions.add(completion)
        return () => {
            for (const record of records) record.executions.delete(completion)
            finish()
        }
    }

    failRegistration(entity) {
        const record = this.#instances.get(entity)
        if (record?.state === "Alive") record.state = "InitializationFailed"
    }

    destructionStatus({entity, requestor}) {
        const record = this.#instances.get(entity)
        if (!record || record.owner !== requestor) throw new Error("Lifecycle | unauthorized destruction status")
        return Object.freeze({state: record.state, ...(record.state === "DestructionFailed" ? {error: record.failure} : {})})
    }

    requestDestruction({entity, requestor, ownedInstances, prepare, cleanup}) {
        this.assertAlive(requestor)
        const completion = this.destroyTree({entity, requestor, ownedInstances, prepare, cleanup})
        // Acceptance never waits for completion, including when called from an admitted action.
        completion.catch(error => console.error("Lifecycle | destruction failed", error))
        return Object.freeze({outcome: "accepted", state: this.state(entity)})
    }

    destroyTree({entity, requestor, ownedInstances, prepare = async () => {}, cleanup}) {
        if (typeof ownedInstances !== "function" || typeof prepare !== "function" || typeof cleanup !== "function") {
            throw new Error("Lifecycle | ownership lookup, preparation and cleanup required")
        }
        return this.destroy({entity, requestor, cleanup: async target => {
            const nodes = []
            const collect = async (current, owner) => {
                const record = this.#instances.get(current)
                if (!record || record.owner !== owner) throw new Error("Lifecycle | invalid subtree ownership")
                if (current !== target && record.destruction) {
                    await record.destruction
                    return
                }
                nodes.push(current)
                const children = await ownedInstances(current)
                if (!Array.isArray(children)) throw new Error("Lifecycle | invalid ownership snapshot")
                for (const child of children) await collect(child, current)
            }
            await collect(target, requestor)
            // Ancestor closure prevents new admission throughout this snapshot.
            await Promise.all(nodes.flatMap(current => [...this.#instances.get(current).executions]))
            // Complete all structural preparation before releasing any resources.
            for (const current of nodes) await prepare(current)
            for (const current of nodes.reverse()) {
                if (current === target) await cleanup(current)
                else await this.destroy({entity: current, requestor: this.#instances.get(current).owner, cleanup})
            }
        }})
    }

    destroy({entity, requestor, cleanup}) {
        const record = this.#instances.get(entity)
        if (!record || record.owner !== requestor) {
            throw new Error("Lifecycle | unauthorized destruction")
        }
        if (record.destruction) return record.destruction
        if (typeof cleanup !== "function") throw new Error("Lifecycle | cleanup required")
        record.state = "Destroying"
        record.destruction = Promise.resolve().then(async () => {
            try {
                await Promise.all([...record.executions])
                await cleanup(entity)
                record.state = "Destroyed"
            } catch (error) {
                record.failure = error
                record.state = "DestructionFailed"
                throw error
            }
        })
        return record.destruction
    }
}
