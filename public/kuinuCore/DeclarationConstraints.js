/**
 * @kuinuComponent
 * @name DeclarationConstraints
 * @file public/kuinuCore/DeclarationConstraints.js
 * @purpose
 * Share declaration section and property allowlists.
 * @responsibilities
 * - Provide immutable structural constraints to validators
 * @interfaces
 * - EntityDeclaration and LayerDeclaration: structural allowlists
 * @architecturalContext
 * Allowlists support validators; they do not replace behavioral validation.
 * @internalStructure
 * - Frozen named arrays of permitted declaration keys
 */
// Shared structural allowlists used directly by the authoritative validators.
export const DeclarationConstraints = Object.freeze(Object.fromEntries(Object.entries({
    "contractDirection": [
        "value",
        "binding",
        "callback"
    ],
    "dataContract": [
        "input",
        "output"
    ],
    "intentContract": [
        "inbound",
        "outbound"
    ],
    "serviceEntry": [
        "parameters",
        "result",
        "semantics"
    ],
    "stateMachine": [
        "defaultState",
        "initialAction",
        "rules"
    ],
    "state": [
        "definition",
        "actions"
    ],
    "action": [
        "interState",
        "target",
        "guard",
        "action"
    ],
    "intentMapping": [
        "inbound"
    ],
    "intentMappingEntry": [
        "action",
        "instances",
        "classes"
    ],
    "dataModelEntry": [
        "dataType",
        "resolve",
        "defaultValue",
        "default",
        "optional",
        "nullable",
        "constraints",
        "semantics",
        "format"
    ],
    "resolutionMethod": [
        "method",
        "source",
        "modifier",
        "layer"
    ],
    "ownership": [
        "children"
    ],
    "layer": [
        "dataContract",
        "intentContract",
        "settingsContract",
        "presentationContract",
        "serviceContract",
        "presentation",
        "exposure",
        "stateMachine",
        "intentMapping",
        "dataModel",
        "composition",
        "subscriptions",
        "ownership"
    ],
    "apiLayer": [
        "serviceContract",
        "intentContract",
        "ownership"
    ],
    "apiIntentContract": [
        "outbound"
    ],
    "presentationContract": [
        "modalities"
    ],
    "presentationEntry": [
        "component",
        "workspace",
        "target",
        "intent",
        "policy",
        "priority",
        "reveal"
    ],
    "exposureEntry": [
        "visual",
        "agentic",
        "intent",
        "arguments",
        "semantics"
    ],
    "entity": [
        "identity",
        "semantics",
        "properties",
        "relations",
        "layer"
    ]
}).map(([name,keys])=>[name,Object.freeze(keys)])))
