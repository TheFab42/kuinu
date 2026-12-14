export class ProtocolGraph {
    #nodes = new Map()
    #relationships = new Map()

    addNode(node) {
        if (!node || typeof node.id !== "string" || !node.id || typeof node.type !== "string") {
            throw new TypeError("ProtocolGraph | node id and type are required")
        }
        if (this.#nodes.has(node.id)) throw new Error("ProtocolGraph | duplicate node: " + node.id)
        this.#nodes.set(node.id, structuredClone(node))
    }

    addRelationship(relationship) {
        const types = ["inheritance", "ownership", "composition", "fulfillment", "subscription", "authorization", "presentation", "resolution"]
        if (!relationship || typeof relationship.id !== "string" || !relationship.id || !types.includes(relationship.type)) {
            throw new TypeError("ProtocolGraph | invalid relationship")
        }
        if (this.#relationships.has(relationship.id)) throw new Error("ProtocolGraph | duplicate relationship: " + relationship.id)
        if (!this.#nodes.has(relationship.source) || !this.#nodes.has(relationship.target)) {
            throw new Error("ProtocolGraph | relationship endpoints must be registered; represent unresolved endpoints explicitly")
        }
        this.#relationships.set(relationship.id, structuredClone(relationship))
    }

    toJSON() {
        return structuredClone({nodes: [...this.#nodes.values()], relationships: [...this.#relationships.values()]})
    }
}
