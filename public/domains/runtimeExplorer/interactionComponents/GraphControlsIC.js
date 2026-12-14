import { InteractionComponent } from "kuinu/InteractionComponent.js"

/** Local perspective and search controls. Owner decides how to apply the view. */
export class GraphControlsIC extends InteractionComponent {
    static declaration = {
        identity: {
            id: "GraphControlsIC",
            name: "Graph Controls IC",
            type: "InteractionComponent"
        },

        semantics: {
            "purpose": "Choose a runtime-graph perspective, filter, zoom, and request refresh",
            "description": "Maintains local perspective, declared/live mode, filter, zoom, authorization display and semantic reach controls.",
            "userGoal": "Adjust the graph to focus on relevant architecture.",
            "guidance": "Changing a view does not change domain permissions."
        },
        relations: {represents: ["kuinu.runtimeExplorer:runtimeExploration","kuinu.runtimeExplorer:semanticNetwork"],},

        layer: {
            exposure: {
                showOwnershipTree: {visual: true, agentic: true, intent: "changeView", arguments: {perspective: "Ownership Tree"}},
                showSemanticNetwork: {visual: true, agentic: true, intent: "changeView", arguments: {perspective: "Semantics"}},
                showDomainModel: {visual: true, agentic: true, intent: "changeView", arguments: {perspective: "Domain Model"}},
                showDeclared: {visual: true, agentic: true, intent: "changeView", arguments: {mode: "Declared"}},
                showLive: {visual: true, agentic: true, intent: "changeView", arguments: {mode: "Live"}},
                fitGraph: {visual: true, agentic: true, intent: "changeView", arguments: {fit: true}}
            },
            intentContract: {
                inbound: {applySearchIndex: {}, changeView: {parameters: {perspective: {dataType: "string", optional: true}, mode: {dataType: "string", optional: true}, fit: {dataType: "boolean", optional: true}}}},
                outbound: {changeView: {}, refreshRequested: {}, inspectNeighbor: {}}
            },

            intentMapping: ({
                inbound: {applySearchIndex: [{action: "applySearchIndex"}], changeView: [{action: "changeView"}]}
            }),

            dataModel: ({}),

            stateMachine: ({
                defaultState: "Available",

                rules: {Available: {
                    definition: {id: 0, priority: -1},
                    actions: {
                        changeView: {action: "Available_changeView"},
                        applySearchIndex: {action: "Available_applySearchIndex"},
                        chooseSearchResult: {action: "Available_chooseSearchResult"},
                        refreshRequested: {action: "Available_refreshRequested"}
                    }
                }}
            })
        }
    }
    #perspective = "Semantics"
    #filter = ""
    #searchNodes = []
    #searchResults = []
    #mode = "Live"
    #zoom = 1
    #semanticDecay = 0.15 + 2.05 * (1 - 0.65)
    #nodeSpacing = 1.2
    #allAuthorization = false
    #authorizationOperation = "receiveIntents"
    #interactionComponent = this.defineInteractionComponent({
        layer: GraphControlsIC.declaration.identity.id,

