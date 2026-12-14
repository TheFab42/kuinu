// Collection owns its members; the declaring component supplies their fulfillment.
export class CollectionMemberResolver {
    extract({graph, diagnostics, catalog}) {
        const entries = value => value?.kind === "object" && value.entries.every(entry => entry.kind === "property") && new Set(value.entries.map(entry => entry.name)).size === value.entries.length ? value.entries : null
        const property = (value, name) => entries(value)?.find(entry => entry.name === name)?.value
        const string = value => value?.kind === "literal" && typeof value.value === "string" ? value.value : null
        const unknown = (message, site) => diagnostics.add({code: "KPA-COLLECTION", status: "indeterminate", message, evidence: {...site.location, moduleId: site.owner}})
        const modules = catalog.modules
        const collection = modules.find(module => module.id === "kuinu.Collection")
        if (!collection) return {collectionMemberSites: 0}
        let count = 0
        const snapshot = graph.toJSON()
        for (const site of snapshot.nodes.filter(node => node.type === "symbolicUISite" && node.targetClassId === collection.id)) {
            const supplied = property(site.definition, "contractFulfillment")
            const values = property(supplied, "value")
            const bindings = property(supplied, "binding")
            const className = string(property(values, "className"))
            const idField = string(property(values, "idField"))
            const provider = property(bindings, "contractFulfillment")
            const items = property(bindings, "items")
            let target = null
            if (className) {
                target = modules.find(module => module.id === className) ?? modules.find(module => module.domain === collection.domain && module.className === className)
                if (!target) {
                    const matches = modules.filter(module => module.className === className)
                    if (matches.length === 1) target = matches[0]
                }
            }
            const id = site.id + ":member"
            graph.addNode({id, type: "symbolicCollectionMember", collectionSiteId: site.id, owner: collection.id, fulfillmentProvider: site.owner, targetClassId: target?.id ?? null, idField, cardinality: "dynamic", itemsProvider: items ?? null, location: site.location})
            graph.addRelationship({id: id + ":ownership", type: "ownership", source: site.id, target: id, location: site.location, scope: "perItem"})
            const returned = provider?.kind === "callable" ? provider.returnExpression : null
            const shape = entries(returned)
            // Runtime scopeContractFulfillment forwards only value, binding and callback.
            if (shape && ["value", "binding", "callback"].every(mode => !property(returned, mode) || entries(property(returned, mode)))) {
                const definition = {...returned, entries: shape.filter(entry => ["value", "binding", "callback"].includes(entry.name))}
                graph.addRelationship({id: id + ":fulfillment", type: "fulfillment", source: site.owner, target: id, definition, scope: "rawItemId", via: site.id, location: provider.location})
                if (shape.some(entry => !["value", "binding", "callback"].includes(entry.name))) unknown("Collection member provider contains fields not forwarded by runtime", site)
            } else unknown("Collection member fulfillment structure unresolved", site)
            if (!target) unknown("Collection member class unresolved", site)
            if (!idField) unknown("Collection member identifier field unresolved", site)
            if (target?.id === collection.id) unknown("Nested Collection expansion not yet supported", site)
            count++
        }
        return {collectionMemberSites: count}
    }
}
