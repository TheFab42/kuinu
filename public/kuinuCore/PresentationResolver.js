/**
 * @kuinuComponent
 * @name PresentationResolver
 * @file public/kuinuCore/PresentationResolver.js
 *
 * @purpose
 * Pure presentation admission function used by Workspace to select visible and parked claims.
 *
 * @responsibilities
 * - Filter invisible claims before ranking
 * - Validate capacity, visible claim priority and policy
 * - Rank by descending priority and newest sequence
 * - Admit coexist claims until capacity or a replace claim stops admission
 * - Return visible and parked claims in original structural order
 *
 * @interfaces
 * - Workspace: supplies presentation records and capacity, consumes visible and parked results
 * - Claim priority resolver: supplies current numeric priority
 *
 * @architecturalContext
 * Does not manipulate DOM, own instances or execute state machines. Replace stops lower-ranked admission rather than necessarily excluding higher-ranked coexist claims. Workspace handles movement and recovery.
 *
 * @internalStructure
 * - Capacity validation
 * - Candidate filtering and priority evaluation
 * - Priority and sequence sorting
 * - Admission loop
 * - Stable output partition
 */

export function resolvePresentations(presentations, capacity = Infinity) {
    if (capacity !== Infinity && (!Number.isSafeInteger(capacity) || capacity < 1)) throw new Error("Invalid presentation capacity")
    const candidates = presentations.filter(presentation => presentation.visible).map(presentation => {
        const priority = presentation.resolvePriority()
        if (!Number.isFinite(priority)) throw new Error("Invalid presentation priority")
        if (!["coexist", "replace", "stay"].includes(presentation.policy)) {
            throw new Error("Invalid presentation policy")
        }
        return {presentation, priority}
    })

    candidates.sort((a, b) =>
        b.priority - a.priority ||
        b.presentation.sequence - a.presentation.sequence
    )

    const visible = new Set()
    const stayCandidates = candidates.filter(({presentation}) => presentation.policy === "stay")
    if (stayCandidates.length) {
        const existing = stayCandidates.reduce((oldest, candidate) =>
            candidate.presentation.sequence < oldest.presentation.sequence ? candidate : oldest)
        visible.add(existing.presentation)
    }
    for (const {presentation} of candidates) {
        if (presentation.policy === "stay") continue
        visible.add(presentation)
        if (presentation.policy === "replace" || visible.size >= capacity) break
    }

    return {
        visible: presentations.filter(presentation => visible.has(presentation)),
        parked: presentations.filter(presentation => !visible.has(presentation))
    }
}
