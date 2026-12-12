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
    // Presentation-only layout: consumes authorized DTOs and never queries runtime authorities.
    #nodeLabel(node) {
        if (typeof node.label === "string" && node.label !== node.id) return node.label
        try {
            const parts = JSON.parse(node.id)
            if (Array.isArray(parts) && parts.length > 1) {
                const raw = String(parts.at(-1))
                if (parts[0] === "instance") return raw.split(/[/:]/).at(-1)
                return raw.split(".").at(-1)
            }
        } catch {}
        return node.id.split(/[.:/]/).at(-1)
    }

    #markup() {
        const search = this.#filter.trim().toLocaleLowerCase()
        const allNodes = [...this.#snapshot.nodes].sort((a, b) => a.id.localeCompare(b.id))
        const matching = allNodes.filter(node => !search ||
            (node.id + " " + this.#nodeLabel(node)).toLocaleLowerCase().includes(search))
        const visible = matching.slice(0, 100)
        const visibleIds = new Set(visible.map(node => node.id))
        const structural = new Set(["contains", "owns"])
        const relationshipKinds = this.#perspective === "Structure" || this.#perspective === "Domain Model" ?
            structural : this.#perspective === "Communication" ? new Set(["subscribes", "authorizes"]) :
            this.#perspective === "Semantics" ? new Set(["represents", "importsKnowledge",
                "exposesCapability", "providesCapability", "delegatesCapability"]) :
            new Set(["observed", "transition"])
        const allEdges = this.#snapshot.edges.filter(edge => visibleIds.has(edge.from) &&
            visibleIds.has(edge.to))
        const selectedEdges = allEdges.filter(edge => relationshipKinds.has(edge.kind))
        // Use only actual structural edges for the hierarchy. Non-structural relations
        // must never be reinterpreted as parentage (including instanceOf).
        const parents = new Map()
        const children = new Map(visible.map(node => [node.id, []]))
        for (const edge of allEdges.filter(edge => structural.has(edge.kind)).sort((a, b) =>
            a.kind.localeCompare(b.kind) || a.from.localeCompare(b.from) || a.to.localeCompare(b.to))) {
            if (edge.from === edge.to || parents.has(edge.to)) continue
            let ancestor = edge.from, cyclic = false
            while (parents.has(ancestor)) {
                if (ancestor === edge.to) {cyclic = true; break}
                ancestor = parents.get(ancestor)
            }
            if (ancestor === edge.to || cyclic) continue
            parents.set(edge.to, edge.from)
            children.get(edge.from).push(edge.to)
        }
        for (const group of children.values()) group.sort((a, b) => a.localeCompare(b))
        const roots = visible.filter(node => !parents.has(node.id)).map(node => node.id)
        const rank = new Map(), columns = []
        const visited = new Set()
        const visit = (id, depth) => {
            if (visited.has(id)) return
            visited.add(id)
            rank.set(id, depth)
            ;(columns[depth] ??= []).push(id)
            for (const child of children.get(id) ?? []) visit(child, depth + 1)
        }
        for (const root of roots) visit(root, 0)
        for (const node of visible) visit(node.id, 0)

        // Center children below parents with a deterministic tidy-tree style x coordinate.
        const width = 178, height = 58, gapX = 32, gapY = 74, padding = 30
        const coordinates = new Map()
        let cursor = 0
        const assignX = id => {
            const descendants = (children.get(id) ?? []).filter(child => visited.has(child))
            const childXs = descendants.map(assignX)
            const x = childXs.length ? (childXs[0] + childXs.at(-1)) / 2 : cursor++ * (width + gapX)
            coordinates.set(id, {x, y: padding + rank.get(id) * (height + gapY)})
            return x
        }
        for (const root of roots) assignX(root)
        for (const node of visible) if (!coordinates.has(node.id)) assignX(node.id)
        const count = Math.max(cursor, 1)
        const canvasWidth = Math.max(760, count * (width + gapX) + padding * 2)
        const canvasHeight = Math.max(420, (columns.length * (height + gapY)) + padding * 2)
        const shift = canvasWidth > 760 ? padding : (canvasWidth - count * (width + gapX)) / 2
        const pos = id => {
            const item = coordinates.get(id)
            return item && {x: item.x + shift, y: item.y}
        }
        // Avoid visual edge spaghetti: Structure displays its layout edges; all
        // other perspectives show only relations touching the selected node.
        const illustrated = selectedEdges.filter(edge =>
            this.#perspective === "Structure" || this.#perspective === "Domain Model" ||
            (this.#selected && (edge.from === this.#selected || edge.to === this.#selected)))
        const lines = illustrated.map(edge => {
            const a = pos(edge.from), b = pos(edge.to)
            if (!a || !b) return ""
            const startX = a.x + width / 2, startY = a.y + height
            const endX = b.x + width / 2, endY = b.y
            const structuralEdge = structural.has(edge.kind)
            const d = structuralEdge ?
                "M" + startX + " " + startY + " V" + ((startY + endY) / 2) +
                " H" + endX + " V" + endY :
                "M" + (a.x + width) + " " + (a.y + height / 2) +
                " C" + (a.x + width + 35) + " " + (a.y + height / 2) +
                " " + (b.x - 35) + " " + (b.y + height / 2) +
                " " + b.x + " " + (b.y + height / 2)
            return '<path d="' + d + '" fill="none" stroke="' +
                (structuralEdge ? "#65757F" : "#C7F000") +
                '" stroke-width="' + (structuralEdge ? "1.5" : "2.5") +
                '" stroke-opacity=".85"><title>' + this.#escape(edge.kind) + '</title></path>'
        }).join("")
        const icons = {domain: "◈", class: "◇", instance: "●", layer: "▦",
            concept: "◎", domainCapability: "◆", layerCapability: "◆"}
        const cards = visible.map(node => {
            const p = pos(node.id), selected = this.#selected === node.id
            const isInstance = node.kind === "instance"
            const isClass = node.kind === "class"
            const cardColor = selected ? "#C7F000" : isInstance ? "#F4EFE4" :
                isClass ? "#E7F0F8" : node.kind === "domain" ? "#343D42" : "#273138"
            const ink = selected || isInstance || isClass ? "#172020" : "#EDF4F4"
            const label = this.#nodeLabel(node)
            const shortLabel = label.length > 23 ? label.slice(0, 22) + "…" : label
            return '<g role="button" tabindex="0" data-explorer-node="' +
                this.#escape(node.id) + '" aria-label="' + this.#escape(label + ", " + node.kind) +
                '" style="cursor:pointer" transform="translate(' + p.x + ',' + p.y + ')">' +
                '<rect width="' + width + '" height="' + height + '" rx="11" fill="' + cardColor +
                '" stroke="' + (selected ? "#C7F000" : "#74858A") +
                '" stroke-width="' + (selected ? "2" : ".7") + '"/>' +
                '<text x="12" y="24" fill="' + ink +
                '" font-size="14" font-weight="600">' + this.#escape((icons[node.kind] ?? "·") +
                " " + shortLabel) + '</text>' +
                '<text x="14" y="43" font-size="10" fill="' + ink +
                '" opacity=".72">' + this.#escape(node.kind === "instance" ? "Live instance" :
                    node.kind === "class" ? "Declared class" : node.kind) + '</text></g>'
        }).join("")
        const limited = matching.length > 100 || this.#snapshot.truncated
        const note = limited ? " · bounded discovery" : ""
        const help = this.#perspective === "Structure" || this.#perspective === "Domain Model" ?
            "Select a card to inspect its authorized relationships." :
            "Select a card to reveal its authorized relationships. Unobserved connections are not invented."
        return '<div role="status" style="font-size:12px;margin-bottom:7px;color:#E7F0F8">' +
            this.#escape(this.#perspective) + ' · ' + visible.length + ' authorized nodes · ' +
            illustrated.length + ' visible relationships' + note + '</div>' +
            '<div style="font-size:11px;color:#B1BCC0;margin-bottom:10px">' + this.#escape(help) + '</div>' +
            (visible.length ? '<svg viewBox="0 0 ' + canvasWidth + " " + canvasHeight +
            '" width="' + Math.round(canvasWidth * this.#zoom) +
            '" height="' + Math.round(canvasHeight * this.#zoom) +
            '" role="group" aria-label="Authorized semantic architecture">' +
            lines + cards + '</svg>' :
            '<p>No authorized nodes match. Unknown evidence is not rendered as a relationship.</p>')
    }
}
