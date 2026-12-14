/**
 * @kuinuComponent
 * @name StateMachine
 * @file public/kuinuCore/StateMachine.js
 *
 * @purpose
 * Executes declared state-dependent actions for an individual framework or application component layer.
 *
 * @responsibilities
 * - Validate and snapshot state and action declarations
 * - Authorize transitions using the instance token
 * - Evaluate guards before state mutation
 * - Prevent duplicate action execution and stale transition completion
 * - Report executed, ignored or failed outcomes when requested
 * - Notify observers of state changes
 *
 * @interfaces
 * - Kuinu, Orchestrator, InteractionComponent and FabElement: behavioral declarations and transition calls
 * - ModuleRegistry: lifecycle binding
 * - InstanceLifecycle via callbacks: admission and execution tracking
 * - State observers: nonblocking notifications
 *
 * @architecturalContext
 * Behavioral state is independent of framework instance lifetime. Independent actions may overlap. Failed actions do not implicitly roll back intermediate states. Observer failures do not override action results.
 *
 * @internalStructure
 * - Immutable rule snapshot
 * - Current state and revision counter
 * - Running action set
 * - Guard and transition execution pipeline
 * - Priority accessor and observer notification
 */

const lifecycleGuards = new WeakMap()
const executionTrackers = new WeakMap()

export class StateMachine {
    static declaration = {
        "identity": {
            "id": "StateMachine",
            "name": "StateMachine",
            "type": "Infrastructure"
        },
        "semantics": {
            "purpose": "Execute declared state-dependent actions",
            "description": "Validates state and action declarations, evaluates guards, tracks execution and prevents stale completion. Failed actions do not implicitly roll back intermediate states."
        },
        "properties": {},
        "relations": {
            "implements": [
                "behavioralExecution"
            ],
            "uses": [
                "instanceLifetime"
            ]
        }
    }

    static bindLifecycle(entity, assertAlive, beginExecution) {
        if (lifecycleGuards.has(entity) || typeof assertAlive !== "function") throw new Error("StateMachine | invalid lifecycle binding")
        lifecycleGuards.set(entity, assertAlive)
        if (typeof beginExecution === "function") executionTrackers.set(entity, beginExecution)
    }

    #assertAlive() {
        lifecycleGuards.get(this.#parent)?.(this.#parent)
    }

    // ------------------------------------------------------------------------------------------------------------------------------------
    //          Public API
    // -------------------------------------------------------------------------------------------------------------------------------------

    get current() {
        return this.#current
    }


    get priority() {return this.#rules?.[this.#current]?.definition?.priority ?? 0}

    is(state) {
        return this.#current === state
    }

    // ------------------------------------------------------------------------------------------------------------------------------------
    //         Protected API
    // -------------------------------------------------------------------------------------------------------------------------------------
    
    async transition(args) {
        return await this.#transition(args)
    }  
    
    // ------------------------------------------------------------------------------------------------------------------------------------
    //         Internal Properties
    // -------------------------------------------------------------------------------------------------------------------------------------    

    #current
    #layer

    // NADIRA — LAYER MIGRATION: optional diagnostic identity; state remains instance-local.
    get #diagnosticId() {
        return this.#layer === undefined ? this.#parent.id : `${this.#parent.id}:${this.#layer}`
    }
    #token
    #parent
    #rules
    #onStateChanged

    #revision = 0
    #runningActions = new Set()   
    
    // ------------------------------------------------------------------------------------------------------------------------------------
    //      Constructor
    // -------------------------------------------------------------------------------------------------------------------------------------            

    constructor({parent, token, lifecycleDefinition, layer, onStateChanged}) {
        if (!parent || !token || !lifecycleDefinition) throw new Error("StateMachine | parent, token and lifecycleDefinition required")
        if (!lifecycleDefinition.rules || !Object.hasOwn(lifecycleDefinition.rules, lifecycleDefinition.defaultState)) throw new Error("StateMachine | invalid default state")
        if (onStateChanged !== undefined && typeof onStateChanged !== "function") throw new Error("StateMachine | invalid state change observer")

        this.#onStateChanged = onStateChanged
        this.#parent = parent
        this.#layer = layer
        this.#token = token
        this.#current = lifecycleDefinition?.defaultState
        this.#rules = this.#validateRules(lifecycleDefinition.rules)

    }
       

    // ------------------------------------------------------------------------------------------
    //      Internal Functions
    // ------------------------------------------------------------------------------------------

    async #transition({requestor, action, parameters = {}, token, async = true, strict = false, response = false}) {

        if (!requestor) {
            console.error(`[${this.#diagnosticId}-Lifecycle] transition | no requestor defined.`)
            if (strict || response) throw new Error("StateMachine | action rejected: " + action)
            return
        }

        if (!this.#verifyToken(token)) {
            console.error(`[${this.#diagnosticId}-Lifecycle] transition | invalid token was presented!`)
            if (strict || response) throw new Error("StateMachine | action rejected: " + action)
            return
        }

