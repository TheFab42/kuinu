import { SemanticGraph } from "./SemanticGraph.js"

// Internal only. The visibility callback must be supplied by trusted infrastructure.
// No execution authority is granted by these descriptive results.
export class SemanticResolver {
    #readSnapshot
    #canRead
    constructor({readSnapshot, canRead = () => false}) {
        if (typeof readSnapshot !== "function" || typeof canRead !== "function") throw new Error("Invalid semantic resolver dependencies")
        this.#readSnapshot = readSnapshot
        this.#canRead = canRead
    }
    async #visible(context) {
        const snapshot = await this.#readSnapshot()
        const graph = new SemanticGraph(snapshot).snapshot()
        const nodes = []
        for (const node of graph.nodes) {
            if (await this.#canRead(context, node) === true) nodes.push(node)
        }
        const ids = new Set(nodes.map(node => node.id))
        return {revision: snapshot.revision ?? null, nodes, edges: graph.edges.filter(edge => ids.has(edge.from) && ids.has(edge.to))}
    }
    #summary(node, graph) {
        const purpose = node.kind === "domain" ? node.metadata?.semantics?.purpose :
            node.kind === "layer" ? node.declaration?.semantics?.purpose : node.declaration?.purpose
        const semantics = node.kind === "domain" ? node.metadata?.semantics : node.kind === "layer" ? node.declaration?.semantics : node.declaration
        const description = semantics?.description
        const userGoal = semantics?.userGoal
        const guidance = semantics?.guidance
        const classNode = node.kind === "class" ? node : node.kind === "instance" ? graph.nodes.find(candidate => candidate.kind === "class" && graph.edges.some(edge => edge.from === node.id && edge.type === "instanceOf" && edge.to === candidate.id)) : undefined
        const knowledgeLayers = classNode ? graph.nodes.filter(candidate => candidate.kind === "layer" && graph.edges.some(edge => edge.from === classNode.id && edge.type === "contains" && edge.to === candidate.id)).map(candidate => ({id:candidate.id, name:candidate.name, ...Object.fromEntries(["purpose","description","userGoal","guidance"].filter(key => typeof candidate.declaration?.semantics?.[key] === "string").map(key => [key,candidate.declaration.semantics[key]]))})).filter(candidate => Object.keys(candidate).length > 2) : []
        const primary = knowledgeLayers.find(candidate => candidate.name === classNode?.qualifiedId?.split(".").at(-1)) ?? (knowledgeLayers.length === 1 ? knowledgeLayers[0] : undefined)
        return Object.freeze({id:node.id,kind:node.kind,
            ...(primary ? Object.fromEntries(["purpose","description","userGoal","guidance"].filter(key => typeof primary[key] === "string").map(key => [key,primary[key]])) : {}),
            ...(knowledgeLayers.length ? {knowledgeLayers} : {}),
            ...(node.kind === "instance" && classNode ? {classId:classNode.qualifiedId,componentType:classNode.componentType} : {}),
            ...(node.kind === "class" && typeof node.qualifiedId === "string" ? {classId: node.qualifiedId} : {}),
            ...(node.kind === "class" && typeof node.componentType === "string" ? {componentType: node.componentType} : {}),
            ...(node.kind === "instance" && typeof node.name === "string" ? {name: node.name} : {}),
            ...(typeof purpose === "string" ? {purpose} : {}),
            ...(typeof description === "string" ? {description} : {}),
            ...(typeof userGoal === "string" ? {userGoal} : {}),
            ...(typeof guidance === "string" ? {guidance} : {})})
    }
    #contract(node) {
        const contract = node.contract
        if (!contract) return undefined
        const fields = rule => Object.freeze(Object.fromEntries(
            ["dataType", "required"].filter(key => ["string","boolean"].includes(typeof rule?.[key]))
                .map(key => [key,rule[key]])))
        return Object.freeze({
            parameters:Object.freeze(Object.fromEntries(Object.entries(contract.parameters ?? {}).map(([name,rule])=>[name,fields(rule)]))),
            ...(contract.result ? {result:fields(contract.result)} : {})
        })
    }
    async discover(context, {kind, limit = 50} = {}) {
        if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new Error("Invalid discovery limit")
        const graph = await this.#visible(context)
        const nodes = graph.nodes.filter(node => kind === undefined || node.kind === kind).slice(0, limit)
        return Object.freeze(nodes.map(node => this.#summary(node, graph)))
    }
    async describe(context, {semanticId} = {}) {
        const graph = await this.#visible(context)
        const node = graph.nodes.find(node => node.id === semanticId)
        if (!node) return Object.freeze({status:"unavailable"})
        const provider = node.kind === "domainCapability" ? graph.nodes.find(candidate =>
            graph.edges.some(edge => edge.from === node.id && edge.type === "delegatesCapability" && edge.to === candidate.id)) : node
        const contract = provider ? this.#contract(provider) : undefined
        return Object.freeze({status:"resolved", node:this.#summary(node, graph), ...(contract ? {contract} : {}),
            edges:Object.freeze(graph.edges.filter(edge => edge.from === semanticId || edge.to === semanticId))})
    }
    async resolve(context, {capabilityId} = {}) {
        const graph = await this.#visible(context)
        const capability = graph.nodes.find(node => node.id === capabilityId &&
            ["domainCapability","layerCapability"].includes(node.kind))
        if (!capability) return Object.freeze({status:"unavailable"})
        const provider = capability.kind === "domainCapability" ? graph.edges.find(edge =>
            edge.from === capability.id && edge.type === "delegatesCapability")?.to : capability.id
        const layer = graph.edges.find(edge => edge.to === provider && edge.type === "providesCapability")?.from
        const classId = graph.edges.find(edge => edge.to === layer && edge.type === "contains")?.from
        if (!classId) return Object.freeze({status:"unavailable"})
        const candidates = graph.nodes.filter(node => node.kind === "instance" && node.lifecycle === "Alive" &&
            graph.edges.some(edge => edge.from === node.id && edge.to === classId && edge.type === "instanceOf"))
        // Candidate discovery is descriptive only; no dispatch authority or route handle.
        if (!candidates.length) return Object.freeze({status:"unavailable"})
        if (candidates.length > 1) return Object.freeze({status:"ambiguous"})
        return Object.freeze({status:"incomplete", candidate:this.#summary(candidates[0], graph)})
    }
}
