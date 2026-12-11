// Framework instance lifecycle, independent of application state machines.
export class InstanceLifecycle {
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

    requestDestruction({entity, requestor, ownedInstances, cleanup}) {
        this.assertAlive(requestor)
        const completion = this.destroyTree({entity, requestor, ownedInstances, cleanup})
        // Acceptance never waits for completion, including when called from an admitted action.
        completion.catch(error => console.error("Lifecycle | destruction failed", error))
        return Object.freeze({outcome: "accepted", state: this.state(entity)})
    }

    destroyTree({entity, requestor, ownedInstances, cleanup}) {
        if (typeof ownedInstances !== "function" || typeof cleanup !== "function") {
            throw new Error("Lifecycle | ownership lookup and cleanup required")
        }
        return this.destroy({entity, requestor, cleanup: async target => {
            const children = await ownedInstances(target)
            if (!Array.isArray(children)) throw new Error("Lifecycle | invalid ownership snapshot")
            // Admit every child before awaiting completion of any sibling.
            const results = await Promise.allSettled(children.map(async child =>
                this.destroyTree({entity: child, requestor: target, ownedInstances, cleanup})
            ))
            const failures = results.filter(result => result.status === "rejected").map(result => result.reason)
            // Retain the owner and its resources if any descendant failed cleanup.
            if (failures.length === 1) throw failures[0]
            if (failures.length > 1) throw new AggregateError(failures, "Lifecycle | descendant destruction failed")
            await cleanup(target)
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
