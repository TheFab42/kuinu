import { KnowledgeResolver } from "./KnowledgeResolver.js"

// Compatibility facade for existing semantic discovery callers.
// KnowledgeResolver is the authoritative common entity knowledge architecture.
export class SemanticResolver {
    #knowledge
    constructor({readSnapshot, canRead = () => false}) {
        this.#knowledge = new KnowledgeResolver({readSnapshot, canRead})
    }
    discover(context, options) {
        return this.#knowledge.discover(context, options)
    }
    describe(context, options) {
        return this.#knowledge.describe(context, options)
    }
    resolve(context, options) {
        return this.#knowledge.resolveCapability(context, options)
    }
    discoverKnowledge(context, options) {
        return this.#knowledge.discover(context, options)
    }
    describeKnowledge(context, options) {
        return this.#knowledge.describe(context, options)
    }
    resolveKnowledge(context, options) {
        return this.#knowledge.resolveKnowledge({
            ...options?.context,
            requester: context?.requester
        }, options)
    }
}
