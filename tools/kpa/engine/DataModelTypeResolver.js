// Infer declared types, not live values. Restrict inference to awaited local layer access.
export class DataModelTypeResolver {
    resolve({expression, sourceClass}) {
        const unknown = reason => ({status:"indeterminate",reason})
        if (expression?.kind !== "unresolved") return unknown("Not a data access expression")
        const match = expression.source?.trim().match(/^await\s+this\.#([\w$]+)\.data\(\s*(['"])([\w$]+)\2\s*\)$/)
        if (!match) return unknown("Unsupported data access")
        const layers = (sourceClass?.resolvedLayerDefinitions ?? []).filter(layer => layer.field === match[1] && layer.status === "extracted")
        if (layers.length !== 1) return unknown("Layer unresolved")
        const property = (object,name) => {
            if (object?.kind !== "object" || object.entries.some(entry=>entry.kind!=="property") || new Set(object.entries.map(entry=>entry.name)).size!==object.entries.length) return undefined
            return object.entries.find(entry=>entry.name===name)?.value
        }
        const layerSelector = layers[0].properties.find(item => item.name === "layer" && item.status === "resolved")?.value
        const declarations = sourceClass?.declaration?.declarations ?? []
        if (declarations.length !== 1) return unknown("Static declaration unresolved")
        const declaration = declarations[0].value
        const identity = property(property(declaration, "identity"), "id")
        if (layerSelector?.kind !== "literal" || identity?.kind !== "literal" || layerSelector.value !== identity.value) return unknown("Functional layer identity unresolved")
        const model = property(property(declaration, "layer"), "dataModel")
        const attribute = property(model, match[3])
        const dataType = property(attribute,"dataType")
        const defaultValue = property(attribute,"defaultValue")
        if (dataType?.kind!=="literal" || typeof dataType.value!=="string") return unknown("Attribute type unresolved")
        return {status:"inferred",dataType:dataType.value,nullable:defaultValue?.kind!=="literal" || defaultValue.value===null,attribute:match[3],layerField:match[1],location:attribute.location,basis:"declaredDataModel"}
    }
}
