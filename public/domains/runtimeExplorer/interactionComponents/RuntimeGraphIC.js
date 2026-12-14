import { InteractionComponent } from "kuinu/InteractionComponent.js"
import { componentAppearance } from "../../webPage/frameworkDocumentation/interactionComponents/componentAppearance.js"
import { expandDeclaredOwnership } from "../declaredOwnershipLayout.js"
import { buildWorkspaceSlotRelations } from "../ownershipTreeLayout.js"
import { buildSemanticConstellation } from "../semanticConstellationLayout.js"
import { buildDomainTreeLayout } from "../domainModelLayout.js"

/** Deterministic, read-only SVG projection of an already authorized graph DTO. */
export class RuntimeGraphIC extends InteractionComponent {
    static declaration = {
        identity: {
            id: "RuntimeGraphIC",
            name: "Runtime Graph IC",
            type: "InteractionComponent"
        },

        semantics: {
            "purpose": "Display authorized semantic nodes and typed relationships without runtime access",
            "description": "Renders supplied graph projections, including semantic constellation, ownership and domain layouts, and manages local focus and camera state.",
            "userGoal": "Understand relationships and structural context visually.",
            "guidance": "The graph displays supplied evidence and does not independently authorize or access runtime objects."
        },
        relations: {represents: ["kuinu.runtimeExplorer:semanticNetwork","kuinu.runtimeExplorer:ownershipTree"],},

        layer: {
            exposure: {inspectNode: {visual: true, agentic: true, intent: "selectNode"}},
            intentContract: {
                inbound: {applyProjection: {}, setView: {}, highlightReferences: {}, selectNode: {parameters: {nodeId: {dataType: "string"}}}},
                outbound: {selectionChanged: {}}
            },

            intentMapping: ({
                inbound: {
                    applyProjection: [{action: "applyProjection"}],
                    setView: [{action: "setView"}],
                    highlightReferences: [{action: "highlightReferences"}],
                    selectNode: [{action: "selectNode"}]
                }
            }),

            dataModel: ({}),

            stateMachine: ({
                defaultState: "Available",

                rules: {Available: {
                    definition: {id: 0, priority: -1},
                    actions: {
                        applyProjection: {action: "Available_applyProjection"},
                        setView: {action: "Available_setView"},
                        toggleBranch: {action: "Available_toggleBranch"},
                        moveCanvas: {action: "Available_moveCanvas"},
                        highlightReferences: {action: "Available_highlightReferences"},
                        selectNode: {action: "Available_selectNode"}
                    }
                }}
            })
        }
    }
    #snapshot = {nodes: [], edges: []}
    #domainSelectionOverrides = new Map([["kuinu", true]])
    #expandedDomains = new Set(["kuinu"])
    #domainPanelCollapsed = false
    #perspective = "Semantics"
    #filter = ""
    #zoom = 1
    #agentNodes = new Set()
    #agentEdges = new Set()
    #mode = "Live"
    #fit = true
    #ownershipFit = false
    #allAuthorization = false
    #authorizationOperation = "receiveIntents"
    #semanticDecay = 0.15 + 2.05 * (1 - 0.65)
    #nodeSpacing = 1.2
    #semanticLayoutCache = null
    #selected = null
    #collapsed = new Set()
    #expandedDomainGroups = new Set()
    #expandedOwnershipGroups = new Set()
    #ownershipGroupIds = new Set()
    #camera = {x: 0, y: 0, scale: 1}
    #drag = null
    #pendingFit = true
    #readableInitialZoom = true
    #offsetX = 0
    #offsetY = 0
    #interactionComponent = this.defineInteractionComponent({
        layer: RuntimeGraphIC.declaration.identity.id,

