import { DeclarationConstraints } from "../../../public/kuinuCore/DeclarationConstraints.js"

export function describeSchema(type) {
    if (!["Concept","Infrastructure","InteractionComponent","Orchestrator","API","Workspace"].includes(type)) throw new Error("Unsupported schema entity type: "+type)
    const entityOnly = ["Concept","Infrastructure"].includes(type)
    const {entity,apiLayer,apiIntentContract,layer,...sections} = DeclarationConstraints
    const allowed = type==="API"?apiLayer:layer
    return {schemaVersion:1,mode:"schema",entityType:type,coverage:"structural allowlists only; procedural validation remains authoritative",
        entity:{allowedKeys:type==="Concept"?entity.filter(k=>k!=="layer"):entity,requiredKeys:["identity"]},
        layer:entityOnly?null:{allowedKeys:allowed,sections:type==="API"?{intentContract:apiIntentContract,serviceEntry:sections.serviceEntry,ownership:sections.ownership}:sections},
        authorities:["public/kuinuCore/EntityDeclaration.js","public/kuinuCore/LayerDeclaration.js","public/kuinuCore/ValueDeclaration.js","public/kuinuCore/SubscriptionDeclaration.js","public/kuinuCore/CompositionDeclaration.js"],
        notes:["Allowlisted keys are not necessarily required or sufficient for validity.","Named fulfillment, reference resolution, value constraints and component-specific requirements require additional validation.","Infrastructure is shown as entity-only metadata; this is not a general prohibition on layer declarations by EntityDeclaration."]}
}
