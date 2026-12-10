// -------------------------------------------------------------------------------------------------------------------------------------
//         KUINU | StateMachine   
// -------------------------------------------------------------------------------------------------------------------------------------
//
//  StateMachine:
//       - is the main state management concept of InteractionComponents and Orchestrators
//       - keeps the interaction patterns deterministic, predictably and reproducible, while providing the max amount of flexibility
// 
// -------------------------------------------------------------------------------------------------------------------------------------


export class StateMachine {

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
        if (!parent) {console.error(`[Lifecycle] | no parent defined!`)}
        if (!token) {console.error(`[Lifecycle] ${parent.id} | token is missing!`)}
        if (!lifecycleDefinition) {console.error(`[Lifecycle] ${parent.id} | no lifecycleDefinition defined!`)}

        this.#onStateChanged = onStateChanged
        this.#parent = parent
        this.#layer = layer
        this.#token = token
        this.#current = lifecycleDefinition?.defaultState
        this.#rules = lifecycleDefinition?.rules || {
            Default: {
                definition: {id: 0, priority: 0},
                actions: {
                    default: {target: "Default", action: async () => {}},
                },
            },      
        }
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

        const currentState = this.#current
        const stateRules = this.#rules?.[currentState]?.actions
        const targetAction = stateRules?.[action]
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
            if (!interState || !targetState || !this.#rules[interState] || !this.#rules[targetState]) {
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

            if (hasTransition) {
                revision = ++this.#revision
                this.#current = interState
            }

            if (typeof targetFunction === "function") {
                //console.warn("StateMachine - running", action, "mode", async)
                if (async) {parameterOut = await targetFunction(parameters)}
                else {parameterOut = targetFunction(parameters)}
            }

            if (hasTransition && this.#revision === revision) {
                this.#current = targetState
                this.#revision++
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
            if (hasTransition && revision !== undefined) await this.#onStateChanged?.()
        }


        if (response) return {outcome: "executed", result: parameterOut, context: {previousState: currentState, currentState: this.#current}}
        return parameterOut
    }

    #verifyToken(token) {
        if (token === this.#token) {return true}
        else {return false}            
    }

}