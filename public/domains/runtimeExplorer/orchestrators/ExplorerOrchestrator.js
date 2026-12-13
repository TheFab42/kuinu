import { Orchestrator } from "kuinu/Orchestrator.js"
import {buildAuthorizedProjection, buildStructuralProjection, buildDomainModelProjection, findAuthorizedSemanticMatches} from "../authorizedProjection.js"

/**
 * Runtime Explorer controller. Only the existing caller-bound semantic adapter is used;
 * private registry snapshots and raw instances never cross into the interaction layer.
 */
export class ExplorerOrchestrator extends Orchestrator {
    static declaration = {
        ownership: {children: ["kuinu.runtimeExplorer.ExplorerPageIC"]},
        layer: "ExplorerOrchestrator",
        semantics: {
            "purpose": "Coordinate authorized, read-only runtime semantic exploration",
            "description": "Obtains independent authorized semantic, structural and domain projections, coordinates refresh and inspection, and returns read-only query matches.",
            "userGoal": "Discover and inspect permitted architecture evidence.",
            "guidance": "Use caller-bound discovery; a semantic query does not grant execution authority.",
            "concepts": [
                "kuinu.runtimeExplorer:runtimeExploration",
                "kuinu.runtimeExplorer:evidenceInspection"
            ]
        },
        intentContract: {
            inbound: {activate: {}, refreshRequested: {}, inspectRequested: {}, promptSubmitted: {}},
            outbound: {applyView: {}, applyDetails: {}, applyAgentResult: {}}
        }
    }

