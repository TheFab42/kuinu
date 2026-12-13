import { Orchestrator } from "kuinu/Orchestrator.js"
import {buildAuthorizedProjection, buildStructuralProjection, buildDomainModelProjection} from "../authorizedProjection.js"

/**
 * Runtime Explorer controller. Only the existing caller-bound semantic adapter is used;
 * private registry snapshots and raw instances never cross into the interaction layer.
 */
export class ExplorerOrchestrator extends Orchestrator {
    static declaration = {
        identity: {
            id: "ExplorerOrchestrator",
            name: "Explorer Orchestrator",
            type: "Orchestrator"
        },

        semantics: {
            "purpose": "Coordinate authorized, read-only runtime semantic exploration",
            "description": "Obtains independent authorized semantic, structural and domain projections, coordinates refresh and inspection, and returns read-only query matches.",
            "userGoal": "Discover and inspect permitted architecture evidence.",
            "guidance": "Use caller-bound discovery; a semantic query does not grant execution authority."
        },
        relations: {represents: ["kuinu.runtimeExplorer:runtimeExploration","kuinu.runtimeExplorer:evidenceInspection"],}

        layer: {
            composition: {
                page: {entity: "ExplorerPageIC", cardinality: "1"}
            },
            subscriptions: {
                page: {
                    target: {composition: "page"},
                    outbound: ["applyView", "applyDetails", "applyAgentResult"]
                }
            },

            intentContract: {
                inbound: {activate: {}, refreshRequested: {}, inspectRequested: {}, promptSubmitted: {}},
                outbound: {
                    applyView: {}, applyDetails: {}, applyAgentResult: {},
                    start: {}, pause: {}, resume: {}, getFactoryState: {},
                    workflowAction: {parameters: {workflow: {dataType: "string"}, action: {dataType: "string"}, args: {dataType: "object", optional: true}}},
                    activate: {}, createPizza: {parameters: {variety: {dataType: "string"}}},
                    bakePizza: {}, requestFood: {}, getCurrentPizza: {}, eatingCompleted: {}, initializeDelivery: {}
                }
            },

            intentMapping: ({
                inbound: {
                    activate: [{action: "activate"}],
                    refreshRequested: [{action: "refresh"}],
                    inspectRequested: [{action: "inspect"}],
                    promptSubmitted: [{action: "prompt"}]
                }
            }),

            dataModel: ({}),

            stateMachine: ({
                defaultState: "Instantiated",

                rules: {
                    Instantiated: {definition: {id: 0, priority: -1}, actions: {
                        activate: {interState: "Activating", target: "Active", action: "Instantiated_activate"}
                    }},
                    Activating: {definition: {id: 1, priority: -1}, actions: {}},
                    Active: {definition: {id: 2, priority: -1}, actions: {
                        activate: {interState: "Active", target: "Active", action: "Active_activate"},
                        refresh: {interState: "Active", target: "Active", action: "Active_refresh"},
                        inspect: {interState: "Active", target: "Active", action: "Active_inspect"},
                        prompt: {interState: "Active", target: "Active", action: "Active_prompt"}
                    }}
                }
            })
        }
    }

    #page = null
    #snapshot = null
    #semanticSnapshot = null
    #structuralSnapshot = null
    #domainModelSnapshot = null
    #generation = 0
    #orchestrator = this.defineOrchestrator({
        layer: ExplorerOrchestrator.declaration.identity.id,

