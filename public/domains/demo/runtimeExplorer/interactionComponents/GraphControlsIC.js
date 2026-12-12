import { InteractionComponent } from "kuinu/InteractionComponent.js"

/** Local perspective and search controls. Owner decides how to apply the view. */
export class GraphControlsIC extends InteractionComponent {
    static declaration = {
        layer: "GraphControlsIC",
        semantics: {purpose: "Choose a runtime-graph perspective, filter, zoom, and request refresh", userGoal: "Explore authorized runtime semantics", guidance: "Use only authorized read-only semantic evidence."},
        intentContract: {
            inbound: {},
            outbound: {changeView: {}, refreshRequested: {}}
        }
    }
    #perspective = "Ownership Tree"
    #filter = ""
    #mode = "Live"
    #zoom = 1
    #semanticDecay = 2.4
    #allAuthorization = false
    #authorizationOperation = "receiveIntents"
    #interactionComponent = this.defineInteractionComponent({
        layer: GraphControlsIC.declaration.layer,
        dataModel: () => ({}),
        intentMapping: () => ({inbound: {}}),
        stateMachine: () => ({defaultState: "Available", rules: {Available: {
            definition: {id: 0, priority: -1},
            actions: {
                changeView: {action: async args => {
                    const allowed = ["Ownership Tree", "Communication", "Semantics", "Execution", "Domain Model"]
                    if (args.perspective && allowed.includes(args.perspective)) this.#perspective = args.perspective
                    if (typeof args.filter === "string") this.#filter = args.filter.slice(0, 120)
                    if (["Declared", "Live"].includes(args.mode)) this.#mode = args.mode
                    if (typeof args.allAuthorization === "boolean") this.#allAuthorization = args.allAuthorization
                    if (["receiveIntents", "instantiate"].includes(args.authorizationOperation)) {
                        this.#authorizationOperation = args.authorizationOperation
                    }
                    if (Number.isFinite(args.semanticDecay)) this.#semanticDecay = Math.max(.15,Math.min(3.5,args.semanticDecay))
                    if (args.fit === true) this.#zoom = 1
                    if (typeof args.zoom === "number" && Number.isFinite(args.zoom)) {
                        this.#zoom = Math.min(2, Math.max(.5, this.#zoom + args.zoom))
                    }
                    await this.#interactionComponent.refreshInteractionComponent("controls")
                    return this.#interactionComponent.intent2Owner({type: "changeView",
                        intent: {perspective: this.#perspective, filter: this.#filter, zoom: this.#zoom, fit: args.fit === true, mode: this.#mode,
                            allAuthorization: this.#allAuthorization, authorizationOperation: this.#authorizationOperation, semanticDecay: this.#semanticDecay}})
                }},
                refreshRequested: {action: async () =>
                    this.#interactionComponent.intent2Owner({type: "refreshRequested", intent: {}})}
            }
        }}}),
        UIdefinition: () => ({default: {
            controls: {parent: this, className: "FabElement",
                parameters: {tag: "span", innerHTML: () => this.#markup()},
                events: [
                    {event: "click", function: async event => {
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
                    {event: "input", function: async event => {
                        if (event.target.matches("[data-semantic-reach]")) {
                            await this.#interactionComponent.stateChange({action: "changeView", args: {semanticDecay: 0.15 + 3.35 * Math.pow(1-Number(event.target.value)/100, 0.45)}})
                        }
                        if (event.target.matches("[data-explorer-filter]")) {
                            await this.#interactionComponent.stateChange({action: "changeView",
                                args: {filter: event.target.value}})
                        }
                    }}
                ],
                style: [{when: {}, style: {display: "block", padding: "8px", backgroundColor: "#F4EFE4", borderRadius: "10px"}}]}
        }})
    })
    #escape(value) {
        return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")
    }
    #markup() {
        const names = ["Ownership Tree", "Communication", "Semantics", "Execution", "Domain Model"]
        return '<div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center">' +
            ["Declared", "Live"].map(mode => '<button type="button" data-explorer-mode="' + mode + '" aria-pressed="' + (mode === this.#mode) + '">' + (mode === "Declared" ? "Declared Architecture" : "Live Runtime") + '</button>').join("") +
            names.map(name => '<button type="button" data-explorer-perspective="' + this.#escape(name) +
                '" aria-pressed="' + (name === this.#perspective) +
                '" style="border:0;border-radius:6px;padding:8px;cursor:pointer;background:' +
                (name === this.#perspective ? "#C7F000" : "#e3e3df") + '">' + this.#escape(name) +
                '</button>').join("") +
            (this.#perspective === "Domain Model" ?
                '<button type="button" data-domain-all aria-pressed="' + this.#allAuthorization +
                '" style="background:' + (this.#allAuthorization ? '#C7F000' : '#e3e3df') +
                ';border:0;border-radius:6px;padding:7px">Show all authorization</button>' +
                ['receiveIntents','instantiate'].map(operation =>
                    '<button type="button" data-domain-operation="' + operation + '" aria-pressed="' +
                    (operation === this.#authorizationOperation) + '" style="border:0;border-radius:6px;padding:7px;background:' +
                    (operation === this.#authorizationOperation ? '#C7F000' : '#e3e3df') + '">' +
                    (operation === 'receiveIntents' ? 'Intent access' : 'Instantiation access') + '</button>').join('') : '') +
            (this.#perspective === "Semantics" ? '<label style="display:flex;align-items:center;gap:6px">Semantic Reach <input data-semantic-reach type="range" min="0" max="100" step="1" value="' + Math.round(100*(1-Math.pow((this.#semanticDecay-.15)/3.35,1/.45))) + '" aria-label="Semantic reach (right extends reach)"></label>' : "") +
            '<input aria-label="Filter authorized semantic nodes" data-explorer-filter placeholder="Search components" value="' +
            this.#escape(this.#filter) +
            '" style="padding:7px;max-width:175px;border:1px solid #aaa;border-radius:6px">' +
            '<button type="button" data-explorer-zoom="-0.25" aria-label="Zoom out">−</button>' +
            '<button type="button" data-explorer-zoom="0.25" aria-label="Zoom in">+</button>' +
            '<button type="button" data-explorer-fit>Fit view</button>' +
            '<button type="button" data-explorer-refresh>Refresh</button></div>'
    }
}
