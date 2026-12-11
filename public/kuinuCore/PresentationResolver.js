// Deterministic presentation resolution, independent of DOM and state machines.
export function resolvePresentations(presentations, capacity = Infinity) {
    if (capacity !== Infinity && (!Number.isSafeInteger(capacity) || capacity < 1)) throw new Error("Invalid presentation capacity")
    const candidates = presentations.filter(presentation => presentation.visible).map(presentation => {
        const priority = presentation.resolvePriority()
        if (!Number.isFinite(priority)) throw new Error("Invalid presentation priority")
        if (!["coexist", "replace"].includes(presentation.policy)) {
            throw new Error("Invalid presentation policy")
        }
        return {presentation, priority}
    })

    candidates.sort((a, b) =>
        b.priority - a.priority ||
        b.presentation.sequence - a.presentation.sequence
    )

    const visible = new Set()
    for (const {presentation} of candidates) {
        visible.add(presentation)
        if (presentation.policy === "replace" || visible.size >= capacity) break
    }

    return {
        visible: presentations.filter(presentation => visible.has(presentation)),
        parked: presentations.filter(presentation => !visible.has(presentation))
    }
}
