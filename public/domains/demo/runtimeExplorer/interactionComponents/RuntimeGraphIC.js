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
    #mode = "Declared"
    #fit = true
    #selected = null
    #collapsed = new Set()
    #offsetX = 0
    #offsetY = 0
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
                setView: {action: async ({perspective, filter, zoom, fit, mode}) => {
                    const perspectives = ["Structure", "Communication", "Semantics", "Execution", "Domain Model"]
                    if (["Declared", "Live"].includes(mode)) this.#mode = mode
                    if (typeof zoom === "number" && zoom !== this.#zoom) this.#fit = false
                    if (perspectives.includes(perspective)) this.#perspective = perspective
                    if (typeof filter === "string") this.#filter = filter.slice(0, 120)
                    if (typeof zoom === "number" && Number.isFinite(zoom)) this.#zoom = Math.max(.5, Math.min(2, zoom))
                    if (fit === true) {
                        this.#fit = true
                        this.#zoom = 1
                        this.#offsetX = this.#offsetY = 0
                    }
                    await this.#interactionComponent.refreshInteractionComponent("graph")
                }},
                toggleBranch: {action: async ({nodeId}) => {
                    if (!this.#snapshot.nodes.some(node => node.id === nodeId)) return
                    if (this.#collapsed.has(nodeId)) this.#collapsed.delete(nodeId)
                    else this.#collapsed.add(nodeId)
                    await this.#interactionComponent.refreshInteractionComponent("graph")
                }},
                moveCanvas: {action: async ({dx, dy}) => {
                    if (!Number.isFinite(dx) || !Number.isFinite(dy)) return
                    this.#fit = false
                    this.#offsetX = Math.max(-2000, Math.min(2000, this.#offsetX + dx))
                    this.#offsetY = Math.max(-2000, Math.min(2000, this.#offsetY + dy))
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
                        const branch = event.target.closest("[data-explorer-expand]")
                        if (branch) {
                            await this.#interactionComponent.stateChange({action: "toggleBranch",
                                args: {nodeId: branch.dataset.explorerExpand}})
                            return
                        }
                        const pan = event.target.closest("[data-explorer-pan]")
                        if (pan) {
                            const direction = pan.dataset.explorerPan
                            await this.#interactionComponent.stateChange({action: "moveCanvas", args: {
                                dx: direction === "left" ? -100 : direction === "right" ? 100 : 0,
                                dy: direction === "up" ? -100 : direction === "down" ? 100 : 0
                            }})
                            return
                        }
                        const node = event.target.closest("[data-explorer-node]")
                        if (node) await this.#interactionComponent.stateChange({action: "selectNode",
                            args: {nodeId: node.dataset.explorerNode}})
                    }},
                    {event: "keydown", function: async event => {
                        if (!["Enter", " "].includes(event.key)) return
                        const branch = event.target.closest("[data-explorer-expand]")
                        if (branch) {
                            event.preventDefault()
                            await this.#interactionComponent.stateChange({action: "toggleBranch", args: {nodeId: branch.dataset.explorerExpand}})
                            return
                        }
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
        const matching = allNodes.filter(node => (this.#mode === "Declared" ? node.kind !== "instance" : ["domain", "instance"].includes(node.kind)) && (!search ||
            (node.id + " " + this.#nodeLabel(node)).toLocaleLowerCase().includes(search)))
        const fullStructure = this.#snapshot.edges.filter(edge =>
            edge.kind === "contains" || edge.kind === "owns")
        const descendants = new Map(this.#snapshot.nodes.map(node => [node.id, []]))
        for (const edge of fullStructure) descendants.get(edge.from)?.push(edge.to)
        const hidden = new Set()
        const traverse = (id, visited = new Set()) => {
            if (visited.has(id)) return
            visited.add(id)
            for (const child of descendants.get(id) ?? []) {
                hidden.add(child)
                traverse(child, visited)
            }
        }
        for (const id of [...this.#collapsed]) {
            if (descendants.has(id)) traverse(id)
            else this.#collapsed.delete(id)
        }
        // When searching, show matches regardless of collapsed ancestry.
        const visible = matching.filter(node => search || !hidden.has(node.id)).slice(0, 100)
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

        // Deterministic top-down grid. Levels are horizontal rows, each card
        // occupies its own bounded column. No implied parentage from other edges.
        const width = 178, height = 58, gapX = 34, gapY = 56, padding = 30
        const columnCount = Math.max(1, ...columns.map(column => column.length))
        const canvasWidth = Math.max(760, columnCount * (width + gapX) + padding * 2)
        const canvasHeight = Math.max(420, columns.length * (height + gapY) + padding * 2)
        const coordinates = new Map()
        for (let depth = 0; depth < columns.length; depth++) {
            const level = columns[depth]
            const startX = padding + (columnCount - level.length) * (width + gapX) / 2
            for (let index = 0; index < level.length; index++) {
                coordinates.set(level[index], {
                    x: startX + index * (width + gapX),
                    y: padding + depth * (height + gapY)
                })
            }
        }
        const pos = id => coordinates.get(id)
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
                    node.kind === "class" ? "Declared class" : node.kind) + '</text>' +
                ((children.get(node.id)?.length || this.#collapsed.has(node.id)) ?
                    '<g data-explorer-expand="' + this.#escape(node.id) + '" role="button" tabindex="0" aria-label="Toggle descendants">' +
                    '<circle cx="164" cy="44" r="9" fill="#C7F000"/><text x="160" y="48" fill="#172020" font-size="12">' +
                    (this.#collapsed.has(node.id) ? "+" : "−") + '</text></g>' : "") + '</g>'
        }).join("")
        const limited = matching.length > 100 || this.#snapshot.truncated
        const note = limited ? " · bounded discovery" : ""
        const help = this.#perspective === "Structure" || this.#perspective === "Domain Model" ?
            "Select a card to inspect its authorized relationships." :
            "Select a card to reveal its authorized relationships. Unobserved connections are not invented."
        return '<div style="display:flex;justify-content:flex-end;gap:6px;margin-bottom:7px">' +
            ["left", "up", "down", "right"].map(direction =>
                '<button type="button" data-explorer-pan="' + direction + '" aria-label="Pan ' +
                direction + '" style="padding:3px 8px;border:1px solid #546166;background:#263036;color:#fff;border-radius:5px">' +
                ({left:"←",right:"→",up:"↑",down:"↓"}[direction]) + '</button>').join("") + '</div>' +
            '<div role="status" style="font-size:12px;margin-bottom:7px;color:#E7F0F8">' +
            this.#escape(this.#mode + " · " + this.#perspective) + ' · ' + visible.length + ' authorized nodes · ' +
            illustrated.length + ' visible relationships' + note + '</div>' +
            '<div style="font-size:11px;color:#B1BCC0;margin-bottom:10px">' + this.#escape(help) + '</div>' +
            (visible.length ? '<svg viewBox="0 0 ' + canvasWidth + " " + canvasHeight +
            '" width="' + (this.#fit ? "100%" : Math.round(canvasWidth * this.#zoom)) +
            '" height="' + (this.#fit ? "420" : Math.round(canvasHeight * this.#zoom)) +
            '" role="group" aria-label="Authorized semantic architecture">' +
            '<g transform="translate(' + this.#offsetX + ',' + this.#offsetY + ')">' +
            lines + cards + '</g></svg>' :
            '<p>No authorized nodes match. Unknown evidence is not rendered as a relationship.</p>')
    }
}