        UIdefinition: () => ({default: {
            graph: {parent: this, className: "FabElement",
                parameters: {tag: "span", innerHTML: () => this.#cameraMarkup()},
                events: [
                    {event: "wheel", function: event => this.#wheel(event)},
                    {event: "pointerdown", function: event => this.#startPan(event)},
                    {event: "pointermove", function: event => this.#pan(event)},
                    {event: "pointerup", function: event => this.#endPan(event)},
                    {event: "pointercancel", function: event => this.#endPan(event)},
                    {event: "lostpointercapture", function: event => this.#endPan(event)},
                    {event: "click", function: async event => {
                        const domainControl = event.target.closest("[data-domain-action]")
                        if (domainControl) {
                            const {domainAction, domainPath} = domainControl.dataset
                            if (domainAction === "collapse") this.#domainPanelCollapsed = !this.#domainPanelCollapsed
                            if (domainAction === "expand") this.#expandedDomains.has(domainPath) ? this.#expandedDomains.delete(domainPath) : this.#expandedDomains.add(domainPath)
                            if (domainAction === "select") {
                                this.#toggleDomainSelection(domainPath)
                                this.#selected = null
                                this.#semanticLayoutCache = null
                            }
                            this.#pendingFit = true
                            if (domainAction === "select") await this.#refreshWithThrobber()
                            else await this.#interactionComponent.refreshInteractionComponent("graph")
                            return
                        }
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
                        if (node) {
                            const nodeId=node.dataset.explorerNode
                            await this.#interactionComponent.stateChange({action: "selectNode", args: {nodeId}})
                        }
                    }},
                    {event: "keydown", function: async event => {
                        if (!["Enter", " "].includes(event.key) || event.target.closest("[data-domain-action]")) return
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
                    color: "#E7F0F8", minHeight: "0", position: "relative", height: "100%", width: "100%", boxSizing: "border-box", borderRadius: "12px", maxWidth: "100%", overflow: "hidden", cursor: "grab", touchAction: "none"}}]}
        }}),

        actions: {
            Available_applyProjection: async ({snapshot}) => {
                if (!snapshot || !Array.isArray(snapshot.nodes) || !Array.isArray(snapshot.edges)) return
                this.#snapshot = snapshot
                if (this.#selected && !snapshot.nodes.some(node => node.id === this.#selected)) this.#selected = null
                await this.#interactionComponent.refreshInteractionComponent("graph")
            },

            Available_setView: async ({perspective, filter, zoom, fit, mode, allAuthorization, authorizationOperation, semanticDecay, nodeSpacing, focusNodeId}) => {
                if(typeof focusNodeId==="string" && this.#snapshot.nodes.some(n=>n.id===focusNodeId)) {
                    this.#selected=focusNodeId
                    if (this.#perspective === "Semantics") {
                        this.#filter = ""
                        this.#pendingFit = false
                        this.#camera.scale = Math.max(this.#camera.scale, 1.15 / this.#zoom)
                    }
                    await this.#interactionComponent.refreshInteractionComponent("graph")
                    if (this.#perspective === "Semantics") requestAnimationFrame(() => {
                        const surface = document.querySelector("[data-explorer-viewport]")
                        const node = [...(surface?.querySelectorAll("[data-explorer-node]") ?? [])].find(element => element.dataset.explorerNode === focusNodeId)
                        if (node && this.#selected === focusNodeId) this.#centerSemanticNode(surface,node)
                    })
                    return this.#interactionComponent.intent2Owner({type:"selectionChanged",intent:{nodeId:focusNodeId,revision:this.#snapshot.revision??null}})
                }
                const spacingChanged = Number.isFinite(nodeSpacing) && this.#nodeSpacing !== nodeSpacing
                if (spacingChanged) {
                    this.#nodeSpacing = Math.max(.8,Math.min(2,nodeSpacing))
                    this.#semanticLayoutCache = null
                }
                if (Number.isFinite(semanticDecay)) this.#semanticDecay = Math.max(.15, Math.min(2.2, semanticDecay))
                if (typeof allAuthorization === "boolean") this.#allAuthorization = allAuthorization
                if (["receiveIntents","instantiate"].includes(authorizationOperation)) {
                    this.#authorizationOperation = authorizationOperation
                }
                const perspectives = ["Ownership Tree", "Semantics", "Domain Model"]
                if (["Declared", "Live"].includes(mode)) this.#mode = mode
                if (typeof zoom === "number" && zoom !== this.#zoom) {
                    this.#fit = false
                    this.#ownershipFit = false
                }
                if (perspectives.includes(perspective)) {
                    if (this.#perspective !== perspective) {
                        this.#pendingFit = true
                        this.#readableInitialZoom = true
                        this.#camera = {x:0,y:0,scale:1}
                        if (perspective === "Semantics") this.#selected = null
                    }
                    this.#perspective = perspective
                }
                if (typeof filter === "string" && filter.slice(0, 120) !== this.#filter) {
                    this.#filter = filter.slice(0, 120)
                    this.#pendingFit = true
                    this.#readableInitialZoom = false
                    this.#selected = null
                }
                if (typeof zoom === "number" && Number.isFinite(zoom)) this.#zoom = Math.max(.5, Math.min(2, zoom))
                if (fit === true) {
                    this.#readableInitialZoom = false
                    this.#pendingFit = true
                    this.#ownershipFit = ["Ownership Tree", "Domain Model"].includes(this.#perspective)
                    this.#fit = true
                    this.#zoom = 1
                    this.#offsetX = this.#offsetY = 0
                    this.#camera = {x: 0, y: 0, scale: 1}
                }
                if (spacingChanged && this.#perspective === "Semantics") await this.#refreshWithThrobber()
                else await this.#interactionComponent.refreshInteractionComponent("graph")
            },

            Available_toggleBranch: async ({nodeId}) => {
                const domainModel = this.#perspective === "Domain Model" ? this.#snapshot.domainModel : null
                const domainNode = domainModel ? buildDomainTreeLayout(domainModel, {
                    mode: this.#mode, filter: this.#filter, collapsed: this.#collapsed,
                    expandedGroups: this.#expandedDomainGroups
                }).byId.get(nodeId) : null
                if (this.#perspective === "Ownership Tree" && this.#ownershipGroupIds.has(nodeId)) {
                    if (this.#expandedOwnershipGroups.has(nodeId)) this.#expandedOwnershipGroups.delete(nodeId)
                    else this.#expandedOwnershipGroups.add(nodeId)
                } else if (domainNode?.kind === "group") {
                    if (this.#expandedDomainGroups.has(nodeId)) this.#expandedDomainGroups.delete(nodeId)
                    else this.#expandedDomainGroups.add(nodeId)
                } else {
                    if (domainModel ? domainNode?.kind !== "domain" :
                        !this.#snapshot.nodes.some(node => node.id === nodeId)) return
                    if (this.#collapsed.has(nodeId)) this.#collapsed.delete(nodeId)
                    else this.#collapsed.add(nodeId)
                }
                await this.#interactionComponent.refreshInteractionComponent("graph")
            },

            Available_moveCanvas: async ({dx, dy}) => {
                if (!Number.isFinite(dx) || !Number.isFinite(dy)) return
                this.#fit = false
                this.#ownershipFit = false
                this.#offsetX = Math.max(-2000, Math.min(2000, this.#offsetX + dx))
                this.#offsetY = Math.max(-2000, Math.min(2000, this.#offsetY + dy))
                await this.#interactionComponent.refreshInteractionComponent("graph")
            },

            Available_highlightReferences: async ({references}) => {
                const refs = Array.isArray(references) ? references : []
                this.#agentNodes = new Set(refs.filter(ref => typeof ref.nodeId === "string").map(ref => ref.nodeId))
                this.#agentEdges = new Set(refs.filter(ref => typeof ref.edgeId === "string").map(ref => ref.edgeId))
                await this.#interactionComponent.refreshInteractionComponent("graph")
            },

            Available_selectNode: async ({nodeId}) => {
                if (!this.#snapshot.nodes.some(node => node.id === nodeId)) return {outcome: "ignored", context: {reason: "nodeUnavailable"}}
                this.#selected = nodeId
                await this.#interactionComponent.refreshInteractionComponent("graph")
                return this.#interactionComponent.intent2Owner({type: "selectionChanged",
                    intent: {nodeId, revision: this.#snapshot.revision ?? null}})
            }
        }
    })
    async #refreshWithThrobber() {
        const surface = document.querySelector("[data-explorer-viewport]")
        const host = surface?.parentElement
        if (!host) return await this.#interactionComponent.refreshInteractionComponent("graph")
        const overlay = document.createElement("div")
        overlay.setAttribute("role", "status")
        overlay.setAttribute("aria-label", "Updating semantic network")
        overlay.style.cssText = "position:absolute;inset:0;z-index:10;display:grid;place-items:center;background:#15171999;pointer-events:auto"
        const spinner = document.createElement("img")
        spinner.src = new URL("../../../kuinuCore/resources/spinner.gif", import.meta.url).href
        spinner.alt = ""
        spinner.width = spinner.height = 64
        overlay.append(spinner)
        host.append(overlay)
        try {
            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
            await this.#interactionComponent.refreshInteractionComponent("graph")
        } finally {
            overlay.remove()
        }
    }
    #centerSemanticNode(surface,node) {
        if(this.#perspective!=="Semantics") return
        const rect=node.querySelector("circle")?.getBoundingClientRect()
        if(!rect) return
        // Intersect the graph's content viewport with every clipping ancestor.
        const bounds=surface.getBoundingClientRect()
        let left=Math.max(0,bounds.left+surface.clientLeft),top=Math.max(0,bounds.top+surface.clientTop)
        let right=Math.min(window.innerWidth,bounds.left+surface.clientLeft+surface.clientWidth),bottom=Math.min(window.innerHeight,bounds.top+surface.clientTop+surface.clientHeight)
        for(let parent=surface.parentElement;parent;parent=parent.parentElement){
            const style=getComputedStyle(parent),box=parent.getBoundingClientRect()
            if(/auto|scroll|hidden|clip/.test(style.overflowX)){
                left=Math.max(left,box.left+parent.clientLeft)
                right=Math.min(right,box.left+parent.clientLeft+parent.clientWidth)
            }
            if(/auto|scroll|hidden|clip/.test(style.overflowY)){
                top=Math.max(top,box.top+parent.clientTop)
                bottom=Math.min(bottom,box.top+parent.clientTop+parent.clientHeight)
            }
        }
        if(right<=left||bottom<=top)return
        this.#camera.x+=(left+right)/2-(rect.left+rect.width/2)
        this.#camera.y+=(top+bottom)/2-(rect.top+rect.height/2)
        this.#updateCamera(surface)
    }
    #cameraTransform() {
        const {x, y, scale} = this.#camera
        return "translate(" + x + "px," + y + "px) scale(" + scale + ")"
    }
    #isDomainSelected(path) {
        if (typeof path !== "string") return false
        let current = path
        while (current) {
            if (this.#domainSelectionOverrides.has(current)) return this.#domainSelectionOverrides.get(current)
            const separator = current.lastIndexOf(".")
            if (separator < 0) break
            current = current.slice(0, separator)
        }
        return false
    }
    #domainSelectionState(path) {
        const paths = [path, ...(this.#snapshot.domainModel?.nodes ?? [])
            .filter(node => node.kind === "domain" && node.domain.startsWith(path + "."))
            .map(node => node.domain)]
        const selected = paths.filter(candidate => this.#isDomainSelected(candidate)).length
        return selected === paths.length ? "true" : selected === 0 ? "false" : "mixed"
    }
    #toggleDomainSelection(path) {
        const selected = this.#domainSelectionState(path) !== "true"
        for (const candidate of this.#domainSelectionOverrides.keys()) {
            if (candidate.startsWith(path + ".")) this.#domainSelectionOverrides.delete(candidate)
        }
        this.#domainSelectionOverrides.set(path, selected)
        // When every child subtree agrees, reconcile the parent as well.
        const domains = (this.#snapshot.domainModel?.nodes ?? []).filter(node => node.kind === "domain")
        let parent = domains.find(node => node.domain === path)
        while (parent?.parentId) {
            parent = domains.find(node => node.id === parent.parentId)
            if (!parent) break
            const states = domains.filter(node => node.parentId === parent.id).map(node => this.#domainSelectionState(node.domain))
            if (states.length && states.every(state => state === "true" || state === "false") && states.every(state => state === states[0])) {
                for (const candidate of this.#domainSelectionOverrides.keys()) {
                    if (candidate.startsWith(parent.domain + ".")) this.#domainSelectionOverrides.delete(candidate)
                }
                this.#domainSelectionOverrides.set(parent.domain, states[0] === "true")
            }
        }
    }
    #domainSelectorMarkup() {
        if (this.#perspective !== "Semantics") return ""
        const nodes = (this.#snapshot.domainModel?.nodes ?? []).filter(node => node.kind === "domain")
        const ids = new Set(nodes.map(node => node.id))
        const children = new Map()
        for (const node of nodes) {
            const parent = ids.has(node.parentId) ? node.parentId : null
            if (!children.has(parent)) children.set(parent, [])
            children.get(parent).push(node)
        }
        const button = (action, path, label, style, extra = "") => '<button type="button" data-domain-action="' + action + '" data-domain-path="' + this.#escape(path) + '" style="border:0;cursor:pointer;font-size:13px;' + style + '" ' + extra + '>' + this.#escape(label) + '</button>'
        const render = (parent, depth) => (children.get(parent) ?? []).sort((a,b)=>a.domain.localeCompare(b.domain)).map(node => {
            const path = node.domain, branch = children.has(node.id), expanded = this.#expandedDomains.has(path), selected = this.#domainSelectionState(path)
            return '<div style="display:flex;gap:3px;align-items:center;margin:2px 0;padding-left:' + Math.min(depth*16,80) + 'px">' +
                (branch ? button("expand",path,expanded?"⌄":"›","width:20px;flex:none;background:transparent;color:#D6DFE1;font-size:24px;font-weight:700;line-height:20px;padding:0", 'aria-label="Toggle subdomains" aria-expanded="'+expanded+'"') : '<span style="width:20px;flex:none"></span>') +
                button("select",path,path.split(".").at(-1),"flex:1;min-width:0;overflow-wrap:anywhere;text-align:left;padding:3px 6px;line-height:16px;border-radius:4px;background:"+(selected === "true"?"#CBD2D3;color:#252923":selected === "mixed"?"#778184;color:#FFFFFF":"#30383B;color:#D6DFE1"),'aria-pressed="'+selected+'" title="'+this.#escape(path)+'"') +
                '</div>' + (branch && expanded ? render(node.id,depth+1) : "")
        }).join("")
        return '<aside data-domain-selector style="position:absolute;left:8px;top:8px;bottom:8px;width:'+(this.#domainPanelCollapsed?"32px":"210px")+';z-index:3;background:#242A2C;border-radius:7px;padding:8px 14px 8px 8px;box-sizing:border-box;overflow:auto;touch-action:pan-y;cursor:default"><div style="display:flex;align-items:center;justify-content:space-between;color:#D6DFE1;font-size:13px;font-weight:600">'+(this.#domainPanelCollapsed?"":"Domains")+button("collapse","",this.#domainPanelCollapsed?"›":"‹","background:transparent;color:#D6DFE1;padding:0;font-size:24px;font-weight:700;line-height:24px",'aria-label="Toggle domain panel"')+'</div>'+(this.#domainPanelCollapsed?"":render(null,0)||'<p>Domain discovery unavailable.</p>')+'</aside>'
    }
    #cameraMarkup() {
        const markup=this.#markup().replace(/(<svg viewBox=[\s\S]*?<\/svg>)/, svg =>
            '<div data-explorer-viewport style="position:absolute;inset:0;left:' + (this.#perspective === "Semantics" ? (this.#domainPanelCollapsed ? "48px" : "226px") : "0") + ';overflow:hidden"><div data-explorer-camera style="position:absolute;left:0;top:0;width:max-content;transform-origin:0 0;transform:' +
            this.#cameraTransform() + '">' + svg + '</div></div>')
        if(this.#pendingFit) requestAnimationFrame(()=>this.#fitVisibleGraph())
        return '<style>[data-explorer-overlay]>[role=status]{position:absolute;bottom:8px;right:10px;margin:0!important;color:#A9B6BA!important;font-size:11px!important;max-width:95%;text-align:right}</style><div data-explorer-overlay style="position:absolute;inset:0;z-index:1;pointer-events:none">'+markup.replace(/(<div data-explorer-viewport[\s\S]*?<\/svg><\/div><\/div>)/,'</div>$1<div>')+'</div>'+this.#domainSelectorMarkup();
    }
    #fitVisibleGraph() {
        if(!this.#pendingFit)return
        const surface=document.querySelector('[data-explorer-viewport]')
        const layer=surface?.querySelector('[data-explorer-camera]')
        const svg=layer?.querySelector('svg')
        if(!svg||!surface.clientWidth||!surface.clientHeight)return
        const w=svg.width.baseVal.value,h=svg.height.baseVal.value
        if(!w||!h)return
        const scale=this.#perspective === "Semantics" && this.#readableInitialZoom ? Math.max(.02, Math.min((surface.clientWidth-24)/w,(surface.clientHeight-24)/h))*.5 + Math.max(Math.max(.02, Math.min((surface.clientWidth-24)/w,(surface.clientHeight-24)/h)), 1.2*svg.viewBox.baseVal.width/w)*.5 : Math.min(1,Math.max(.02,Math.min((surface.clientWidth-24)/w,(surface.clientHeight-24)/h)))
        this.#camera={scale,x:(surface.clientWidth-w*scale)/2,y:(surface.clientHeight-h*scale)/2}
        this.#pendingFit=false
        this.#updateCamera(surface)
    }
    #updateCamera(surface) {
        const layer = surface.querySelector("[data-explorer-camera]")
        if (layer) layer.style.transform = this.#cameraTransform()
    }
    #wheel(event) {
        if (event.target.closest("[data-domain-selector]")) return
        const surface = event.currentTarget
        const layer = surface.querySelector("[data-explorer-camera]")
        if (!layer) return
        event.preventDefault()
        const rect = layer.getBoundingClientRect()
        const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? surface.clientHeight : 1)
        const old = this.#camera.scale
        const scale = Math.max(.08, Math.min(8, old * Math.exp(-delta * .0015)))
        const ratio = scale / old
        this.#camera.x += (event.clientX - rect.left) * (1 - ratio)
        this.#camera.y += (event.clientY - rect.top) * (1 - ratio)
        this.#camera.scale = scale
        this.#updateCamera(surface)
    }
    #startPan(event) {
        if (event.button !== 0 || this.#drag || event.target.closest("[data-explorer-node],button,[data-explorer-expand],[data-domain-selector]")) return
        const surface = event.currentTarget
        if (!surface.querySelector("[data-explorer-camera]")) return
        event.preventDefault()
        this.#drag = {id: event.pointerId, x: event.clientX, y: event.clientY}
        surface.setPointerCapture(event.pointerId)
        surface.style.cursor = "grabbing"
    }
    #pan(event) {
        if (this.#drag?.id !== event.pointerId) return
        this.#camera.x += event.clientX - this.#drag.x
        this.#camera.y += event.clientY - this.#drag.y
        this.#drag.x = event.clientX
        this.#drag.y = event.clientY
        this.#updateCamera(event.currentTarget)
    }
    #endPan(event) {
        if (this.#drag?.id !== event.pointerId) return
        this.#drag = null
        const surface = event.currentTarget
        surface.style.cursor = "grab"
        if (surface.hasPointerCapture(event.pointerId)) surface.releasePointerCapture(event.pointerId)
    }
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
                if (parts[0] === "instance") return raw.split(/[/:]/).at(-1);
                return raw.split(".").at(-1)
            }
        } catch {}
        return node.id.split(/[.:/]/).at(-1);
    }

    #markup() {
        if (this.#perspective === "Ownership Tree") return this.#ownershipMarkup()
        if (this.#perspective === "Domain Model") return this.#domainModelMarkup()
        if (this.#perspective === "Semantics") return this.#semanticMarkup()
        const search = this.#filter.trim().toLocaleLowerCase()
        const sourceNodes = Array.isArray(this.#snapshot.semanticNodeIds) ?
            this.#snapshot.nodes.filter(node => this.#snapshot.semanticNodeIds.includes(node.id)) :
            this.#snapshot.nodes
        const sourceEdges = Array.isArray(this.#snapshot.semanticEdgeIds) ?
            this.#snapshot.edges.filter(edge => this.#snapshot.semanticEdgeIds.includes(edge.id)) :
            this.#snapshot.edges
        const allNodes = [...sourceNodes].sort((a, b) => a.id.localeCompare(b.id))
        const matching = allNodes.filter(node => (this.#mode === "Declared" ? node.kind !== "instance" : ["domain", "instance", "class"].includes(node.kind)) && (!search ||
            (node.id + " " + this.#nodeLabel(node)).toLocaleLowerCase().includes(search)))
        const fullStructure = sourceEdges.filter(edge =>
            edge.kind === "contains" || edge.kind === "owns")
        const descendants = new Map(sourceNodes.map(node => [node.id, []]))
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
        const relationshipKinds = this.#perspective === "Ownership Tree" || this.#perspective === "Domain Model" ?
            structural : this.#perspective === "Communication" ? new Set(["subscribes", "authorizes"]) :
            this.#perspective === "Semantics" ? new Set(["represents", "importsKnowledge",
                "exposesCapability", "providesCapability", "delegatesCapability"]) :
            new Set(["observed", "transition"])
        const allEdges = sourceEdges.filter(edge => visibleIds.has(edge.from) &&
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
            this.#perspective === "Ownership Tree" || this.#perspective === "Domain Model" ||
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
                    '<circle cx="164" cy="44" r="9" fill="#454545"/><text x="164" y="48" text-anchor="middle" fill="#FFFFFF" font-weight="700" font-size="12">' +
                    (this.#collapsed.has(node.id) ? "+" : "−") + '</text></g>' : "") + '</g>'
        }).join("")
        const limited = matching.length > 100 || (this.#snapshot.semanticTruncated ?? this.#snapshot.truncated)
        const note = limited ? " · bounded discovery" : ""
        const help = this.#perspective === "Ownership Tree" || this.#perspective === "Domain Model" ?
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
    #semanticMarkup() {
        const source = this.#snapshot.nodes.filter(node => !this.#snapshot.semanticNodeIds || this.#snapshot.semanticNodeIds.includes(node.id))
        const edges = this.#snapshot.edges.filter(edge => !this.#snapshot.semanticEdgeIds || this.#snapshot.semanticEdgeIds.includes(edge.id))
        const byId = new Map(source.map(node => [node.id, node]))
        const kinds = new Set(["contains", "owns", "represents", "importsKnowledge", "exposesCapability", "providesCapability", "delegatesCapability"])
        const instanceClasses = new Map(edges.filter(edge => edge.kind === "instanceOf").map(edge => [edge.from, edge.to]))
        const liveClasses = new Set(instanceClasses.values())
        const identity = node => {try {return JSON.parse(node.id)} catch {return []}}
        const classKey = node => JSON.stringify(["class", identity(node)[1]])
        const className = node => {
            const key = node.kind === "instance" ? instanceClasses.get(node.id) : classKey(node)
            return key ? String(identity({id:key})[1] ?? "").split(".").at(-1) : ""
        }
        const semanticLabel = node => {
            if (node.kind === "instance") {
                const name = node.name
                return typeof name === "string" && name && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(name)
                    ? name : className(node) || "Unnamed instance";
            }
            if (node.kind === "entity" && node.name) return node.name
            const parts = identity(node)
            return String(parts.at(-1) ?? this.#nodeLabel(node)).split(".").at(-1)
        }
        const domain = node => {
            const parts = identity(node)
            if (["domain", "concept", "domainCapability"].includes(node.kind)) return parts[1] || "Unresolved domain"
            const qualified = node.kind === "instance" ? identity(byId.get(instanceClasses.get(node.id)) ?? {id:""})[1] : parts[1]
            return typeof qualified === "string" && qualified.includes(".") ? qualified.slice(0, qualified.lastIndexOf(".")) : "Unresolved domain"
        }
        // Live adds runtime instances to the declared knowledge landscape; inactive
        // classes remain valid knowledge and must not disappear on navigation.
        const eligible = source.filter(node => (this.#mode !== "Declared" || node.kind !== "instance") && (this.#perspective !== "Semantics" || this.#isDomainSelected(node.domain || domain(node)) || (domain(node) === "Unresolved domain" && this.#domainSelectionState("kuinu") === "true")))
        const search = this.#filter.trim().toLocaleLowerCase()
        const matches = new Set(eligible.filter(node => !search || (node.id + " " + node.label + " " + semanticLabel(node)).toLocaleLowerCase().includes(search)).map(node => node.id))
        const relations = edges.filter(edge => edge.kind !== "relationType" && (kinds.has(edge.kind) || edge.kind === "instanceOf" ||
            (["concept","entity"].includes(byId.get(edge.from)?.kind) && ["concept","entity"].includes(byId.get(edge.to)?.kind)) || edge.kind === "registeredAs"))
        const vocabularyEdges = edges.filter(edge => edge.kind === "relationType")
        const eligibleIds = new Set(eligible.map(node => node.id))
        if (search) for (const edge of relations) {
            if (matches.has(edge.from) || matches.has(edge.to)) {
                // Only direct neighbors of original search matches.
                if (eligibleIds.has(edge.from) && eligibleIds.has(edge.to)) {
                    const a = byId.get(edge.from), b = byId.get(edge.to)
                    if ([a,b].some(node => (node.id + " " + node.label + " " + semanticLabel(node)).toLocaleLowerCase().includes(search))) {
                        matches.add(edge.from); matches.add(edge.to)
                    }
                }
            }
        }
        const members=eligible.filter(node=>matches.has(node.id))
        const key=JSON.stringify([members.map(n=>n.id).sort(),relations.map(e=>[e.from,e.to,e.kind]).sort()])
        if(this.#semanticLayoutCache?.key!==key) this.#semanticLayoutCache={key,...buildSemanticConstellation(members,relations,domain,this.#nodeSpacing)}
        const {positions,size}=this.#semanticLayoutCache
        const width=0,height=0,y=size
        const backgrounds=[]
        const visibleEdges = [...relations, ...vocabularyEdges.filter(edge => edge.from === this.#selected || edge.to === this.#selected || this.#agentEdges.has(edge.id))].filter(edge => positions.has(edge.from) && positions.has(edge.to))
        const focused = positions.has(this.#selected)
        // Traverse only the authorized, mode-eligible graph; direction is retained in rendering.
        const adjacency = new Map(eligible.map(node => [node.id, new Set()]))
        for (const edge of relations) {
            if (!adjacency.has(edge.from) || !adjacency.has(edge.to)) continue
            adjacency.get(edge.from).add(edge.to)
            adjacency.get(edge.to).add(edge.from)
        }
        const distances = new Map()
        if (focused) {
            const queue = [this.#selected]
            distances.set(this.#selected, 0)
            for (let i = 0; i < queue.length; i++) {
                for (const neighbor of adjacency.get(queue[i]) ?? []) {
                    if (distances.has(neighbor)) continue
                    distances.set(neighbor, distances.get(queue[i]) + 1)
                    queue.push(neighbor)
                }
            }
        }
        const opacity = (distance, baseline) => baseline + (1-baseline)*Math.exp(-this.#semanticDecay*Math.max(0,distance-1))
        const distance = id => distances.get(id) ?? Infinity
        const lines = visibleEdges.map(edge => {
            const a=positions.get(edge.from), b=positions.get(edge.to)
            const agent = this.#agentEdges.has(edge.id)
            const active=agent || edge.from===this.#selected || edge.to===this.#selected
            const hops = Math.min(distance(edge.from),distance(edge.to))+1
            const reachable = Number.isFinite(hops) || (edge.kind === "relationType" && active)
            const dx=b.x-a.x,dy=b.y-a.y,d=Math.max(1,Math.hypot(dx,dy))
            const ax=a.x+dx/d*8,ay=a.y+dy/d*8,bx=b.x-dx/d*10,by=b.y-dy/d*10
            return '<g class="'+(agent?"agent-evidence":"")+'" opacity="'+(agent||edge.kind==="relationType"&&active?1:focused?opacity(hops,.035):edge.kind==="contains"?.035:.28)+'"><path d="M'+ax+' '+ay+' L'+bx+' '+by+'" fill="none" stroke="'+(agent||focused&&reachable?"#C7F000":"#81949D")+'" stroke-width="'+(agent?3:1.5)+'" marker-end="url(#semantic-arrow)"/>'+(active?'<text x="'+((ax+bx)/2)+'" y="'+((ay+by)/2)+'" fill="#C7F000" font-size="10" stroke="#151719" stroke-width="3" paint-order="stroke">'+this.#escape(edge.kind)+'</text>':"")+'</g>'
        }).join("")
        const cards = [...positions].map(([id,p]) => {
            const node=byId.get(id), selected=id===this.#selected, agent=this.#agentNodes.has(id)
            const color=selected?"#C7F000":node.kind==="domain"?"#B9DDBB":node.kind==="concept"?"#D9C9ED":node.kind.endsWith("Capability")?"#F2D5A0":componentAppearance[node.componentType]?.color??"#BBDDF5"
            const label=semanticLabel(node)
            const subtitle=node.kind==="instance" ? "Instance · "+(className(node)||"Unknown class") : node.kind
            const shortSubtitle=subtitle.length>30?subtitle.slice(0,29)+"…":subtitle
            const showLabel=agent || selected || Boolean(search) || this.#zoom>=1.5 || node.kind==="domain"
            const radius=agent||selected?16:node.kind==="domain"?15:9
            return '<g data-explorer-node="'+this.#escape(id)+'" role="button" tabindex="0" aria-label="'+this.#escape(label)+'" opacity="'+(agent||search?1:selected?1:focused?opacity(distance(id),.06):.55)+'" class="semantic-neuron '+(agent?"agent-evidence":"")+'" style="cursor:pointer" transform="translate('+p.x+','+p.y+')"><circle r="'+(radius+6)+'" fill="'+(agent?"#C7F000":color)+'" opacity="'+(agent?".38":".12")+'"/><circle r="'+radius+'" fill="'+color+'"/>'+(showLabel?'<text x="20" y="4" font-size="12" font-weight="600" fill="'+color+'" stroke="#151719" stroke-width="3" paint-order="stroke">'+this.#escape(label)+'</text>':"")+'<title>'+this.#escape(label+' · '+subtitle+' · '+id)+'</title></g>'

        }).join("")
        return '<div role="status" style="font-size:12px;color:#E7F0F8;margin-bottom:10px">'+this.#escape(this.#mode)+' · Semantics · '+positions.size+' of '+source.length+' authorized semantic nodes · '+visibleEdges.length+' relationships'+(this.#snapshot.semanticTruncated?" · bounded discovery":"")+' · Select a node to explore semantic reach</div>'+this.#treeLegend([["Domain","#B9DDBB"],["Concept","#D9C9ED"],["Capability","#F2D5A0"],["Component / layer","#BBDDF5"],... [["Orchestrator","orchestrator"],["IC","interactionComponent"],["Workspace","workspace"],["API","api"],["AI agent","aiAgent"],["Collection","collection"],["FabElement","fabElement"]].map(([label,type])=>[label,componentAppearance[type]?.color ?? "#BBDDF5"])],[["Semantic relationship (source → target)","#81949D",true],["Reachable relationship (fades with distance)","#C7F000",true]])+'<svg viewBox="0 0 '+size+' '+size+'" width="'+Math.round(size*this.#zoom)+'" height="'+Math.round(size*this.#zoom)+'" role="group" aria-label="Authorized semantic landscape"><style>@keyframes kuinuEvidenceBreath{0%,100%{opacity:1}50%{opacity:.55}}.agent-evidence{animation:kuinuEvidenceBreath 3.6s ease-in-out infinite}@media(prefers-reduced-motion:reduce){.agent-evidence{animation:none}}.semantic-neuron:hover,.semantic-neuron:focus{opacity:1!important;filter:brightness(1.35)}.semantic-neuron:hover circle,.semantic-neuron:focus circle{stroke:#fff;stroke-width:1.5}</style><defs><marker id="semantic-arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 Z" fill="#81949D"/></marker></defs><g transform="translate('+this.#offsetX+','+this.#offsetY+')">'+backgrounds.join("")+lines+cards+'</g></svg>'
    }

    // Shared presentation-only key: square swatches identify node types; lines encode actual edge styles.
    // Relationship labels describe evidence, never imply additional authorization or communication.
    #treeLegend() { return "" }

    #connectorLabel(x, y, label, color = "#B1BCC0", opacity = 1) {
        return '<text x="'+x+'" y="'+(y-5)+'" text-anchor="middle" font-size="10" fill="'+color+
            '" opacity="'+opacity+'" pointer-events="none" stroke="#202629" stroke-width="3" paint-order="stroke">'+
            this.#escape(label)+'</text>'
    }

    #domainModelMarkup() {
        const projection = this.#snapshot.domainModel
        if (!projection) return '<p role="status">Caller-authorized Domain Model discovery is unavailable.</p>'
        const layout = buildDomainTreeLayout(projection, {
            mode: this.#mode, filter: this.#filter, collapsed: this.#collapsed, expandedGroups: this.#expandedDomainGroups
        })
        const {nodes,byId,positions,children,width,height,gapX,canvasWidth,canvasHeight} = layout
        const visible = new Set(nodes.map(node => node.id))
        const selected = visible.has(this.#selected) ? byId.get(this.#selected) : null
        const domainOf = node => node.domain
        const domainId = domain => JSON.stringify(["domain",domain])
        const operation = this.#authorizationOperation
        const authorized = projection.authorization.filter(edge =>
            edge.operation === operation && byId.has(edge.from) && byId.has(edge.to))
        const pairs = new Set(authorized.map(edge => edge.from + "|" + edge.to))
        const connected = new Set()
        if (selected) connected.add(selected.id)
        const paths = []
        const arrow = (from,to,color,opacity,title,curvature=0,self=false) => {
            const a=positions.get(from),b=positions.get(to)
            if (!a || !b) return ""
            const ax=a.x+width, ay=a.y+height/2, bx=b.x, by=b.y+height/2
            let d, labelX=(ax+bx)/2, labelY=(ay+by)/2+curvature*.75
            if (self || from === to) {
                const x=a.x+width/2, y=a.y
                labelX=x
                labelY=y-37.5
                d="M"+(x+20)+" "+y+" C"+(x+68)+" "+(y-50)+" "+(x-68)+" "+(y-50)+" "+(x-20)+" "+y
            } else {
                const dx=Math.max(35,Math.abs(bx-ax)*.4)
                d="M"+ax+" "+ay+" C"+(ax+dx)+" "+(ay+curvature)+
                    " "+(bx-dx)+" "+(by+curvature)+" "+bx+" "+by
            }
            const marker=color==="#31C979"?"domain-outgoing":color==="#67B6FF"?"domain-incoming":"domain-neutral"
            return '<path d="'+d+'" fill="none" stroke="'+color+'" stroke-opacity="'+opacity+
                '" stroke-width="'+(opacity===1?"2.4":"1.4")+'" marker-end="url(#'+marker+
                ')" aria-label="'+this.#escape(title)+'"><title>'+this.#escape(title)+'</title></path>'+
                this.#connectorLabel(labelX,labelY,({instantiate:"may instantiate",receiveIntents:"may send intents to",read:"may read",structure:"may inspect structure"})[operation] ?? operation,color,opacity)
        }
        // For all-authorizations, collapse equivalent class/instance permissions to
        // domain-pair summaries. Every count derives from actual projected edges.
        const aggregates=new Map()
        const addAggregate=(from,to,edge)=>{
            if (!visible.has(from) || !visible.has(to)) return
            const key=from+"|"+to
            const previous=aggregates.get(key)
            if (previous) previous.count++
            else aggregates.set(key,{from,to,count:1})
        }
        if (this.#allAuthorization || selected?.kind==="domain") {
            const domainSelected=selected?.kind==="domain" ? selected.domain : null
            const inside = domain => domainSelected &&
                (domain === domainSelected || domain.startsWith(domainSelected+"."))
            for (const edge of authorized) {
                const source=byId.get(edge.from),target=byId.get(edge.to)
                if (!source || !target) continue
                if (domainSelected && !inside(source.domain) && !inside(target.domain) && !this.#allAuthorization) continue
                const from=domainId(domainSelected && inside(source.domain) ? domainSelected : source.domain)
                const to=domainId(domainSelected && inside(target.domain) ? domainSelected : target.domain)
                addAggregate(from,to,edge)
            }
            const aggregatePairs=new Set(aggregates.keys())
            for (const {from,to,count} of [...aggregates.values()].sort((a,b)=>
                a.from.localeCompare(b.from)||a.to.localeCompare(b.to))) {
                const outgoing=selected?.kind==="domain" && from===selected.id
                const incoming=selected?.kind==="domain" && to===selected.id
                const relevant=!selected || outgoing || incoming
                const color=outgoing?"#31C979":incoming?"#67B6FF":"#9AAAB3"
                const opacity=relevant?1:.17
                const reverse=aggregatePairs.has(to+"|"+from)
                const curvature=reverse?(from<to?-22:22):0
                paths.push(arrow(from,to,color,opacity,
                    count+" "+operation+" permissions across authorized endpoints",curvature))
                if (relevant && selected) {connected.add(from);connected.add(to)}
            }
        }
        // A component focus uses the exact authorized component endpoints, not
        // coarse domain authorization or inferred subscription connections.
        if (selected && selected.kind!=="domain") {
            for (const edge of authorized) {
                if (edge.from!==selected.id && edge.to!==selected.id) continue
                const outgoing=edge.from===selected.id
                const color=outgoing?"#31C979":"#67B6FF"
                const reverse=pairs.has(edge.to+"|"+edge.from)
                const curvature=reverse?(edge.from<edge.to?-20:20):0
                paths.push(arrow(edge.from,edge.to,color,1,
                    (outgoing?"Outgoing ":"Incoming ")+operation+" permission",
                    curvature,edge.from===edge.to))
                connected.add(edge.from);connected.add(edge.to)
            }
        }
        const hierarchy=[...children].map(([id,descendants])=>{
            if (!descendants.length) return ""
            const p=positions.get(id),center=p.y+p.height/2
            const branchX=p.x+width+gapX/2
            const ys=descendants.map(child=>positions.get(child).y+positions.get(child).height/2)
            const label=byId.get(id)?.kind==="domain" && descendants.every(child=>byId.get(child)?.kind==="domain") ?
                this.#connectorLabel((p.x+width+branchX)/2,center,"contains") : ""
            return '<path d="M'+(p.x+width)+' '+center+' H'+branchX+
                ' M'+branchX+' '+Math.min(center,...ys)+' V'+Math.max(center,...ys)+
                '" fill="none" stroke="#81949D" stroke-width="1.6"/>'+label+
                descendants.map(child=>{
                    const point=positions.get(child)
                    return '<path d="M'+branchX+' '+(point.y+point.height/2)+' H'+point.x+
                        '" fill="none" stroke="#81949D" stroke-width="1.6"/>'
                }).join("")
        }).join("")
        const clip=(value,limit=25)=>{
            const s=String(value??"")
            return s.length>limit?s.slice(0,limit-1)+"…":s
        }
        const cards=nodes.map(node=>{
            const p=positions.get(node.id)
            if (node.kind === "group") {
                const appearance=componentAppearance[node.componentType]
                const expanded=Boolean(children.get(node.id)?.length)
                return '<g data-explorer-expand="'+this.#escape(node.id)+'" role="button" tabindex="0" aria-label="'+this.#escape(node.name)+'" aria-expanded="'+expanded+'" style="cursor:pointer" transform="translate('+p.x+','+p.y+')"><rect width="'+width+'" height="24" rx="5" fill="'+appearance.color+'"/><text x="9" y="16" font-size="12" fill="#172020">'+this.#escape(node.name+" ("+node.count+")")+'</text><circle cx="179" cy="12" r="9" fill="#454545"/><text x="179" y="16" text-anchor="middle" font-size="14" font-weight="700" fill="#FFFFFF">'+(expanded?"−":"+")+'</text></g>'
            }
            const active=selected?.id===node.id
            const isDomain=node.kind==="domain"
            const appearance=isDomain?{color:"#D6C9EC",
                icon:componentAppearance.domainModel.icon}:componentAppearance[node.componentType]
            const label=isDomain?node.domain.split(".").at(-1):
                node.kind==="class"?node.classId.split(".").at(-1):node.name
            const detail=isDomain?
                (this.#mode==="Declared"?node.counts.classes+" classes":node.counts.instances+" instances")+" (direct)" :
                node.classId.split(".").at(-1)
            const subtitle=isDomain?clip(node.domain,29):clip(node.domain,29)
            const focused=Boolean(selected)
            const related=!focused || connected.has(node.id) ||
                (selected?.kind==="domain" &&
                    (node.domain===selected.domain || node.domain.startsWith(selected.domain+".")))
            const fill=active?"#C7F000":appearance?.color??"#E7F0F8"
            const expandable=isDomain && (children.get(node.id)?.length || this.#collapsed.has(node.id))
            return '<g data-explorer-node="'+this.#escape(node.id)+'" role="button" tabindex="0" aria-label="'+
                this.#escape(label+", "+(isDomain?"domain":node.componentType))+
                '" opacity="'+(related?1:.2)+'" style="cursor:pointer" transform="translate('+p.x+','+p.y+')">'+
                '<rect width="'+width+'" height="'+height+'" rx="7" fill="'+fill+
                '" stroke="'+(active?"#C7F000":"#72828A")+
                '" stroke-width="'+(active?"2.5":".8")+'"/>'+
                '<g transform="translate(7,3) scale(.62)" fill="none" stroke="#172020" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+
                appearance.icon+'</g>'+
                '<text x="28" y="15" font-size="12" font-weight="700" fill="#172020">'+this.#escape(clip(label,20))+'</text>'+
                '<text x="9" y="29" font-size="10" fill="#27343B">'+this.#escape(clip(detail,29))+'</text>'+
                '<text x="9" y="41" font-size="9" fill="#5A666B">'+this.#escape(subtitle)+'</text>'+
                (expandable?'<g data-explorer-expand="'+this.#escape(node.id)+
                    '" role="button" tabindex="0" aria-label="Toggle subdomains and members">'+
                    '<circle cx="179" cy="36" r="9" fill="#454545"/>'+
                    '<text x="179" y="40" text-anchor="middle" font-size="13" font-weight="700" fill="#FFFFFF">'+
                    (this.#collapsed.has(node.id)?"+":"−")+'</text></g>':"")+
                '<title>'+this.#escape(label+" — "+detail+" — "+node.domain)+'</title></g>'
        }).join("")
        const authored=this.#mode==="Declared"?"classes":"live instances"
        const show=paths.length
        const empty=nodes.length?"":'<p>No authorized domain or '+authored+' records match this view.</p>'
        const size=this.#ownershipFit?'width="100%" style="height:auto;max-width:100%"':
            'width="'+Math.round(canvasWidth*this.#zoom)+'" height="'+Math.round(canvasHeight*this.#zoom)+'"'
        const legend=this.#treeLegend([
            ["Domain","#D6C9EC"], ...[["Orchestrator","orchestrator"],["IC","interactionComponent"],["Workspace","workspace"],["API","api"],["AI agent","aiAgent"],["Collection","collection"],["FabElement","fabElement"]].map(([label,type])=>[label,componentAppearance[type].color]),
        ], [["Domain hierarchy","#81949D",false],["Outgoing permission","#31C979",true],["Incoming permission","#67B6FF",true],["All permission pairs","#9AAAB3",true]])
        const note=this.#allAuthorization?"All permission pairs grouped by domains.":
            selected?"Selected authorization only.":"Hierarchy only; select a domain or component to inspect authorization."
        return '<div role="status" style="font-size:12px;color:#E7F0F8;margin-bottom:8px">'+
            this.#escape(this.#mode+" · Domain Model · "+nodes.filter(n=>n.kind==="domain").length+
                " domains · "+projection.nodes.filter(n=>n.kind===(this.#mode==="Declared"?"class":"instance")).length+" "+authored)+
            " · "+show+" permission links</div>"+
            '<div style="font-size:11px;color:#B1BCC0;margin-bottom:10px">'+
            this.#escape(note)+
            (projection.truncated?" · bounded domain discovery":"")+
            (projection.authorizationTruncated?" · bounded authorization":"")+"</div>"+legend+
            (nodes.length?'<svg viewBox="0 0 '+canvasWidth+" "+canvasHeight+
                '" '+size+' role="group" aria-label="Caller-authorized Domain Model tree">'+
                '<defs><marker id="domain-outgoing" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 Z" fill="#31C979"/></marker>'+
                '<marker id="domain-incoming" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 Z" fill="#67B6FF"/></marker>'+
                '<marker id="domain-neutral" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 Z" fill="#9AAAB3"/></marker></defs>'+
                '<g transform="translate('+this.#offsetX+','+this.#offsetY+')">'+hierarchy+paths.join("")+cards+'</g></svg>':empty)
    }

    #ownershipMarkup() {
        // Both observation modes share one authorized, normalized ownership projection.
        const components = new Map()
        const sourceNodes = Array.isArray(this.#snapshot.structuralNodeIds) ?
            this.#snapshot.nodes.filter(node => this.#snapshot.structuralNodeIds.includes(node.id)) : this.#snapshot.nodes
        const sourceIds = new Set(sourceNodes.map(node => node.id))
        const sourceEdges = this.#snapshot.edges.filter(edge =>
            sourceIds.has(edge.from) && sourceIds.has(edge.to) &&
            (!Array.isArray(this.#snapshot.structuralEdgeIds) ||
                this.#snapshot.structuralEdgeIds.includes(edge.id)))
        const classById = new Map()
        for (const node of sourceNodes) {
            if (node.kind === "class" && node.classId) classById.set(node.id, node)
        }
        const instanceClasses = new Map()
        for (const edge of sourceEdges) {
            if (edge.kind === "instanceOf" && classById.has(edge.to)) instanceClasses.set(edge.from, classById.get(edge.to))
        }
        const eligible = [...sourceNodes].filter(node => {
            if (this.#mode === "Declared") {
                return node.kind === "class" && ["orchestrator", "interactionComponent", "workspace", "api"].includes(node.componentType)
            }
            const component = instanceClasses.get(node.id)
            return node.kind === "instance" && (component ||
                (node.classId && ["orchestrator", "interactionComponent", "workspace", "api"].includes(node.componentType)))
        })
        for (const node of eligible) {
            const component = node.kind === "class" ? node : (instanceClasses.get(node.id) ?? node)
            const qualified = component?.classId ?? ""
            const dot = qualified.lastIndexOf(".")
            components.set(node.id, Object.freeze({
                id: node.id,
                name: node.kind === "class" ? qualified.slice(dot + 1) : (node.name ?? this.#nodeLabel(node)),
                className: qualified.slice(dot + 1),
                domain: dot > 0 ? qualified.slice(0, dot) : "",
                type: component.componentType,
                ...(node.structuralRole ? {structuralRole: node.structuralRole} : {})
            }))
        }
        // Both modes share one compact-card renderer, but retain independent
        // ownership kinds: class declarations versus actual live instances.
        let ownershipEdges = sourceEdges.filter(edge =>
            edge.kind === (this.#mode === "Declared" ? "declaredOwns" : "owns"))
        const workspaceSlotParents = this.#mode === "Live" ?
            buildWorkspaceSlotRelations(components, sourceEdges) : new Map()
        let declaredLimited = false, recursivePaths = 0
        if (this.#mode === "Declared") {
            const expanded = expandDeclaredOwnership(components, ownershipEdges)
            components.clear()
            for (const [key, item] of expanded.components) components.set(key, item)
            ownershipEdges = expanded.edges
            declaredLimited = expanded.truncated
            recursivePaths = expanded.recursivePaths
        }
        const search = this.#filter.trim().toLocaleLowerCase()
        // Search preserves authorized ancestors, so matching descendants are not shown as fabricated roots.
        const parent = new Map()
        for (const edge of [...ownershipEdges].sort((a, b) => a.from.localeCompare(b.from) || a.to.localeCompare(b.to))) {
            if (!components.has(edge.from) || !components.has(edge.to) || edge.from === edge.to || parent.has(edge.to)) continue
            let ancestor = edge.from
            const visited = new Set([edge.to])
            while (parent.has(ancestor) && !visited.has(ancestor)) {
                visited.add(ancestor)
                ancestor = parent.get(ancestor)
            }
            if (visited.has(ancestor)) continue
            parent.set(edge.to, edge.from)
        }
        for (const [slot, workspace] of workspaceSlotParents) {
            if (components.has(slot) && components.has(workspace)) parent.set(slot, workspace)
        }
        // Bootstrap context is a presentation-only node, not a registered component.
        const bootstrapId = JSON.stringify(["bootstrap", "kuinu"])
        if (this.#mode === "Live") {
            const shell = [...components.values()].find(item =>
                item.name === "kuinuRootShell" && item.className === "Workspace" && !parent.has(item.id))
            const entry = [...components.values()].find(item =>
                item.name === "entryOrchestrator" && item.className === "EntryOrchestrator" &&
                item.domain === "kuinu.webPage" && !parent.has(item.id))
            if (shell || entry) {
                components.set(bootstrapId, {id:bootstrapId, name:"kuinu", className:"Bootstrap", domain:"kuinu", type:"bootstrap"})
                if (shell) {
                    parent.set(shell.id, bootstrapId)
                    // Kuinu itself is not a registered owner, so root slots have no owns edge.
                    for (const edge of sourceEdges) {
                        if (edge.kind !== "parentOf" || edge.from !== shell.id ||
                            components.get(edge.to)?.type !== "workspace" || parent.has(edge.to)) continue
                        parent.set(edge.to, shell.id)
                        workspaceSlotParents.set(edge.to, shell.id)
                    }
                }
                if (entry) parent.set(entry.id, bootstrapId)
            }
        }
        const included = new Set()
        for (const [occurrenceId, item] of components) {
            if (search && !(item.name + " " + item.className + " " + item.domain).toLocaleLowerCase().includes(search)) continue
            let id = occurrenceId
            while (components.has(id) && !included.has(id)) {
                included.add(id)
                id = parent.get(id)
            }
        }
        const architecturalParent = new Map(parent)
        const componentCount = [...included].filter(id =>
            components.get(id)?.className && !components.get(id)?.structuralRole).length
        const relationshipCount = [...included].filter(id => {
            const item = components.get(id), owner = architecturalParent.get(id)
            return item?.className && !item.structuralRole && owner !== bootstrapId &&
                included.has(owner) && components.get(owner)?.className
        }).length
        const groups = new Map()
        const labels = {orchestrator:"Orchestrators", interactionComponent:"ICs", workspace:"Workspaces", api:"APIs"}
        for (const id of [...included]) {
            if (workspaceSlotParents.has(id)) continue
            const owner = parent.get(id)
            if (!included.has(owner)) continue
            const type = components.get(id).type
            const groupId = JSON.stringify(["ownershipGroup",owner,type])
            if (!groups.has(groupId)) {
                const group = {id:groupId,type,name:labels[type] ?? type,count:0}
                groups.set(groupId,group)
                components.set(groupId,group)
                parent.set(groupId,owner)
                included.add(groupId)
            }
            groups.get(groupId).count++
            parent.set(id,groupId)
        }
        this.#ownershipGroupIds = new Set(groups.keys())
        if (!search) {
            for (const id of [...included]) {
                let ancestor = parent.get(id)
                while (ancestor) {
                    if (groups.has(ancestor) && !this.#expandedOwnershipGroups.has(ancestor)) {
                        included.delete(id)
                        break
                    }
                    ancestor = parent.get(ancestor)
                }
            }
        }
        const children = new Map([...included].map(id => [id, []]))
        const roots = []
        for (const id of [...included].sort((a, b) => a.localeCompare(b))) {
            const owner = parent.get(id)
            if (owner && included.has(owner)) children.get(owner).push(id)
            else roots.push(id)
        }
        const width = 192, height = 48, gapX = 80, gapY = 12, rootGap = 27, padding = 30
        const coordinates = new Map()
        let cursorY = padding, maxDepth = 0
        const subtreeHeights = new Map()
        const measure = id => {
            const descendants = children.get(id) ?? []
            const nodeHeight = groups.has(id) ? height / 2 : height
            const childrenHeight = descendants.reduce((sum, child) => sum + measure(child), 0) +
                Math.max(0, descendants.length - 1) * gapY
            const footprint = Math.max(nodeHeight, childrenHeight)
            subtreeHeights.set(id, footprint)
            return footprint
        }
        for (const root of roots) measure(root)
        const place = (id, depth, top = cursorY) => {
            maxDepth = Math.max(maxDepth, depth)
            const descendants = children.get(id) ?? []
            const nodeHeight = groups.has(id) ? height / 2 : height
            const footprint = subtreeHeights.get(id)
            const centerY = top + footprint / 2
            const childrenHeight = descendants.reduce((sum, child) => sum + subtreeHeights.get(child), 0) +
                Math.max(0, descendants.length - 1) * gapY
            let childTop = centerY - childrenHeight / 2
            for (const child of descendants) {
                place(child, depth + 1, childTop)
                childTop += subtreeHeights.get(child) + gapY
            }
            coordinates.set(id, {x: padding + depth * (width + gapX), y: centerY - nodeHeight / 2, height: nodeHeight})
            if (depth === 0) cursorY += footprint + gapY
        }
        for (const root of roots) {
            place(root, 0)
            cursorY += rootGap
        }
        const canvasWidth = Math.max(760, padding * 2 + (maxDepth + 1) * width + maxDepth * gapX)
        const canvasHeight = Math.max(420, cursorY - (roots.length ? rootGap + gapY : 0) + padding)
        const clip = (value, limit = 25) => String(value ?? "").length > limit ? String(value).slice(0, limit - 1) + "…" : String(value ?? "")
        // One vertical branching segment per parent, with orthogonal horizontal child stubs.
        const lines = [...children].map(([id, descendants]) => {
            if (!descendants.length) return ""
            const p = coordinates.get(id), center = p.y + p.height / 2
            const branchX = p.x + width + gapX / 2
            const childYs = descendants.map(child => coordinates.get(child).y + coordinates.get(child).height / 2)
            const trunk = '<path d="M' + (p.x + width) + " " + center + " H" + branchX +
                " M" + branchX + " " + Math.min(center, ...childYs) + " V" + Math.max(center, ...childYs) +
                '" stroke="#81949D" fill="none" stroke-width="1.6"/>'
            const relationship = child => {
                if (groups.has(child)) return ""
                const actualParent = architecturalParent.get(child)
                if (actualParent === bootstrapId) return "owns"
                if (actualParent && workspaceSlotParents.get(child) === actualParent) return "contains"
                return actualParent && (actualParent === id || groups.has(id)) ?
                    (this.#mode === "Declared" ? "declares ownership" : "owns") : ""
            }
            const verbs = descendants.map(relationship)
            const shared = verbs[0] && verbs.every(verb => verb === verbs[0]) ? verbs[0] : ""
            return trunk + (shared ? this.#connectorLabel((p.x+width+branchX)/2,center,shared) : "") + descendants.map(child => {
                const destination = coordinates.get(child)
                return '<path d="M' + branchX + " " + (destination.y + destination.height / 2) +
                    " H" + destination.x + '" stroke="#81949D" fill="none" stroke-width="1.6"/>' +
                    (!shared && relationship(child) ? this.#connectorLabel((branchX+destination.x)/2,destination.y+destination.height/2,relationship(child)) : "")
            }).join("")
        }).join("")
        // Project only recorded subscription edges onto visible ownership occurrences.
        // A hidden endpoint resolves to its nearest visible presentation ancestor.
        const occurrences = new Map()
        for (const [id,item] of components) {
            if (groups.has(id) || id === bootstrapId) continue
            if (!occurrences.has(item.id)) occurrences.set(item.id,[])
            occurrences.get(item.id).push(id)
        }
        const visibleEndpoint = id => {
            while (id && !coordinates.has(id)) id = parent.get(id)
            return id
        }
        const subscriptions = new Map()
        const subscriptionKind = this.#mode === "Declared" ? "declaredSubscribes" : "subscribes"
        for (const edge of sourceEdges) {
            if (edge.kind !== subscriptionKind || (this.#selected &&
                edge.from !== this.#selected && edge.to !== this.#selected)) continue
            const outgoing = !this.#selected || edge.from === this.#selected
            for (const from of occurrences.get(edge.from) ?? []) for (const to of occurrences.get(edge.to) ?? []) {
                const a = visibleEndpoint(from), b = visibleEndpoint(to)
                if (!a || !b || a === b) continue
                const key = JSON.stringify([a,b,outgoing])
                subscriptions.set(key,{a,b,outgoing,aggregated:a!==from || b!==to})
            }
        }
        const subscriptionLines = [...subscriptions.values()].map(({a,b,outgoing,aggregated}) => {
            const source = coordinates.get(a), target = coordinates.get(b)
            const color = outgoing ? "#31C979" : "#67B6FF"
            const ax = source.x + width, ay = source.y + source.height/2
            const bx = target.x + width, by = target.y + target.height/2
            const bend = Math.max(ax,bx)+32
            return '<path d="M'+ax+' '+ay+' C'+bend+' '+ay+' '+bend+' '+by+' '+bx+' '+by+
                '" fill="none" stroke="'+color+'" stroke-width="2" '+(aggregated?'stroke-dasharray="5 4" ':'')+
                'marker-end="url(#ownership-'+(outgoing?'outgoing':'incoming')+')"><title>'+
                (outgoing?'Outgoing':'Incoming')+' subscription'+(aggregated?' (collapsed endpoint)':'')+'</title></path>'+
                this.#connectorLabel((ax+bx)/8+bend*.75,(ay+by)/2,aggregated?"subscriptions":"subscribes to",color)
        }).join("")
        const ownershipColors = {orchestrator: "#F2D5A0", interactionComponent: "#BBDDF5", workspace: "#B9DDBB", api: "#D7B9DD"}
        const cards = [...included].map(id => {
            const item = components.get(id), point = coordinates.get(id), selected = item.id === this.#selected
            if (groups.has(id)) {
                const expanded = Boolean(children.get(id)?.length)
                return '<g data-explorer-expand="' + this.#escape(id) + '" role="button" tabindex="0" aria-expanded="' + expanded +
                    '" aria-label="' + this.#escape(item.name) + '" style="cursor:pointer" transform="translate(' + point.x + ',' + point.y +
                    ')"><rect width="' + width + '" height="24" rx="5" fill="' + (ownershipColors[item.type] ?? "#E7F0F8") +
                    '"/><text x="9" y="16" font-size="12" fill="#172020">' + this.#escape(item.name + " (" + item.count + ")") +
                    '</text><circle cx="179" cy="12" r="9" fill="#454545"/><text x="179" y="16" text-anchor="middle" font-size="14" font-weight="700" fill="#FFFFFF">' +
                    (expanded ? "−" : "+") + '</text></g>'
            }
            if (id === bootstrapId) {
                return '<g transform="translate(' + point.x + ',' + point.y +
                    ')"><rect width="' + width + '" height="' + height +
                    '" rx="7" fill="#C7F000"/><text x="12" y="20" font-size="14" font-weight="700" fill="#172020">kuinu</text>' +
                    '<text x="12" y="36" font-size="10" fill="#27343B">Bootstrap context</text></g>'
            }
            const title = clip(item.name + (item.recursive ? " ↺" : ""), 19), klass = clip(item.className || "Class unavailable")
            const domain = clip(item.domain || "Domain unavailable")
            const appearance = componentAppearance[item.type]
            const fill = selected ? "#C7F000" : (ownershipColors[item.type] ?? appearance.color)
            return '<g data-explorer-node="' + this.#escape(item.id) + '" role="button" tabindex="0" aria-label="' +
                this.#escape(item.name + ", " + item.type) + '" style="cursor:pointer" transform="translate(' +
                point.x + "," + point.y + ')"><rect width="' + width + '" height="' + height +
                '" rx="7" fill="' + fill + '" stroke="' + (selected ? "#C7F000" : "#72828A") +
                '" stroke-width="' + (selected ? "2.5" : ".8") + '"/>' +
                '<g transform="translate(7,3) scale(.62)" fill="none" stroke="#172020" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
                appearance.icon + '</g>' +
                '<text x="28" y="15" font-size="12" font-weight="700" fill="#172020">' +
                this.#escape(title) + '</text>' +
                '<text x="9" y="29" font-size="10" fill="#27343B">' + this.#escape(klass) + '</text>' +
                '<text x="9" y="41" font-size="9" fill="#5A666B">' + this.#escape(domain) + '</text></g>'
        }).join("")
        const info = (this.#snapshot.structuralTruncated ?? this.#snapshot.truncated) && this.#snapshot.structuralNodeIds ?
            "Structural discovery limit reached: the ownership tree is incomplete. Refresh or raise the explicit limit." : declaredLimited ?
            "Declared ownership path expansion reached the 1000-occurrence limit; some paths are not displayed." : this.#mode === "Declared" ?
            "Only authorized declared class ownership is shown; repeated ancestors terminate recursion" +
                (recursivePaths ? " (" + recursivePaths + " recursive endings)." : ".") :
            "Only caller-authorized live ownership is shown; unobserved owners remain separate roots."
        const empty = included.size ? "" : '<p>No authorized component ownership records match this view.</p>'
        const svgSize = this.#ownershipFit ? 'width="100%" style="height:auto;max-width:100%"' :
            'width="' + Math.round(canvasWidth * this.#zoom) + '" height="' + Math.round(canvasHeight * this.#zoom) + '"'
        return '<div role="status" style="font-size:12px;color:#E7F0F8;margin-bottom:8px">' +
            this.#escape(this.#mode + " · Ownership Tree · " + componentCount + " components · " +
                relationshipCount + " ownership relationships · " + subscriptions.size + " visible subscription links · " + sourceEdges.filter(edge => edge.kind === subscriptionKind).length + " discovered subscriptions") +
            '</div><div style="font-size:11px;color:#B1BCC0;margin-bottom:10px">' + this.#escape(info + (this.#mode === "Declared" ? " Subscription evidence currently covers registered class subscriptions only." : " Select a component to focus subscriptions; expand groups to reveal hidden links.")) + '</div>' +
            this.#treeLegend([["Orchestrator",ownershipColors.orchestrator],["IC",ownershipColors.interactionComponent],["Workspace",ownershipColors.workspace],["API",ownershipColors.api]],[["Ownership relationship","#81949D",false],["Outgoing subscription","#31C979",true],["Incoming subscription","#67B6FF",true],["Dashed: collapsed endpoint","#81949D",true]]) +
            (included.size ? '<svg viewBox="0 0 ' + canvasWidth + " " + canvasHeight +
                '" ' + svgSize + ' role="group" aria-label="Authorized component ownership tree"><defs><marker id="ownership-outgoing" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 Z" fill="#31C979"/></marker><marker id="ownership-incoming" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 Z" fill="#67B6FF"/></marker></defs><g transform="translate(' +
                this.#offsetX + "," + this.#offsetY + ')">' + lines + subscriptionLines + cards + '</g></svg>' : empty)
    }

}
