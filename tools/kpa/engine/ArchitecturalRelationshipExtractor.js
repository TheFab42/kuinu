import { PartialObjectResolver } from "./PartialObjectResolver.js"

// Extract declared UI sites, not live instances or implicit subscriptions.
export class ArchitecturalRelationshipExtractor {
    extract({graph, diagnostics, catalog}) {
        const snapshot = graph.toJSON()
        const nodes = new Map(snapshot.nodes.map(node => [node.id, node]))
        const unknown = (message, evidence, moduleId) => diagnostics.add({code: "KPA-UI", status: "indeterminate", message, evidence: {...evidence, moduleId}})
        const entries = value => value?.kind === "object" && value.entries.every(entry => entry.kind === "property") && new Set(value.entries.map(entry => entry.name)).size === value.entries.length ? value.entries : null
        const property = (value, name) => entries(value)?.find(entry => entry.name === name)?.value
        const literal = value => value?.kind === "literal" && typeof value.value === "string" ? value.value : null
        const resolve = (owner, name, domain) => {
            if (domain !== undefined) return catalog.modules.find(module => module.domain === domain && module.className === name)
            const direct = catalog.modules.find(module => module.id === name) ?? catalog.modules.find(module => module.domain === owner.domain && module.className === name)
            if (direct) return direct
            const matches = catalog.modules.filter(module => module.className === name)
            return matches.length === 1 ? matches[0] : null
        }
        const partial = new PartialObjectResolver()
        let sites = 0
        for (const owner of catalog.modules) {
            const source = nodes.get(nodes.get(owner.id)?.classId)
            if (!source) continue
            for (const layer of source.resolvedLayerDefinitions ?? []) {
                const ui = layer.properties.filter(item => item.name === "UIdefinition")
                if (!ui.length) continue
                const groups = ui.length === 1 && layer.status === "extracted" && ui[0].status === "resolved" ? entries(ui[0].value) : null
                if (!groups) {
                    unknown("UI definition structure unresolved", layer.location, owner.id)
                    continue
                }
                for (const group of groups) {
                    const children = partial.resolve(group.value)
                    if (!children.complete) unknown("UI group partially or wholly unresolved: " + group.name, group.location, owner.id)
                    for (const child of children.entries) {
                        const shape = entries(child.value)
                        const name = literal(property(child.value, "className"))
                        const domainExpression = property(child.value, "domain")
                        const domain = literal(domainExpression)
                        const target = shape && name && (!domainExpression || domain !== null) ? resolve(owner, name, domain ?? undefined) : null
                        const id = "site:" + JSON.stringify([owner.id, layer.location, group.name, child.name])
                        const fulfillment = property(child.value, "contractFulfillment")
                        graph.addNode({id, type: "symbolicUISite", owner: owner.id, group: group.name, name: child.name, dynamicName: Boolean(child.dynamicName), targetClassId: target?.id ?? null, definition: child.value, location: child.location})
                        graph.addRelationship({id: id + ":composition", type: "composition", source: owner.id, target: id, location: child.location})
                        if (fulfillment) graph.addRelationship({id: id + ":fulfillment", type: "fulfillment", source: owner.id, target: id, definition: fulfillment, location: fulfillment.location})
                        if (!target) unknown("UI site target unresolved: " + child.name, child.location, owner.id)
                        sites++
                    }
                }
            }
        }
        return {uiSites: sites}
    }
}
