// Deterministic presentation resolution, independent of DOM and state machines.
export function resolvePresentations(presentations) {
    const candidates = presentations.map(presentation => {
        const priority = presentation.resolvePriority()
        if (!Number.isFinite(priority)) throw new Error("Invalid presentation priority")
        if (!["coexist", "replace"].includes(presentation.policy)) {
            throw new Error("Invalid presentation policy")
        }
        return {presentation, priority}
    }).filter(({presentation}) => presentation.visible)

    candidates.sort((a, b) =>
        b.priority - a.priority ||
        b.presentation.sequence - a.presentation.sequence
    )

    const visible = new Set()
    for (const {presentation} of candidates) {
        visible.add(presentation)
        if (presentation.policy === "replace") break
    }

    return {
        visible: presentations.filter(presentation => visible.has(presentation)),
        parked: presentations.filter(presentation => !visible.has(presentation))
    }
}
