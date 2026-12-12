import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class ExplorerPageIC extends InteractionComponent {
    static declaration = {
        layer: "ExplorerPageIC",
        semantics: {purpose: "Present authorized Runtime Explorer graph, controls and detail inspection"},
        intentContract: {inbound: {applyView: {}, applyDetails: {}, applyAgentResult: {}},
            outbound: {refreshRequested: {}, inspectRequested: {}, promptSubmitted: {}}}
    }

    #snapshot = {nodes: [], edges: [], limitations: []}
    #status = "loading"
    #details = {status: "Select an authorized node"}
    #message = "Read-only semantic lookup. No external agent is connected."
    #trace = []
    #selected = null
    #perspective = "Structure"
    #search = ""
    #zoom = 1
    #interactionComponent = this.defineInteractionComponent({
        layer: ExplorerPageIC.declaration.layer,
        dataModel: () => ({}),
        intentMapping: () => ({inbound: {
            applyView: [{action: "applyView"}],
            applyDetails: [{action: "applyDetails"}],
            applyAgentResult: [{action: "applyAgentResult"}]
        }}),
        stateMachine: () => ({defaultState: "Available", rules: {
            Available: {definition: {id: 0, priority: -1}, actions: {
                applyView: {action: async ({snapshot, status}) => {
                    this.#snapshot = snapshot
                    this.#status = status
                    if (this.#selected && !snapshot.nodes.some(node => node.id === this.#selected)) {
                        this.#selected = null
                        this.#details = {status: "Previous selection is no longer available"}
                    }
                    await this.#refresh()
                }},
                applyDetails: {action: async ({details}) => {
                    this.#details = details
                    await this.#interactionComponent.refreshInteractionComponent("inspector")
                }},
                applyAgentResult: {action: async ({message, trace, references}) => {
                    this.#message = String(message)
                    this.#trace = Array.isArray(trace) ? trace : []
                    const match = (references ?? []).find(ref => this.#snapshot.nodes.some(node => node.id === ref.nodeId))
                    if (match) this.#selected = match.nodeId
                    await this.#refresh()
                }},
                refreshRequested: {action: async () => this.#interactionComponent.intent2Owner({type: "refreshRequested", intent: {}})},
                inspectRequested: {action: async ({nodeId}) => {
                    if (!this.#snapshot.nodes.some(node => node.id === nodeId)) return
                    this.#selected = nodeId
                    await this.#interactionComponent.refreshInteractionComponent("graph")
                    await this.#interactionComponent.intent2Owner({type: "inspectRequested", intent: {nodeId}})
                }},
                promptSubmitted: {action: async ({prompt}) => this.#interactionComponent.intent2Owner({type: "promptSubmitted", intent: {prompt}})}
            }}
        }}),
        UIdefinition: () => ({default: {
            shell: {parent: this, className: "BasicInteractionComponent",
                style: [{when: {}, style: {display: "grid", gap: "14px", padding: "20px", width: "100%", boxSizing: "border-box", minWidth: "0"}}]},
            title: {parent: "shell", className: "FabElement",
                parameters: {tag: "h1", innerHTML: "Kuinu Runtime Explorer"},
                style: [{when: {}, style: {fontSize: "32px", margin: "0", color: "#242424"}}]},
            description: {parent: "shell", className: "FabElement",
                parameters: {tag: "div", innerHTML: "Authorized, read-only semantic relationships. Unavailable runtime evidence remains explicitly unknown."},
                style: [{when: {}, style: {fontSize: "14px", color: "#51564e"}}]},
            toolbar: {parent: "shell", className: "FabElement",
                parameters: {tag: "div", innerHTML: () => this.#toolbar()},
                events: [{event: "click", function: async event => {
                    const p = event.target.closest("[data-perspective]")
                    if (p) {this.#perspective = p.dataset.perspective; await this.#interactionComponent.refreshInteractionComponent("toolbar"); await this.#interactionComponent.refreshInteractionComponent("graph")}
                    const refresh = event.target.closest("[data-refresh]")
                    if (refresh) await this.#interactionComponent.stateChange({action: "refreshRequested", args: {}})
                    const zoom = event.target.closest("[data-zoom]")
                    if (zoom) {this.#zoom = Math.max(.5, Math.min(2, this.#zoom + Number(zoom.dataset.zoom))); await this.#interactionComponent.refreshInteractionComponent("graph")}
                }}, {event: "input", function: async event => {
                    if (event.target.matches("[data-search]")) {this.#search = event.target.value; await this.#interactionComponent.refreshInteractionComponent("graph")}
                }}],
                style: [{when: {}, style: {width: "100%"}}]},
            content: {parent: "shell", className: "BasicInteractionComponent",
                style: [{when: {breakpoint: "screen"}, style: {display: "grid", gridTemplateColumns: "minmax(0, 2fr) minmax(250px, 1fr)", gap: "12px"}},
                    {when: {breakpoint: "laptop"}, style: {display: "grid", gridTemplateColumns: "minmax(0, 2fr) minmax(240px, 1fr)", gap: "12px"}},
                    {when: {breakpoint: "mobile"}, style: {display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "12px"}}]},
            graph: {parent: "content", className: "FabElement",
                parameters: {tag: "div", innerHTML: () => this.#graph()},
                events: [{event: "click", function: async event => {
                    const node = event.target.closest("[data-node]")
                    if (node) await this.#interactionComponent.stateChange({action: "inspectRequested", args: {nodeId: node.dataset.node}})
                }}, {event: "keydown", function: async event => {
                    if (event.key !== "Enter" && event.key !== " ") return
                    const node = event.target.closest("[data-node]")
                    if (node) {event.preventDefault(); await this.#interactionComponent.stateChange({action: "inspectRequested", args: {nodeId: node.dataset.node}})}
                }}],
                style: [{when: {}, style: {display: "block", minHeight: "380px", backgroundColor: "#151719", color: "#e8ebea", borderRadius: "12px", overflow: "auto", padding: "12px"}}]},
            inspector: {parent: "content", className: "FabElement",
                parameters: {tag: "div", innerHTML: () => this.#inspector()},
                style: [{when: {}, style: {display: "block", backgroundColor: "#F4EFE4", padding: "14px", borderRadius: "12px", minWidth: "0", overflowWrap: "anywhere", fontSize: "13px"}}]},
            prompt: {parent: "shell", className: "FabElement",
                parameters: {tag: "div", innerHTML: '<label for="runtime-explorer-question" style="display:block;font-weight:700;margin-bottom:8px">Explore authorized semantics</label><textarea id="runtime-explorer-question" style="width:100%;box-sizing:border-box;min-height:70px;border:1px solid #aaa;border-radius:8px;padding:10px;font:inherit" placeholder="Find registered semantic nodes…"></textarea><button type="button" data-submit style="margin-top:8px;border:0;background:#86a000;color:white;font-weight:bold;padding:9px 18px;border-radius:8px">Search read-only</button>'},
                events: [{event: "click", function: async event => {
                    if (!event.target.closest("[data-submit]")) return
                    const input = event.currentTarget.querySelector("textarea")
                    await this.#interactionComponent.stateChange({action: "promptSubmitted", args: {prompt: input?.value ?? ""}})
                }}],
                style: [{when: {}, style: {backgroundColor: "#E7F0F8", padding: "14px", borderRadius: "12px"}}]},
            response: {parent: "shell", className: "FabElement",
                parameters: {tag: "div", innerHTML: () => '<strong>Query result (not an AI response)</strong><pre style="white-space:pre-wrap;overflow-wrap:anywhere">' + this.#escape(this.#message) + '</pre><small>Observed query calls: ' + this.#escape(this.#trace.map(step => step.operation + ": " + step.outcome).join(", ") || "none") + '</small>'},
                style: [{when: {}, style: {padding: "12px", backgroundColor: "#F4EFE4", borderRadius: "10px", fontSize: "13px"}}]}
        }})
    })

    async #refresh() {
        for (const id of ["toolbar", "graph", "inspector", "response"]) await this.#interactionComponent.refreshInteractionComponent(id)
    }
    #escape(value) {
        return String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;")
    }
    #toolbar() {
        const names = ["Structure", "Communication", "Semantics", "Execution", "Domain Model"]
        return '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">' +
            names.map(name => '<button type="button" data-perspective="' + this.#escape(name) + '" aria-pressed="' + (name === this.#perspective) +
                '" style="border:0;padding:8px;border-radius:7px;background:' + (name === this.#perspective ? "#C7F000" : "#e5e6e2") + '">' + this.#escape(name) + '</button>').join("") +
            '<input data-search aria-label="Filter visible nodes" placeholder="Search IDs" style="padding:7px;min-width:110px;max-width:180px">' +
            '<button type="button" data-zoom="-0.25">−</button><button type="button" data-zoom="0.25">+</button>' +
            '<button type="button" data-refresh>Refresh authorized view</button></div>'
    }
    #graph() {
        const all = this.#snapshot.nodes.filter(node => node.id.toLocaleLowerCase().includes(this.#search.toLocaleLowerCase()))
        const nodes = all.slice(0, 100)
        const visible = new Set(nodes.map(node => node.id))
        const types = this.#perspective === "Structure" ? ["contains", "owns", "instanceOf"] :
            this.#perspective === "Domain Model" ? ["contains", "instanceOf"] :
            this.#perspective === "Semantics" ? ["represents", "importsKnowledge", "exposesCapability", "providesCapability", "delegatesCapability"] :
            this.#perspective === "Communication" ? ["subscribes", "authorizes"] : ["observed", "transition"]
        const edges = this.#snapshot.edges.filter(edge => visible.has(edge.from) && visible.has(edge.to) && types.includes(edge.kind))
        const width = 920, rowHeight = 54, height = Math.max(320, nodes.length * rowHeight + 40)
        const positions = new Map(nodes.map((node, index) => [node.id, {x: 24 + (node.kind === "instance" ? 280 : node.kind === "class" ? 155 : 0), y: 20 + index * rowHeight}]))
        const scale = this.#zoom
        const edgeMarkup = edges.map(edge => {
            const a = positions.get(edge.from), b = positions.get(edge.to)
            return '<path d="M' + (a.x + 125) + ' ' + (a.y + 19) + ' L' + (b.x + 2) + ' ' + (b.y + 19) + '" stroke="#8391a0" stroke-width="1.5" fill="none"><title>' + this.#escape(edge.kind) + '</title></path>'
        }).join("")
        const nodeMarkup = nodes.map(node => {
            const pos = positions.get(node.id), selected = this.#selected === node.id
            return '<g data-node="' + this.#escape(node.id) + '" tabindex="0" role="button" aria-label="' + this.#escape(node.id) + '">' +
                '<rect x="' + pos.x + '" y="' + pos.y + '" width="480" height="38" rx="8" fill="' + (selected ? "#C7F000" : node.kind === "instance" ? "#F4EFE4" : node.kind === "class" ? "#E7F0F8" : "#31383c") +
                '" stroke="' + (selected ? "#C7F000" : "#69767a") + '"/><text x="' + (pos.x + 12) + '" y="' + (pos.y + 23) +
                '" fill="' + (selected || ["instance", "class"].includes(node.kind) ? "#171717" : "#f1f1f1") +
                '" font-size="12">' + this.#escape(node.kind + " · " + node.id).slice(0, 110) + '</text></g>'
        }).join("")
        const notice = !nodes.length ? '<p>No authorized nodes in this view.</p>' : ''
        return '<div style="font:12px sans-serif;color:#ccd6da;margin:4px 0 12px">' + this.#escape(this.#status) +
            ' · ' + nodes.length + ' visible nodes · ' + edges.length + ' known ' + this.#escape(this.#perspective) + ' edges. ' +
            (this.#snapshot.truncated ? 'Discovery limit reached; view may be incomplete.' : '') + '</div>' + notice +
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + width + ' ' + height +
            '" width="' + (width * scale) + '" height="' + (height * scale) +
            '" role="group" aria-label="Authorized runtime semantic graph">' + edgeMarkup + nodeMarkup + '</svg>'
    }
    #inspector() {
        const content = this.#details.status ? this.#details.status :
            this.#details.id + "\nkind: " + this.#details.kind +
            "\nprovenance: " + this.#details.provenance +
            "\nauthorized relationships: " + (this.#details.edges?.length ?? 0)
        return '<strong>Inspector</strong><pre style="white-space:pre-wrap;overflow-wrap:anywhere">' + this.#escape(content) + '</pre>' +
            '<strong>Evidence limitations</strong><ul>' + (this.#snapshot.limitations ?? []).map(note => '<li>' + this.#escape(note) + '</li>').join("") +
            '</ul><small>Unknown is not denied. No instance inspection, execution or event tracing is implied.</small>'
    }
}