        UIdefinition: () => ({default: {
            controls: {parent: this, className: "FabElement",
                parameters: {tag: "span", innerHTML: () => this.#markup()},
                events: [
                    {event: "click", function: async event => {
                        const result = event.target.closest("[data-search-result]")
                        if (result) {
                            await this.#interactionComponent.stateChange({action:"chooseSearchResult",args:{nodeId:result.dataset.searchResult}})
                            return
                        }
                        const mode = event.target.closest("[data-explorer-mode]")
                        if (mode) await this.#interactionComponent.stateChange({action: "changeView", args: {mode: mode.dataset.explorerMode}})
                        const button = event.target.closest("[data-explorer-perspective]")
                        if (button) await this.#interactionComponent.stateChange({action: "changeView",
                            args: {perspective: button.dataset.explorerPerspective}})
                        if (event.target.closest("[data-explorer-fit]")) {
                            await this.#interactionComponent.stateChange({action: "changeView",
                                args: {fit: true}})
                        }
                        if (event.target.closest("[data-explorer-refresh]")) {
                            await this.#interactionComponent.stateChange({action: "refreshRequested", args: {}})
                        }
                        const all = event.target.closest("[data-domain-all]")
                        if (all) await this.#interactionComponent.stateChange({action: "changeView",
                            args: {allAuthorization: !this.#allAuthorization}})
                        const operation = event.target.closest("[data-domain-operation]")
                        if (operation) await this.#interactionComponent.stateChange({action: "changeView",
                            args: {authorizationOperation: operation.dataset.domainOperation}})
                        const zoom = event.target.closest("[data-explorer-zoom]")
                        if (zoom) await this.#interactionComponent.stateChange({action: "changeView",
                            args: {zoom: Number(zoom.dataset.explorerZoom)}})
                    }},
                    {event: "change", function: async event => {
                        if (event.target.matches("[data-node-spacing]")) await this.#interactionComponent.stateChange({action:"changeView",args:{nodeSpacing:Number(event.target.value)/100}})
                    }},
                    {event: "input", function: async event => {
                        if (event.target.matches("[data-semantic-reach]")) {
                            await this.#interactionComponent.stateChange({action: "changeView", args: {semanticDecay: 0.15 + 2.05 * (1-Number(event.target.value)/100)}})
                        }
                        if (event.target.matches("[data-explorer-filter]")) {
                            if (this.#perspective === "Semantics") this.#updateSuggestions(event.target)
                            else await this.#interactionComponent.stateChange({action: "changeView", args: {filter: event.target.value}})
                        }
                    }}
                ],
                style: [{when: {}, style: {display: "block", padding: "0", margin: "0", backgroundColor: "transparent", borderRadius: "10px"}}]}
        }}),

        actions: {
            Available_applySearchIndex: async ({nodes}) => {
                this.#searchNodes = Array.isArray(nodes) ? nodes : []
                this.#searchResults = []
                await this.#interactionComponent.refreshInteractionComponent("controls")
            },
            Available_chooseSearchResult: async ({nodeId}) => {
                const result = this.#searchResults.find(node => node.id === nodeId)
                if (!result) return
                this.#searchResults = []
                await this.#interactionComponent.refreshInteractionComponent("controls")
                return this.#interactionComponent.intent2Owner({type:"inspectNeighbor",intent:{nodeId}})
            },
            Available_changeView: async args => {
                const allowed = ["Ownership Tree", "Semantics", "Domain Model"]
                if (args.perspective && allowed.includes(args.perspective)) this.#perspective = args.perspective
                if (typeof args.filter === "string") this.#filter = args.filter.slice(0, 120)
                if (["Declared", "Live"].includes(args.mode)) this.#mode = args.mode
                if (typeof args.allAuthorization === "boolean") this.#allAuthorization = args.allAuthorization
                if (["receiveIntents", "instantiate"].includes(args.authorizationOperation)) {
                    this.#authorizationOperation = args.authorizationOperation
                }
                if (Number.isFinite(args.nodeSpacing)) this.#nodeSpacing = Math.max(.8,Math.min(2,args.nodeSpacing))
                if (Number.isFinite(args.semanticDecay)) this.#semanticDecay = Math.max(.15,Math.min(2.2,args.semanticDecay))
                if (args.fit === true) this.#zoom = 1
                if (typeof args.zoom === "number" && Number.isFinite(args.zoom)) {
                    this.#zoom = Math.min(2, Math.max(.5, this.#zoom + args.zoom))
                }
                if (!Number.isFinite(args.semanticDecay) && typeof args.filter !== "string") await this.#interactionComponent.refreshInteractionComponent("controls")
                return this.#interactionComponent.intent2Owner({type: "changeView",
                    intent: {perspective: this.#perspective, filter: this.#perspective === "Semantics" ? "" : this.#filter, zoom: this.#zoom, fit: args.fit === true, mode: this.#mode,
                        allAuthorization: this.#allAuthorization, authorizationOperation: this.#authorizationOperation, semanticDecay: this.#semanticDecay, nodeSpacing: this.#nodeSpacing}})
            },

            Available_refreshRequested: async () =>
                this.#interactionComponent.intent2Owner({type: "refreshRequested", intent: {}})
        }
    })
    #updateSuggestions(input) {
        const query = input.value.trim().toLowerCase()
        const label = node => node.name || node.label || node.id
        const rank = node => label(node).toLowerCase() === query ? 0 : label(node).toLowerCase().startsWith(query) ? 1 : 2
        this.#searchResults = query.length < 3 ? [] : this.#searchNodes.filter(node =>
            (this.#mode !== "Declared" || node.kind !== "instance") &&
            (label(node) + " " + node.id).toLowerCase().includes(query))
            .sort((a,b) => rank(a)-rank(b) || label(a).localeCompare(label(b)) || a.id.localeCompare(b.id)).slice(0,12)
        const panel = input.parentElement.querySelector("[data-search-suggestions]")
        if (!panel) return
        panel.hidden = query.length < 3
        panel.innerHTML = this.#searchResults.map(node =>
            '<button type="button" data-search-result="'+this.#escape(node.id)+'" style="display:block;width:100%;height:auto;text-align:left;padding:8px;white-space:normal">'+this.#escape(label(node))+
            '<small style="display:block;color:#b5c0c5">'+this.#escape(node.kind+" · "+node.id)+'</small></button>').join("") || "No matching nodes"
    }
    #escape(value) {
        return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")
    }
    #markup() {
        const views = [
            ["Ownership Tree","Ownership Tree",'<path d="M12 5v5M5 14v-4h14v4"/><rect x="9" y="1" width="6" height="5" rx="1"/><rect x="2" y="14" width="6" height="6" rx="1"/><rect x="16" y="14" width="6" height="6" rx="1"/>'],
            ["Domain Model","Domain Model",'<rect x="2" y="2" width="20" height="20" rx="3"/><rect x="5" y="5" width="6" height="6" rx="1"/><rect x="13" y="13" width="6" height="6" rx="1"/><path d="M11 8h5v5"/>'],
            ["Semantics","Semantic Network",'<path d="M5 5l7 7 7-7M12 12l-7 7m7-7 7 7"/><circle cx="5" cy="5" r="3"/><circle cx="19" cy="5" r="3"/><circle cx="12" cy="12" r="3"/><circle cx="5" cy="19" r="3"/><circle cx="19" cy="19" r="3"/>'],
        ]
        return '<style>@media(min-width:1350px){.explorer-control-shell{position:relative}.explorer-perspectives{position:absolute;bottom:100%;left:0;width:40%;margin-bottom:14px!important}.explorer-perspectives button{padding:8px 10px!important;font-size:14px!important;gap:6px!important}.explorer-perspectives svg{width:20px;height:20px}}</style><style>.explorer-toolbar button,.explorer-toolbar input,.explorer-toolbar label{font-family:inherit;font-size:13px;line-height:18px;box-sizing:border-box}.explorer-toolbar button,.explorer-toolbar input:not([type=range]){height:28px}.explorer-toolbar button{background:#394245;color:#eef3f4;border:0;border-radius:5px;padding:4px 8px;cursor:pointer}.explorer-toolbar button[aria-pressed="true"]{background:#C7F000;color:#172020}.explorer-toolbar input[type=range]{accent-color:#C7F000;touch-action:auto;width:130px}.explorer-toolbar input[type=range]::-webkit-slider-runnable-track{height:4px;background:#81949D;border-radius:4px}.explorer-toolbar input[type=range]::-webkit-slider-thumb{margin-top:-6px}.explorer-toolbar input:not([type=range]){background:#202627;color:#eef3f4}</style>'+
            '<div class="explorer-control-shell"><nav class="explorer-perspectives" style="display:flex;gap:16px;flex-wrap:wrap;margin-bottom:14px">'+views.map(([id,label,shape])=>'<button type="button" data-explorer-perspective="'+id+'" aria-pressed="'+(id===this.#perspective)+'" style="display:flex;align-items:center;gap:10px;border:0;border-radius:8px;padding:12px 18px;font-size:16px;font-weight:600;cursor:pointer;background:'+(id===this.#perspective?"#C7F000":"#e3e3df")+';color:#172020"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">'+shape+'</svg>'+label+'</button>').join("")+'</nav>'+
            '<div style="background:#151719;padding:8px 8px 0;border-radius:10px 10px 0 0"><div class="explorer-toolbar" style="display:flex;column-gap:24px;row-gap:12px;flex-wrap:wrap;align-items:center;background:#2C3235;color:#E7F0F8;padding:10px 14px;border-radius:6px;font-size:13px">'+
            '<span style="display:flex;gap:9px">' + ["Declared","Live"].map(mode=>'<button type="button" data-explorer-mode="'+mode+'" aria-pressed="'+(mode===this.#mode)+'">'+(mode==="Declared"?"Declared":"Live")+'</button>').join("")+'</span>'+
            (this.#perspective === "Domain Model" ?
                '<button type="button" data-domain-all aria-pressed="' + this.#allAuthorization +
                '" style="background:' + (this.#allAuthorization ? '#C7F000' : '#394245') +
                ';border:0;border-radius:6px;padding:4px">Show all authorization</button>' +
                ['receiveIntents','instantiate'].map(operation =>
                    '<button type="button" data-domain-operation="' + operation + '" aria-pressed="' +
                    (operation === this.#authorizationOperation) + '" style="border:0;border-radius:6px;padding:4px;background:' +
                    (operation === this.#authorizationOperation ? '#C7F000' : '#394245') + '">' +
                    (operation === 'receiveIntents' ? 'Intent access' : 'Instantiation access') + '</button>').join('') : '') +
            (this.#perspective === "Semantics" ? '<label style="display:flex;align-items:center;gap:10px">Semantic Reach <input data-semantic-reach type="range" min="0" max="100" step="1" value="' + Math.round(100*(1-(this.#semanticDecay-.15)/2.05)) + '" aria-label="Semantic reach (right extends reach)"></label><label style="display:flex;align-items:center;gap:10px">Node Spacing <input data-node-spacing type="range" min="80" max="200" step="10" value="' + Math.round(this.#nodeSpacing*100) + '" aria-label="Node spacing"></label>' : "") +
            '<span style="position:relative;z-index:20"><input aria-label="Search authorized semantic nodes" data-explorer-filter placeholder="Search knowledge" value="' +
            this.#escape(this.#perspective === "Semantics" ? "" : this.#filter) +
            '" style="padding:4px;max-width:175px;border:1px solid #aaa;border-radius:6px"><span hidden data-search-suggestions style="position:absolute;top:100%;left:0;width:340px;max-height:320px;overflow:auto;background:#2C3235;padding:6px;border-radius:6px;box-shadow:0 5px 15px #0008"></span></span>' +
            '<button type="button" data-explorer-zoom="-0.25" aria-label="Zoom out">−</button>' +
            '<button type="button" data-explorer-zoom="0.25" aria-label="Zoom in">+</button>' +
            '<button type="button" data-explorer-fit>Fit view</button>' +
            '<button type="button" data-explorer-refresh>Refresh</button></div></div></div>'
    }
}