        this.#assertAlive()
        const currentState = this.#current
        const admissionRevision = this.#revision
        const stateRules = this.#rules?.[currentState]?.actions
        const targetAction = stateRules && Object.hasOwn(stateRules, action) ? stateRules[action] : undefined
        const ignored = (reason, cause) => {
            const allowedStates = Object.entries(this.#rules).filter(([, rule]) => Object.hasOwn(rule.actions ?? {}, action)).map(([state]) => state)
            const availableActions = Object.keys(this.#rules?.[this.#current]?.actions ?? {})
            const context = {reason, action, previousState: currentState, currentState: this.#current, allowedStates, availableActions}
            if (cause !== undefined) context.cause = cause
            console.warn(`[${this.#diagnosticId}-Lifecycle] transition | ${reason}: action "${action}" in state "${this.#current}"`, context)
            return response ? {outcome: "ignored", context} : undefined
        }

        if (!action || !targetAction) {
            if (strict && !response) throw new Error("StateMachine | action rejected: " + action)
            return ignored("actionNotAvailable")
        }

        // Prevent duplicate running actions
        if (this.#runningActions.has(action)) {
            if (strict && !response) throw new Error("StateMachine | action rejected: " + action)
            return ignored("actionAlreadyRunning")
        }

        // Validate transition definition
        const interState = targetAction.interState
        const targetState = targetAction.target
        const targetFunction = targetAction.action
        const hasTransition = (interState !== undefined || targetState !== undefined)

        if (hasTransition) {
            if ((interState != null && !Object.hasOwn(this.#rules, interState)) || !Object.hasOwn(this.#rules, targetState)) {
                console.error(`[${this.#diagnosticId}-Lifecycle] transition | invalid transition definition for action "${action}"`)
                if (strict || response) throw new Error("StateMachine | action rejected: " + action)
                return
            }
        }

        if (targetFunction !== null && targetFunction !== undefined && typeof targetFunction !== "function") {
            console.error(`[${this.#diagnosticId}-Lifecycle] transition | invalid action function for "${action}"`)
            if (strict || response) throw new Error("StateMachine | action rejected: " + action)
            return
        }


        // Execute transition
        const track = executionTrackers.get(this.#parent)
        const finish = track ? track([this.#parent]) : () => {}
        this.#runningActions.add(action)

        let parameterOut
        let revision

        try {

            // A guard runs before any state mutation, under the action's duplicate-execution lock.
            if (targetAction.guard !== undefined) {
                if (typeof targetAction.guard !== "function") throw new Error("StateMachine | invalid action guard")
                const guardResult = await targetAction.guard(parameters)
                if (!guardResult || guardResult?.outcome === "ignored" || guardResult?.outcome === "failed") {
                    if (strict && !response) throw new Error("StateMachine | action guard rejected: " + action)
                    return ignored("guardRejected", guardResult && typeof guardResult === "object" ? guardResult : undefined)
                }
            }

            this.#assertAlive()
            if (this.#revision !== admissionRevision) {
                if (strict && !response) throw new Error("StateMachine | state changed during guard")
                return ignored("stateChangedDuringGuard")
            }

            if (hasTransition) {
                revision = ++this.#revision
                const previousState = this.#current
                if (interState != null) {
                    this.#current = interState
                    if (previousState !== interState) this.#notifyStateChanged(previousState, interState)
                }
            }

            if (typeof targetFunction === "function") {
                //console.warn("StateMachine - running", action, "mode", async)
                parameterOut = await targetFunction(parameters)
            }

            if (hasTransition && this.#revision === revision) {
                const previousState = this.#current
                this.#current = targetState
                this.#revision++
                if (previousState !== targetState) this.#notifyStateChanged(previousState, targetState)
            }

        }
        catch (error) {
            if (!response || strict) throw error
            console.error(`[${this.#diagnosticId}-Lifecycle] action execution failed`, error)
            return {outcome: "failed", context: {reason: "executionFailed", previousState: currentState, currentState: this.#current}}
        }
        finally {
            //console.warn("StateMachine - killing", action)
            this.#runningActions.delete(action)
            finish()

        }


        if (response) return {outcome: "executed", result: parameterOut, context: {previousState: currentState, currentState: this.#current}}
        return parameterOut
    }

    #validateRules(rules) {
        if (typeof rules !== "object" || Array.isArray(rules)) throw new Error("StateMachine | invalid rules")
        const validated = Object.create(null)
        for (const [state, rule] of Object.entries(rules)) {
            if (!rule || typeof rule !== "object" || Array.isArray(rule)) throw new Error("StateMachine | invalid state: " + state)
            const actions = Object.create(null)
            if (rule.actions !== undefined && (!rule.actions || typeof rule.actions !== "object" || Array.isArray(rule.actions))) throw new Error("StateMachine | invalid actions: " + state)
            for (const [name, definition] of Object.entries(rule.actions ?? {})) {
                if (!definition || typeof definition !== "object" || Array.isArray(definition)) throw new Error("StateMachine | invalid action: " + name)
                const {interState, target, action, guard} = definition
                if (interState !== undefined || target !== undefined) {
                    if ((interState != null && (typeof interState !== "string" || !Object.hasOwn(rules, interState))) || typeof target !== "string" || !Object.hasOwn(rules, target)) throw new Error(`StateMachine | [${this.#parent.id}:${this.#parent.constructor.name}] layer=${this.#layer ?? "internal"} | invalid transition: ${state}.${name} (interState=${String(interState)}, target=${String(target)})`)
                }
                if (action != null && typeof action !== "function") throw new Error("StateMachine | invalid action function: " + name)
                if (guard !== undefined && typeof guard !== "function") throw new Error("StateMachine | invalid guard: " + name)
                actions[name] = Object.freeze({...definition})
            }
            validated[state] = Object.freeze({...rule, definition: Object.freeze({...rule.definition}), actions: Object.freeze(actions)})
        }
        return Object.freeze(validated)
    }

    #notifyStateChanged(previousState, currentState) {
        try {
            Promise.resolve(this.#onStateChanged?.({previousState, currentState})).catch(error => {
                console.error("StateMachine | state change notification failed", error)
            })
        } catch (error) {
            console.error("StateMachine | state change notification failed", error)
        }
    }

    #verifyToken(token) {
        if (token && token === this.#token) {return true}
        else {return false}            
    }

}