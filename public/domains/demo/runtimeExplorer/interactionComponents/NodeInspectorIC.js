import { InteractionComponent } from "kuinu/InteractionComponent.js"

/** Metadata-only inspector; it never receives raw instances or registry objects. */
export class NodeInspectorIC extends InteractionComponent {
    static declaration = {
        layer: "NodeInspectorIC",
        semantics: {purpose: "Show authorized selected-node metadata with evidence provenance", userGoal: "Explore authorized runtime semantics", guidance: "Use only authorized read-only semantic evidence."},
        intentContract: {inbound: {showDetails: {}}, outbound: {}}
    }
    #details = {status: "Select an authorized node"}
    #limitations = []
    #interactionComponent = this.defineInteractionComponent({
        layer: NodeInspectorIC.declaration.layer,
        dataModel: () => ({}),
        intentMapping: () => ({inbound: {showDetails: [{action: "showDetails"}]}}),
        stateMachine: () => ({defaultState: "Available", rules: {Available: {
            definition: {id: 0, priority: -1},
            actions: {showDetails: {action: async ({details, limitations}) => {
                this.#details = details ?? {status: "unavailable"}
                this.#limitations = Array.isArray(limitations) ? limitations : []
                await this.#interactionComponent.refreshInteractionComponent("panel")
            }}}
        }}}),
        UIdefinition: () => ({default: {
            panel: {parent: this, className: "FabElement",
                parameters: {tag: "span", innerHTML: () => this.#markup()},
                style: [{when: {}, style: {display: "block", padding: "15px", backgroundColor: "#F4EFE4",
                    borderRadius: "12px", minWidth: "0", overflowWrap: "anywhere", fontSize: "13px"}}]}
        }})
    })
    #escape(value) {
        return String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")
    }
    #markup() {
        const details = this.#details
        const lines = details.status ? [details.status] :
            ["ID: " + details.id, "Kind: " + details.kind,
                ...(typeof details.name === "string" ? ["Name: " + details.name] : []),
                ...(typeof details.classId === "string" ? ["Class: " + details.classId] : []),
                ...(typeof details.componentType === "string" ? ["Type: " + details.componentType] : []),
                ...(typeof details.domain === "string" ? ["Domain: " + details.domain] : []),
                "Source: " + details.provenance,
                "Authorized relationships: " + (details.edges?.length ?? 0)]
        return '<strong>Node Inspector</strong><pre style="white-space:pre-wrap;overflow-wrap:anywhere">' +
            this.#escape(lines.join("\n")) + '</pre><strong>Known limitations</strong><ul>' +
            this.#limitations.map(note => '<li>' + this.#escape(note) + '</li>').join("") +
            '</ul><small>No raw instance state, secrets, or inferred protocol events.</small>'
    }
}