    #page = null
    #snapshot = null
    #semanticSnapshot = null
    #structuralSnapshot = null
    #domainModelSnapshot = null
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
                        id: "ExplorerPageIC", className: "ExplorerPageIC", domain: "kuinu.runtimeExplorer", contract: {},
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
        // Independent Gate-authorized views. Semantic failure must not erase the
        // structurally authorized Ownership Tree.
        const [semantic, structural, domainModel] = await Promise.allSettled([
            (async () => {
                const kinds = ["domain","concept","domainCapability","class","layer","layerCapability","instance"]
                const batches = await Promise.all(kinds.map(kind => this.discoverSemantics({kind,limit:100})))
                const nodes = batches.flat()
                const descriptions = []
                // Bound concurrent resolver work while retaining all discovered kinds.
                for (let i=0;i<nodes.length;i+=20) descriptions.push(...await Promise.all(nodes.slice(i,i+20).map(node =>
                    this.describeSemantics({semanticId:node.id}))))
                const result = buildAuthorizedProjection(nodes, descriptions, {limit:700})
                return {...result,truncated:result.truncated || batches.some(batch=>batch.length===100)}
            })(),
            this.discoverStructure({limit: 2000}).then(buildStructuralProjection),
            this.discoverDomainModel({limit: 2000}).then(buildDomainModelProjection)
        ])
        if (generation !== this.#generation) return
        const semanticResult = semantic.status === "fulfilled" ? semantic.value : null
        const structuralResult = structural.status === "fulfilled" ? structural.value : null
        this.#semanticSnapshot = semanticResult
        this.#structuralSnapshot = structuralResult
        const domainResult = domainModel.status === "fulfilled" ? domainModel.value : null
        this.#domainModelSnapshot = domainResult
        const nodes = new Map()
        const edges = new Map()
        for (const projection of [structuralResult, semanticResult, domainResult]) {
            for (const node of projection?.nodes ?? []) {
                // Semantic summaries retain provenance and authorization for other views;
                // structural metadata augments, never replaces, the semantic boundary.
                if (!nodes.has(node.id)) nodes.set(node.id, node)
            }
            for (const edge of projection?.edges ?? []) {
                if (!edges.has(edge.id)) edges.set(edge.id, edge)
            }
        }
        const snapshot = {
            revision: structuralResult?.revision ?? semanticResult?.revision ?? null,
            nodes: [...nodes.values()], edges: [...edges.values()],
            truncated: Boolean(semanticResult?.truncated || structuralResult?.truncated || domainResult?.truncated),
            domainModel: domainResult,
            semanticTruncated: Boolean(semanticResult?.truncated),
            structuralTruncated: Boolean(structuralResult?.truncated),
            limitations: [
                ...(semanticResult?.limitations ?? ["Semantic discovery unavailable."]),
                ...(structuralResult?.limitations ?? ["Structural discovery unavailable."]),
                ...(domainResult?.limitations ?? ["Domain Model discovery unavailable."])
            ],
            structuralNodeIds: structuralResult?.nodes.map(node => node.id) ?? [],
            semanticNodeIds: semanticResult?.nodes.map(node => node.id) ?? [],
            structuralEdgeIds: structuralResult?.edges.map(edge => edge.id) ?? [],
            semanticEdgeIds: semanticResult?.edges.map(edge => edge.id) ?? []
        }
        this.#snapshot = snapshot
        await this.#deliver("applyView", {snapshot,
            status: structuralResult || semanticResult || domainResult ? "ready" : "error"})
    }

    async #inspect({nodeId} = {}) {
        if (typeof nodeId !== "string" || !this.#snapshot?.nodes.some(node => node.id === nodeId)) {
            await this.#deliver("applyDetails", {details: {status: "unavailable"}, revision: null})
            return
        }
        // Domain projection has its own caller-bound authorization, independent
        // from permission to inspect the semantic description.
        if (this.#domainModelSnapshot?.nodes.some(node => node.id === nodeId) &&
            !this.#semanticSnapshot?.nodes.some(node => node.id === nodeId) &&
            !this.#structuralSnapshot?.nodes.some(node => node.id === nodeId)) {
            const node = this.#domainModelSnapshot.nodes.find(item => item.id === nodeId)
            const outgoing = this.#domainModelSnapshot.authorization.filter(edge => edge.from === nodeId)
            const incoming = this.#domainModelSnapshot.authorization.filter(edge => edge.to === nodeId)
            await this.#deliver("applyDetails", {details: {
                id: node.id, kind: node.kind, domain: node.domain, name: node.name,
                classId: node.classId, counts: node.counts,
                authorization: {outgoing: outgoing.length, incoming: incoming.length},
                provenance: "authorized Domain Model projection"
            }, revision: null})
            return
        }
        // Structural identity is not a semantic read grant. Show structural
        // identity only when the selected node lacks semantic permission.
        if (!this.#semanticSnapshot?.nodes.some(node => node.id === nodeId)) {
            const node = this.#structuralSnapshot?.nodes.find(candidate => candidate.id === nodeId)
            const structuralIds = new Set(this.#structuralSnapshot?.nodes.map(item => item.id))
            const details = node ? {
                id: node.id, kind: node.kind, classId: node.classId, name: node.name,
                domain: node.domain, componentType: node.componentType,
                edges: (this.#structuralSnapshot?.edges ?? [])
                    .filter(edge => edge.from === nodeId || edge.to === nodeId)
                    .filter(edge => structuralIds.has(edge.from) && structuralIds.has(edge.to))
                    .map(edge => ({from: edge.from, to: edge.to, type: edge.kind})),
                provenance: "authorized structure; semantics unavailable"
            } : {status: "unavailable"}
            await this.#deliver("applyDetails", {details, revision: null})
            return
        }
        try {
            const result = await this.describeSemantics({semanticId: nodeId})
            const allowedEdges = new Set(this.#semanticSnapshot.edges.map(edge => edge.id))
            const details = result?.status === "resolved" && result.node?.id === nodeId ?
                {id: nodeId, kind: result.node.kind, edges: (result.edges ?? [])
                    .filter(edge => allowedEdges.has(JSON.stringify([edge.from, edge.type, edge.to])))
                    .map(edge => ({from: edge.from, to: edge.to, type: edge.type})),
                semanticPayload: result, ...result.node, provenance: "authorized resolver"} : {status: "unavailable"}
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
                this.#semanticSnapshot?.nodes.some(visible => visible.id === node.id))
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
