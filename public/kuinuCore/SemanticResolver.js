/**
 * @kuinuComponent
 * @name SemanticResolver
 * @file public/kuinuCore/SemanticResolver.js
 * @purpose
 * Provide the existing semantic discovery interface.
 * @responsibilities
 * - Delegate discovery, description and resolution to KnowledgeResolver
 * @interfaces
 * - KnowledgeResolver: authorized semantic knowledge operations
 * @architecturalContext
 * The compatibility facade does not add discovery or execution authority.
 * @internalStructure
 * - Resolver delegation methods
 */
import { KnowledgeResolver } from "./KnowledgeResolver.js"

// Compatibility facade for existing semantic discovery callers.
// KnowledgeResolver is the authoritative common entity knowledge architecture.
export class SemanticResolver {
    static declaration = {
        "identity": {
            "id": "SemanticResolver",
            "name": "SemanticResolver",
            "type": "Infrastructure"
        },
        "semantics": {
            "purpose": "Provide compatibility for semantic discovery",
            "description": "Delegates discovery, description and resolution to KnowledgeResolver; preserves existing caller interfaces rather than introducing a second knowledge authority."
        },
        "properties": {},
        "relations": {
            "uses": [
                "KnowledgeResolver"
            ],
            "implements": [
                "discovery"
            ]
        }
    }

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
