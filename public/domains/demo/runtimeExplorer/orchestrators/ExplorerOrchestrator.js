import { Orchestrator } from "kuinu/Orchestrator.js"
import {buildAuthorizedProjection, findAuthorizedSemanticMatches} from "../authorizedProjection.js"

/**
 * Runtime Explorer controller. Only the existing caller-bound semantic adapter is used;
 * private registry snapshots and raw instances never cross into the interaction layer.
 */
export class ExplorerOrchestrator extends Orchestrator {
    static declaration = {
        layer: "ExplorerOrchestrator",
        semantics: {purpose: "Coordinate authorized, read-only runtime semantic exploration", userGoal: "Explore authorized runtime semantics", guidance: "Use only authorized read-only semantic evidence."},
        intentContract: {
            inbound: {activate: {}, refreshRequested: {}, inspectRequested: {}, promptSubmitted: {}},
            outbound: {applyView: {}, applyDetails: {}, applyAgentResult: {}}
        }
    }

    #page = null
    #snapshot = null
    #generation = 0
    #orchestrator = this.defineOrchestrator({
        layer: ExplorerOrchestrator.declaration.layer,
        dataModel: () => ({}),
        intentMapping: () => ({inbound: {
            activate: [{action: "activate"}],
            refreshRequested: [{action: "refresh"}],
            inspectRequested: [{action: "inspect"}],
            promptSubmitted: [{action: "prompt"}]
        }}),
        stateMachine: () => ({defaultState: "Instantiated", rules: {
            Instantiated: {definition: {id: 0, priority: -1}, actions: {
                activate: {interState: "Activating", target: "Active", action: async () => {
                    this.#page = await this.#orchestrator.instantiateInteractionComponent({
                        id: "ExplorerPageIC", className: "ExplorerPageIC", domain: "kuinu.demo", contract: {},
                        subscriptions: {outbound: ["applyView", "applyDetails", "applyAgentResult"]}
                    })
                    await this.#present()
                    await this.#refresh()
                }}
            }},
            Activating: {definition: {id: 1, priority: -1}, actions: {}},
            Active: {definition: {id: 2, priority: -1}, actions: {
                activate: {interState: "Active", target: "Active", action: async () => {
                    await this.#present()
                    await this.#refresh()
                }},
                refresh: {interState: "Active", target: "Active", action: async () => await this.#refresh()},
                inspect: {interState: "Active", target: "Active", action: async args => await this.#inspect(args)},
                prompt: {interState: "Active", target: "Active", action: async args => await this.#prompt(args)}
            }}
        }})
    })

    async #present() {
        return this.#orchestrator.requestPresentation({claims: [{id: "ExplorerPageIC", slot: "main", policy: "Replace"}]})
    }

    async #deliver(intentType, intent) {
        return this.#orchestrator.sendIntent({recipient: this.#page, intentType, intent})
    }

    async #refresh() {
        const generation = ++this.#generation
        try {
            // discoverSemantics returns a caller-filtered bounded set, never a registry dump.
            const nodes = await this.discoverSemantics({limit: 100})
            const descriptions = await Promise.all(nodes.map(node =>
                this.describeSemantics({semanticId: node.id})))
            if (generation !== this.#generation) return
            const snapshot = buildAuthorizedProjection(nodes, descriptions)
            this.#snapshot = snapshot
            await this.#deliver("applyView", {snapshot, status: "ready"})
        } catch (error) {
            if (generation !== this.#generation) return
            // Invalidate the previous authorization-filtered view on failure.
            this.#snapshot = null
            await this.#deliver("applyView", {snapshot: {revision: null, nodes: [], edges: [],
                limitations: ["Authorization or discovery unavailable. No private fallback."]}, status: "error"})
            console.warn("[Runtime Explorer] authorized discovery failed", error)
        }
    }

    async #inspect({nodeId} = {}) {
        // The selected ID must belong to the current caller-filtered projection.
        // Revalidation through the caller-bound Gate alone is not enough when
        // previous views have become stale or the current projection is bounded.
        if (typeof nodeId !== "string" ||
            !this.#snapshot?.nodes.some(node => node.id === nodeId)) {
            await this.#deliver("applyDetails", {details: {status: "unavailable"}, revision: null})
            return
        }
        try {
            const result = await this.describeSemantics({semanticId: nodeId})
            const allowedEdges = new Set(this.#snapshot.edges.map(edge => edge.id))
            const details = result?.status === "resolved" && result.node?.id === nodeId ?
                {id: nodeId, kind: result.node.kind, edges: (result.edges ?? [])
                    .filter(edge => allowedEdges.has(JSON.stringify([edge.from, edge.type, edge.to])))
                    .map(edge => ({from: edge.from, to: edge.to, type: edge.type})),
                provenance: "authorized resolver"} : {status: "unavailable"}
            await this.#deliver("applyDetails", {details, revision: null})
        } catch {
            await this.#deliver("applyDetails", {details: {status: "unavailable"}, revision: null})
        }
    }

    async #prompt({prompt} = {}) {
        // No unscoped agent API: bounded, local read-only discovery is deliberately
        // explicit until an authenticated backend tool boundary exists.
        const question = typeof prompt === "string" ? prompt.trim() : ""
        if (!question) return
        const trace = [{operation: "discoverSemantics", outcome: "requested"}]
        try {
            const nodes = await this.discoverSemantics({limit: 100})
            const matches = findAuthorizedSemanticMatches(question, nodes).filter(node =>
                this.#snapshot?.nodes.some(visible => visible.id === node.id))
            trace[0].outcome = "resolved"
            await this.#deliver("applyAgentResult", {message: matches.length ?
                "Authorized semantic matches (not an AI inference):\n" + matches.map(node => node.id).join("\n") :
                "No authorized match. Live instance/state questions are not supported by the current discovery adapter.",
                references: matches.map(node => ({nodeId: node.id})), trace, revision: null})
        } catch {
            trace[0].outcome = "unavailable"
            await this.#deliver("applyAgentResult", {message: "Authorized semantic discovery unavailable.", references: [], trace, revision: null})
        }
    }
}
