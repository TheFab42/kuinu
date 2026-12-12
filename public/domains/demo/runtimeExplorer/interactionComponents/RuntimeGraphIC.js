import { InteractionComponent } from "kuinu/InteractionComponent.js"

/** Deterministic, read-only SVG projection of an already authorized graph DTO. */
export class RuntimeGraphIC extends InteractionComponent {
    static declaration = {
        layer: "RuntimeGraphIC",
        semantics: {purpose: "Display authorized semantic nodes and typed relationships without runtime access", userGoal: "Explore authorized runtime semantics", guidance: "Use only authorized read-only semantic evidence."},
        intentContract: {
            inbound: {applyProjection: {}, setView: {}, highlightReferences: {}},
            outbound: {selectionChanged: {}}
        }
    }
    #snapshot = {nodes: [], edges: []}
    #perspective = "Structure"
    #filter = ""
    #zoom = 1
    #selected = null
    #interactionComponent = this.defineInteractionComponent({
        layer: RuntimeGraphIC.declaration.layer,
        dataModel: () => ({}),
        intentMapping: () => ({inbound: {
            applyProjection: [{action: "applyProjection"}],
            setView: [{action: "setView"}],
            highlightReferences: [{action: "highlightReferences"}]
        }}),
        stateMachine: () => ({defaultState: "Available", rules: {Available: {
            definition: {id: 0, priority: -1},
            actions: {
                applyProjection: {action: async ({snapshot}) => {
                    if (!snapshot || !Array.isArray(snapshot.nodes) || !Array.isArray(snapshot.edges)) return
                    this.#snapshot = snapshot
                    if (this.#selected && !snapshot.nodes.some(node => node.id === this.#selected)) this.#selected = null
                    await this.#interactionComponent.refreshInteractionComponent("graph")
                }},
                setView: {action: async ({perspective, filter, zoom}) => {
                    const perspectives = ["Structure", "Communication", "Semantics", "Execution", "Domain Model"]
                    if (perspectives.includes(perspective)) this.#perspective = perspective
                    if (typeof filter === "string") this.#filter = filter.slice(0, 120)
                    if (typeof zoom === "number" && Number.isFinite(zoom)) this.#zoom = Math.max(.5, Math.min(2, zoom))
                    await this.#interactionComponent.refreshInteractionComponent("graph")
                }},
                highlightReferences: {action: async ({references}) => {
                    const matched = (Array.isArray(references) ? references : []).find(ref =>
                        this.#snapshot.nodes.some(node => node.id === ref.nodeId))
                    if (matched) this.#selected = matched.nodeId
                    await this.#interactionComponent.refreshInteractionComponent("graph")
                }},
                selectNode: {action: async ({nodeId}) => {
                    if (!this.#snapshot.nodes.some(node => node.id === nodeId)) return
                    this.#selected = nodeId
                    await this.#interactionComponent.refreshInteractionComponent("graph")
                    return this.#interactionComponent.intent2Owner({type: "selectionChanged",
                        intent: {nodeId, revision: this.#snapshot.revision ?? null}})
                }}
            }
        }}}),
        UIdefinition: () => ({default: {
            graph: {parent: this, className: "FabElement",
                parameters: {tag: "span", innerHTML: () => this.#markup()},
                events: [
                    {event: "click", function: async event => {
                        const node = event.target.closest("[data-explorer-node]")
                        if (node) await this.#interactionComponent.stateChange({action: "selectNode",
                            args: {nodeId: node.dataset.explorerNode}})
                    }},
                    {event: "keydown", function: async event => {
                        if (!["Enter", " "].includes(event.key)) return
                        const node = event.target.closest("[data-explorer-node]")
                        if (!node) return
                        event.preventDefault()
                        await this.#interactionComponent.stateChange({action: "selectNode",
                            args: {nodeId: node.dataset.explorerNode}})
                    }}
                ],
                style: [{when: {}, style: {display: "block", padding: "12px", backgroundColor: "#151719",
                    color: "#E7F0F8", minHeight: "360px", borderRadius: "12px", maxWidth: "100%", overflow: "auto"}}]}
        }})
    })
    #escape(value) {
        return String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")
    }
    #markup() {
        const visible = this.#snapshot.nodes.filter(node => node.id.toLocaleLowerCase().includes(this.#filter.toLocaleLowerCase())).slice(0, 100)
        const visibleIds = new Set(visible.map(node => node.id))
        const kinds = this.#perspective === "Structure" ? ["contains", "owns", "instanceOf"] :
            this.#perspective === "Domain Model" ? ["contains", "instanceOf"] :
            this.#perspective === "Semantics" ? ["represents", "importsKnowledge", "exposesCapability", "providesCapability", "delegatesCapability"] :
            this.#perspective === "Communication" ? ["subscribes", "authorizes"] : ["observed", "transition"]
        const edges = this.#snapshot.edges.filter(edge =>
            visibleIds.has(edge.from) && visibleIds.has(edge.to) && kinds.includes(edge.kind))
        // An authorized forest can contain multiple roots; cycles are deliberately not followed.
        const parents = new Map()
        for (const edge of edges) if (["contains", "owns"].includes(edge.kind) && !parents.has(edge.to)) parents.set(edge.to, edge.from)
        const depth = nodeId => {
            let current = nodeId, count = 0
            const visited = new Set([current])
            while (parents.has(current) && count < 6) {
                current = parents.get(current)
                if (visited.has(current)) break
                visited.add(current)
                count++
            }
            return count
        }
        const positions = new Map(visible.map((node, i) => [node.id, {
            x: 18 + depth(node.id) * 32, y: 14 + i * 49
        }]))
        const height = Math.max(320, visible.length * 49 + 30)
        const connectors = edges.map(edge => {
            const a = positions.get(edge.from), b = positions.get(edge.to)
            return '<path d="M' + (a.x + 20) + ' ' + (a.y + 30) + ' L' + (b.x + 20) + ' ' + b.y +
                '" fill="none" stroke="#788a93" stroke-width="1.5"><title>' + this.#escape(edge.kind) + '</title></path>'
        }).join("")
        const labels = visible.map(node => {
            const p = positions.get(node.id), selected = node.id === this.#selected
            const foreground = selected || ["class", "instance"].includes(node.kind) ? "#191d1b" : "#E7F0F8"
            const background = selected ? "#C7F000" : node.kind === "instance" ? "#F4EFE4" :
                node.kind === "class" ? "#E7F0F8" : "#343b40"
            return '<g role="button" tabindex="0" aria-label="' + this.#escape(node.id) +
                '" data-explorer-node="' + this.#escape(node.id) + '"><rect x="' + p.x +
                '" y="' + p.y + '" width="570" height="37" rx="7" fill="' + background +
                '"/><text x="' + (p.x + 10) + '" y="' + (p.y + 23) + '" font-size="12" fill="' +
                foreground + '">' + this.#escape(node.kind + " · " + node.id).slice(0, 135) +
                '</text></g>'
        }).join("")
        const note = this.#snapshot.truncated ? " · discovery limit reached" : ""
        return '<div role="status" style="font-size:12px;margin-bottom:8px">' +
            this.#escape(this.#perspective) + ': ' + visible.length + ' authorized nodes, ' + edges.length +
            ' supported edges' + note + '</div>' +
            (visible.length ? '<svg viewBox="0 0 900 ' + height + '" width="' + (900 * this.#zoom) +
            '" height="' + (height * this.#zoom) + '" role="group" aria-label="Authorized semantic graph">' +
            connectors + labels + '</svg>' :
            '<p>No authorized nodes match. Unknown evidence is not rendered as a relationship.</p>')
    }
}
