// Framework instance lifecycle, independent of application state machines.
export class InstanceLifecycle {
    #instances = new WeakMap()

    register(entity, owner) {
        if (!entity || !owner || this.#instances.has(entity)) {
            throw new Error("Lifecycle | invalid instance registration")
        }
        this.assertAlive(owner)
        this.#instances.set(entity, {owner, state: "Alive", destruction: null})
    }

    state(entity) {
        return this.#instances.get(entity)?.state
    }

    assertAlive(entity) {
        const state = this.state(entity)
        if (state !== undefined && state !== "Alive") {
            throw new Error("Lifecycle | instance is not alive: " + entity.id)
        }
    }

    failRegistration(entity) {
        const record = this.#instances.get(entity)
        if (record?.state === "Alive") record.state = "InitializationFailed"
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
                await cleanup(entity)
                record.state = "Destroyed"
            } catch (error) {
                record.state = "DestructionFailed"
                throw error
            }
        })
        return record.destruction
    }
}