        actions: {
            Instantiated_activate: async () => {
                this.#page = await this.#orchestrator.instantiate({
                    component: "page",
                    id: "ExplorerPageIC",
                    contract: {}
                })
                await this.#present()
                await this.#refresh()
            },

            Active_activate: async () => {
                await this.#present()
                await this.#refresh()
            },

            Active_refresh: async () => await this.#refresh(),
            Active_inspect: async args => await this.#inspect(args),
            Active_prompt: async args => await this.#prompt(args)
        }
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
                const kinds = ["domain","concept","domainCapability","class","layer","layerCapability","instance","entity"]
                const batches = await Promise.all(kinds.map(kind => this.discoverKnowledge({kind,limit:100})))
                const nodes = batches.flat()
                const descriptions = []
                // Bound concurrent resolver work while retaining all discovered kinds.
                for (let i=0;i<nodes.length;i+=20) descriptions.push(...(await Promise.all(nodes.slice(i,i+20).map(node =>
                    this.describeKnowledge({semanticId:node.id})))))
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
            const result = await this.describeKnowledge({semanticId: nodeId})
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

    #agentPending = false

    async #prompt({prompt, mode} = {}) {
        const question = typeof prompt === "string" ? prompt.trim().slice(0, 2000) : ""
        if (!question || this.#agentPending) return
        this.#agentPending = true
        const deliver = (message, references = []) => this.#deliver("applyAgentResult", {message, references})
        try {
            await deliver("Thinking…")
            const snapshot = this.#snapshot
            if (!snapshot) throw new Error("No authorized snapshot available")
            const generation = this.#generation
            const projections = {ownership: this.#structuralSnapshot, semantics: this.#semanticSnapshot, domains: this.#domainModelSnapshot}
            const seen = new Map()
            let references = []
            const input = [{role: "user", content: JSON.stringify({question, mode: mode ?? "live", limitations: snapshot.limitations})}]
            for (let round = 0; round < 8; round++) {
                if (generation !== this.#generation) throw new Error("Knowledge refreshed; please ask again")
                const http = await fetch(new URL("../../demo/agent/apis/agent.php", import.meta.url), {
                    method: "POST", headers: {"Content-Type": "application/json"},
                    body: JSON.stringify({demo: "explorer", input})
                })
                const response = await http.json()
                if (!http.ok || response.status !== "completed" || !Array.isArray(response.output)) throw new Error(response.error ?? "Incomplete agent response")
                input.push(...response.output)
                const calls = response.output.filter(item => item.type === "function_call")
                if (!calls.length) {
                    if (generation !== this.#generation) throw new Error("Knowledge refreshed; please ask again")
                    await deliver(response.output.filter(item => item.type === "message").flatMap(item => item.content ?? []).map(item => item.text ?? item.refusal ?? "").join("\n") || "No answer received.", references)
                    return
                }
                for (const call of calls) {
                    if (call.name === "citeKnowledge") {
                        const {ids} = JSON.parse(call.arguments)
                        references = Array.isArray(ids) ? [...new Set(ids)].slice(0, 60).flatMap(id => seen.has(id) ? [seen.get(id)] : []) : []
                        input.push({type: "function_call_output", call_id: call.call_id, output: JSON.stringify({accepted: references.length})})
                        continue
                    }
                    if (call.name === "discoverCapabilities") {
                        let args
                        try { args = JSON.parse(call.arguments) } catch { args = {} }
                        const runtimeId = typeof args.runtimeId === "string" ? args.runtimeId : null
                        if (!runtimeId) {
                            input.push({type:"function_call_output", call_id:call.call_id, output:JSON.stringify({status:"failed",reason:"invalidRuntimeTarget"})})
                            continue
                        }
                        try {
                            const target = await this.resolveRuntimeEntity({runtimeId})
                            const declaration = target.constructor?.declaration?.layer ?? {}
                            const exposure = Object.entries(declaration.exposure ?? {}).filter(([, entry]) => entry.agentic === true)
                                .map(([name, entry]) => ({
                                    name,
                                    intent: entry.intent ?? name,
                                    arguments: entry.arguments ?? {},
                                    semantics: entry.semantics ?? {},
                                    declared: {agentic: true, visual: entry.visual === true}
                                }))
                            input.push({type:"function_call_output", call_id:call.call_id, output:JSON.stringify({
                                status:"resolved",
                                targetId:runtimeId,
                                targetName:target.constructor?.declaration?.identity?.name ?? target.id,
                                capabilities:exposure,
                                intents:Object.freeze(declaration.intentContract?.inbound ?? {}),
                                stateMachine:declaration.stateMachine ?? null
                            })})
                        } catch (error) {
                            input.push({type:"function_call_output", call_id:call.call_id, output:JSON.stringify({status:"failed",reason:error.message})})
                        }
                        continue
                    }
                    if (call.name === "executeCapability") {
                        let args
                        try { args = JSON.parse(call.arguments) } catch { args = {} }
                        const runtimeId = typeof args.runtimeId === "string" ? args.runtimeId : null
                        const capability = typeof args.capability === "string" ? args.capability : null
                        const supplied = args.arguments && typeof args.arguments === "object" && !Array.isArray(args.arguments) ? args.arguments : {}
                        if (!runtimeId || !capability) {
                            input.push({type:"function_call_output", call_id:call.call_id, output:JSON.stringify({outcome:"failed",reason:"invalidCapabilityRequest"})})
                            continue
                        }
                        try {
                            const target = await this.resolveRuntimeEntity({runtimeId})
                            const declaration = target.constructor?.declaration?.layer ?? {}
                            const exposure = declaration.exposure?.[capability]
                            if (!exposure?.agentic) {
                                input.push({type:"function_call_output", call_id:call.call_id, output:JSON.stringify({outcome:"failed",reason:"capabilityNotAgentic",capability,targetId:runtimeId})})
                                continue
                            }
                            const intentType = exposure.intent ?? capability
                            if (!Object.hasOwn(declaration.intentContract?.inbound ?? {}, intentType)) {
                                input.push({type:"function_call_output", call_id:call.call_id, output:JSON.stringify({outcome:"failed",reason:"capabilityIntentUnavailable",capability,intentType})})
                                continue
                            }
                            const intent = {...(exposure.arguments ?? {}), ...supplied}
                            await this.#orchestrator.subscribe({target, intents:[intentType], direction:"outbound"})
                            const response = await this.#orchestrator.sendIntent({recipient:target, intentType, intent, async:true})
                            input.push({type:"function_call_output", call_id:call.call_id, output:JSON.stringify({
                                outcome:response?.outcome ?? "failed",
                                result:response?.result,
                                context:response?.context,
                                capability,
                                targetId:runtimeId,
                                intentType,
                                arguments:intent
                            })})
                        } catch (error) {
                            input.push({type:"function_call_output", call_id:call.call_id, output:JSON.stringify({outcome:"failed",reason:"executionRejected",message:error.message,capability,targetId:runtimeId})})
                        }
                        continue
                    }
                    if (call.name !== "readKnowledge") throw new Error("Unknown read-only tool")
                    const {projection, query, offset} = JSON.parse(call.arguments)
                    const view = Object.hasOwn(projections, projection) ? projections[projection] : null
                    if (typeof query !== "string" || !Number.isSafeInteger(offset) || offset < 0) throw new Error("Invalid query")
                    const terms = query.toLowerCase().split(/\s+/).filter(Boolean)
                    const matches = (view?.nodes ?? []).filter(node => terms.every(term => JSON.stringify(node).toLowerCase().includes(term)))
                    const nodes = matches.slice(offset, offset + 12)
                    const ids = new Set(nodes.map(node => node.id))
                    const edges = [...(view?.edges ?? []), ...(view?.authorization ?? [])].filter(edge => ids.has(edge.from) || ids.has(edge.to))
                    const details = []
                    if (projection === "semantics") for (const node of nodes.slice(0, 4)) {
                        const result = await this.describeKnowledge({semanticId: node.id})
                        if (result?.status === "resolved" && result.node?.id === node.id) {
                            const {purpose, description, guidance, userGoal} = result.node
                            details.push({id: node.id, purpose, description, guidance, userGoal})
                        }
                    }
                    for (const node of nodes) seen.set(node.id, {nodeId: node.id})
                    for (const edge of edges.slice(0, 35)) {
                        seen.set(edge.id, {edgeId: edge.id})
                        for (const id of [edge.from, edge.to]) if (view.nodes.some(node => node.id === id)) seen.set(id, {nodeId: id})
                    }
                    const output = {available: Boolean(view), nodes, edges: edges.slice(0, 35), details, total: matches.length, offset, edgesTruncated: edges.length > 35, limitations: view?.limitations, truncated: view?.truncated}
                    input.push({type: "function_call_output", call_id: call.call_id, output: JSON.stringify(output)})
                }
                if (JSON.stringify(input).length > 45000) throw new Error("Knowledge query reached its context limit; ask a narrower question")
            }
            throw new Error("Knowledge query reached its tool-call limit")
        } catch (error) {
            await deliver("Agent error: " + error.message)
        } finally {
            this.#agentPending = false
        }
    }
}
