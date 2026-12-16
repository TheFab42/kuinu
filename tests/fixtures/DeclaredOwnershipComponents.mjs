// Test-only declared component classes; deliberately no runtime constructors.
export class Root {
    static type = "Workspace"
    static declaration = {layer: "Root", ownership: {children: [
        "kuinu.demo.Left", "kuinu.demo.Right", "kuinu.external.External",
        "kuinu.demo.private.Secret"
    ]}}
}
export class Viewer {
    static type = "Workspace"
    static declaration = {layer: "Viewer"}
}
export class Left {
    static type = "Workspace"
    static declaration = {layer: "Left", ownership: {children: ["kuinu.demo.Shared"]}}
}
export class Right {
    static type = "Workspace"
    static declaration = {layer: "Right", ownership: {children: ["kuinu.demo.Shared"]}}
}
export class Shared {
    static type = "Workspace"
    static declaration = {layer: "Shared", ownership: {children: ["kuinu.demo.Recursive"]}}
}
export class Recursive {
    static type = "Workspace"
    static declaration = {layer: "Recursive", ownership: {children: ["kuinu.demo.Shared"]}}
}
export class External {
    static type = "Workspace"
    static declaration = {layer: "External"}
}
export class Secret {
    static type = "Workspace"
    static declaration = {layer: "Secret"}
}
export class Bad {
    static type = "Workspace"
    static declaration = {layer: "Bad", ownership: {children: ["kuinu.demo.Ghost"]}}
}
export class Malformed {
    static type = "Workspace"
    static declaration = {layer: "Malformed", ownership: {children: [{}]}}
}
export class MandatoryOwner {
    static type = "Workspace"
    static declaration = {
        identity: {id: "MandatoryOwner", name: "Mandatory owner", type: "Workspace"},
        layer: {
            serviceContract: {health: {parameters: {}}},
            composition: {child: {entity: "MissingChild", cardinality: "1"}}
        }
    }
}
export class OptionalOwner {
    static type = "Workspace"
    static declaration = {
        identity: {id: "OptionalOwner", name: "Optional owner", type: "Workspace"},
        layer: {
            serviceContract: {health: {parameters: {}}},
            composition: {child: {entity: "MissingChild", cardinality: "0..1"}}
        }
    }
}
