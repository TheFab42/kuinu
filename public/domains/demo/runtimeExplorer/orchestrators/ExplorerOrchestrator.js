import { Orchestrator } from "kuinu/Orchestrator.js"

/**
 * Runtime Explorer controller. Only the existing caller-bound semantic adapter is used;
 * private registry snapshots and raw instances never cross into the interaction layer.
 */
export class ExplorerOrchestrator extends Orchestrator {
    static declaration = {
        layer: "ExplorerOrchestrator",
        semantics: {purpose: "Coordinate authorized, read-only runtime semantic exploration"},
        intentContract: {
            inbound: {activate: {}, refreshRequested: {}, inspectRequested: {}, promptSubmitted: {}},
            outbound: {applyView: {}, applyDetails: {}, applyAgentResult: {}}
        }
    }

    #page = null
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
            const visibleIds = new Set(nodes.map(node => node.id))
            const edges = new Map()
            for (const description of descriptions) {
                if (description.status !== "resolved") continue
                for (const edge of description.edges ?? []) {
                    if (!visibleIds.has(edge.from) || !visibleIds.has(edge.to)) continue
                    const id = JSON.stringify([edge.from, edge.type, edge.to])
                    edges.set(id, {id, from: edge.from, to: edge.to, kind: edge.type, provenance: "authorized resolver"})
                }
            }
            await this.#deliver("applyView", {snapshot: {
                revision: null, // Consumer revision not available in REQ-001 adapter.
                nodes: nodes.map(node => ({id: node.id, kind: node.kind, label: node.id, provenance: "authorized resolver"})),
                edges: [...edges.values()],
                truncated: nodes.length === 100,
                limitations: ["Instances and presentation are unavailable from current authorized API.",
                    "No consumer-visible revision, live subscription or protocol activity feed.",
                    "Discover supports at most 100 visible nodes per request."]
            }, status: "ready"})
        } catch (error) {
            if (generation !== this.#generation) return
            await this.#deliver("applyView", {snapshot: {revision: null, nodes: [], edges: [],
                limitations: ["Authorization or discovery unavailable. No private fallback."]}, status: "error"})
            console.warn("[Runtime Explorer] authorized discovery failed", error)
        }
    }

    async #inspect({nodeId} = {}) {
        if (typeof nodeId !== "string") return
        const result = await this.describeSemantics({semanticId: nodeId})
        await this.#deliver("applyDetails", {details: result.status === "resolved" ?
            {id: result.node.id, kind: result.node.kind, edges: result.edges, provenance: "authorized resolver"} :
            {status: "unavailable"}, revision: null})
    }

    async #prompt({prompt} = {}) {
        // No unscoped agent API: bounded, local read-only discovery is deliberately
        // explicit until an authenticated backend tool boundary exists.
        const question = typeof prompt === "string" ? prompt.trim() : ""
        if (!question) return
        const trace = [{operation: "discoverSemantics", outcome: "requested"}]
        try {
            const nodes = await this.discoverSemantics({limit: 100})
            const terms = question.toLocaleLowerCase().split(/\s+/).filter(term => term.length > 3)
            const matches = nodes.filter(node => terms.some(term => node.id.toLocaleLowerCase().includes(term))).slice(0, 12)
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
