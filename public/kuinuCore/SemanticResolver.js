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
    async discover(context, {kind, limit = 50} = {}) {
        if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new Error("Invalid discovery limit")
        const graph = await this.#visible(context)
        const nodes = graph.nodes.filter(node => kind === undefined || node.kind === kind).slice(0, limit)
        return Object.freeze(nodes.map(({id, kind}) => Object.freeze({id, kind})))
    }
    async describe(context, {semanticId} = {}) {
        const graph = await this.#visible(context)
        const node = graph.nodes.find(node => node.id === semanticId)
        if (!node) return Object.freeze({status:"unavailable"})
        return Object.freeze({status:"resolved", node:Object.freeze({id:node.id,kind:node.kind}),
            edges:Object.freeze(graph.edges.filter(edge => edge.from === semanticId || edge.to === semanticId))})
    }
    async resolve(context, {capabilityId} = {}) {
        const graph = await this.#visible(context)
        const capability = graph.nodes.find(node => node.id === capabilityId &&
            ["domainCapability","layerCapability"].includes(node.kind))
        // Routing, lifecycle and protocol validation are not yet wired.
        return Object.freeze({status:capability ? "incomplete" : "unavailable"})
    }
}
