// The legacy foundation lesson is a derived view of registered Academy knowledge.
// This is a static KPA query projection, not the runtime Academy entrance.
const foundationRegistration = "kuinu.development.learning:aiArchitectureLearningPath"

export function projectAcademyFoundation(entry, resolve) {
    if (!entry.registrations.includes(foundationRegistration)) return {entry}
    const properties = entry.properties ?? {}
    // Preserve retrieval of older revisions with the original embedded curriculum.
    if (!properties.moduleReferences && !properties.caseReferences) return {entry}
    const issues = []
    const modules = []
    const cases = []
    const seen = new Set()
    const completedModules = new Set()
    const moduleIds = new Set()

    function references(property) {
        const value = properties[property]?.value
        if (!Array.isArray(value) || !value.length) {
            issues.push({property, status: "invalid", detail: "Expected nonempty ordered reference array"})
            return []
        }
        return value
    }

    function resolveReference(reference, expectedKind) {
        if (typeof reference !== "string" || !reference.includes(":")) {
            issues.push({reference, status: "invalid", detail: "Expected qualified registered concept reference"})
            return null
        }
        if (seen.has(reference)) {
            issues.push({reference, status: "invalid", detail: "Duplicate curriculum reference"})
            return null
        }
        seen.add(reference)
        if (!entry.relations?.refersTo?.includes(reference)) {
            issues.push({reference, status: "invalid", detail: "Missing declared curriculum relationship"})
            return null
        }
        const candidates = resolve(reference)
        if (candidates.length !== 1) {
            issues.push({reference, status: candidates.length ? "ambiguous" : "unresolved"})
            return null
        }
        const concept = candidates[0]
        if (concept.identity.type !== "Concept" || concept.properties?.knowledgeKind?.value !== expectedKind) {
            issues.push({reference, status: "invalid", detail: "Expected " + expectedKind})
            return null
        }
        return concept
    }

    for (const reference of references("moduleReferences")) {
        const concept = resolveReference(reference, "learningModule")
        if (!concept) continue
        const id = concept.properties.moduleId?.value
        const lesson = concept.properties.lesson?.value
        const knowledge = concept.relations?.refersTo
        const objective = concept.semantics?.description
        const prerequisites = concept.relations?.requires ?? []
        if (typeof id !== "string" || !id || moduleIds.has(id) || !lesson || typeof lesson !== "object" ||
            Array.isArray(lesson) || typeof lesson.misconception !== "string" || typeof objective !== "string" ||
            !Array.isArray(knowledge) || !knowledge.length || !Array.isArray(prerequisites)) {
            issues.push({reference, status: "invalid", detail: "Invalid or duplicate learning module payload"})
            continue
        }
        const missingPrerequisites = prerequisites.filter(required => !completedModules.has(required))
        if (missingPrerequisites.length) {
            issues.push({reference, status: "invalid", detail: "Missing or out-of-order prerequisites", prerequisites: missingPrerequisites})
            continue
        }
        let validKnowledge = true
        for (const target of knowledge) {
            const candidates = resolve(target)
            if (candidates.length !== 1) {
                issues.push({reference, target, status: candidates.length ? "ambiguous" : "unresolved"})
                validKnowledge = false
            }
        }
        if (!validKnowledge) continue
        moduleIds.add(id)
        completedModules.add(reference)
        modules.push({...lesson, id, objective, concepts: [...knowledge]})
    }

    for (const reference of references("caseReferences")) {
        const concept = resolveReference(reference, "learningCase")
        if (!concept) continue
        const track = concept.properties.track?.value
        const question = concept.properties.exercise?.value?.question
        if (typeof track !== "string" || typeof question !== "string") {
            issues.push({reference, status: "invalid", detail: "Invalid learning case payload"})
            continue
        }
        // Retain legacy short case IDs for the existing full/brief learning view.
        cases.push({id: concept.identity.id, track, concepts: [concept.identity.id], question})
    }

    if (issues.length) return {issues}
    return {entry: {...entry, properties: {...properties,
        modules: {dataType: "array", value: modules},
        advancedCases: {dataType: "array", value: cases}
    }}}
}
