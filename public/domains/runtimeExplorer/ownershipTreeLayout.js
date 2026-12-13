/**
 * Relate live workspace slot shells to their actual workspace using authorized
 * structural parentage and ownership. Ambiguous or differently owned parentage
 * is not interpreted as workspace membership.
 */
export function buildWorkspaceSlotRelations(components, relationships) {
    if (!(components instanceof Map) || !Array.isArray(relationships)) {
        throw new Error("Invalid workspace ownership graph")
    }
    const owners = new Map(), ambiguous = new Set(), slots = new Map()
    for (const relationship of relationships) {
        if (relationship?.kind === "owns" && components.has(relationship.to)) {
            owners.set(relationship.to, relationship.from)
        }
    }
    for (const relationship of relationships) {
        if (relationship?.kind !== "parentOf" ||
            !components.has(relationship.from) || !components.has(relationship.to)) continue
        const parent = components.get(relationship.from), child = components.get(relationship.to)
        if (parent.type !== "workspace" || child.type !== "workspace" ||
            !owners.has(relationship.from) || !owners.has(relationship.to) ||
            owners.get(relationship.from) !== owners.get(relationship.to)) continue
        if (slots.has(relationship.to) && slots.get(relationship.to) !== relationship.from) {
            ambiguous.add(relationship.to)
            continue
        }
        if (!ambiguous.has(relationship.to)) slots.set(relationship.to, relationship.from)
    }
    for (const id of ambiguous) slots.delete(id)
    return Object.freeze(slots)
}
