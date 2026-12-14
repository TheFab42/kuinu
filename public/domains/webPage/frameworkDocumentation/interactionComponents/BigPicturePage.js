import { InteractionComponent } from "kuinu/InteractionComponent.js"

const landingResources = new URL("../../landingPage/resources/", import.meta.url)

// Each source remains an independent, transparent image with its intrinsic aspect ratio.
function picture(filename, description) {
    const source = new URL(filename, landingResources)
    return '<img src="' + source.href + '" alt="' + description + '" style="display:block;width:100%;height:auto;">'
}

function protocolConnector(showDescription = false) {
    return '<div style="display:grid;justify-items:center;gap:4px;padding:2px 0;font-family:var(--kuinu-page-font)"><div style="display:flex;align-items:center;justify-content:center;gap:12px"><svg aria-hidden="true" width="18" height="28" viewBox="0 0 18 28" fill="none" stroke="#414141" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 2v24M4 7l5-5 5 5M4 21l5 5 5-5"/></svg><span style="background:#C7F000;color:#252923;border:1px solid #91AD00;border-radius:20px;padding:5px 16px;font-size:16px;font-weight:700">Kuinu Protocol</span><svg aria-hidden="true" width="18" height="28" viewBox="0 0 18 28" fill="none" stroke="#414141" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 2v24M4 7l5-5 5 5M4 21l5 5 5-5"/></svg></div>' + (showDescription ? '<span style="font-size:13px;color:#3F443D;text-align:center">Contracts, intents, semantics and deterministic responses</span>' : '') + '</div>'
}

function layerDescription(title, description, color) {
    return '<div style="display:grid;grid-template-columns:14px minmax(0,1fr);gap:8px;align-items:start"><span aria-hidden="true" style="width:14px;height:14px;margin-top:6px;border-radius:4px;border:1px solid #777;background:' + color + '"></span><div><h2 class="kuinu-page-subtitle" style="margin:0;overflow-wrap:anywhere">' + title + '</h2><p class="kuinu-page-flow" style="margin:6px 0 0">' + description + '</p></div></div>'
}

function governorDescription(title, items) {
    return '<section style="background:#fff;border:1px solid #d9ddd4;border-radius:6px;padding:12px"><h2 class="kuinu-page-subtitle" style="margin:0 0 8px">' + title + '</h2><div aria-hidden="true" style="width:32px;height:3px;background:#91AD00"></div><ul class="kuinu-page-flow" style="padding-left:18px;margin:12px 0 0">' + items.map(item => '<li style="margin-bottom:6px">' + item + '</li>').join("") + '</ul></section>'
}

export class BigPicturePage extends InteractionComponent {
    static declaration = {
        identity: {
            id: "BigPicturePage",
            name: "Big Picture Page",
            type: "InteractionComponent"
        },

        semantics: {description: "Presents an illustrated overview of framework architecture and layers.",  purpose: "Present the Kuinu framework architecture overview"},
        relations: {represents: ["kuinu.webPage.frameworkDocumentation:frameworkDocumentation","kuinu.webPage.frameworkDocumentation:orchestration","kuinu.webPage.frameworkDocumentation:interaction","kuinu.webPage.frameworkDocumentation:workspace"]},

        layer: {
            intentContract: {inbound: {}, outbound: {documentationNavigate: {parameters: {id: {dataType: "string"}}}}},

            intentMapping: ({
                inbound: {}
            }),

            dataModel: ({}),

            stateMachine: ({
                defaultState: "Default",
                rules: {Default: {definition: {id: 0, priority: -1}, actions: {}}}
            })
        }
    }

    #selectedLayer = "orchestration"

    #layerButton(id, title, description, color) {
        const selected = this.#selectedLayer === id
        return '<button type="button" aria-pressed="' + selected + '" style="display:block;width:100%;text-align:left;border:2px solid ' + (selected ? "#91AD00" : "transparent") + ';border-radius:6px;padding:8px;background:' + (selected ? "#F5F9DF" : "#F3F4EF") + ';cursor:pointer">' + layerDescription(title, description, color) + '</button>'
    }

    async #selectLayer(id) {
        this.#selectedLayer = id
        for (const name of ["layer1Description", "layer2A", "layer2B", "layer3A", "layer3B", "workspace", "agent", "layer2", "layer3", "exploration"]) {
            await this.#interactionComponent.refreshInteractionComponent(name)
        }
    }

    #architecturePicture(filename, description, layers) {
        return '<button type="button" data-layer="' + layers[0] + '" aria-pressed="' + layers.includes(this.#selectedLayer) + '" style="display:block;width:100%;background:transparent;border:2px solid ' + (layers.includes(this.#selectedLayer) ? "#91AD00" : "transparent") + ';border-radius:8px;padding:3px;cursor:pointer">' + picture(filename, description) + '</button>'
    }

    #explorationMarkup() {
        const topics = {
            modalities: ["Interaction modalities", [["link","aiAndKuinu","AI & Kuinu"],["code","protocol","Kuinu Protocol"],["demo","agentPrompt","Semantic Discovery"]]],
            interaction: ["Interaction Components", [["link","components","Components documentation"],["code","protocol","Kuinu Protocol"],["demo","pizzaFactory","Component Orchestration"]]],
            orchestration: ["Orchestrators", [["link","components","Components documentation"],["code","protocol","Kuinu Protocol"],["demo","pizzaFactory","Component Orchestration"]]],
            api: ["APIs", [["link","components","Components documentation"],["code","protocol","Kuinu Protocol"]]],
            backend: ["Backends", [["link","aiAndKuinu","AI & Kuinu"],["code","protocol","Kuinu Protocol"]]]
        }
        const [title, links] = topics[this.#selectedLayer]
        const icons = {link: ["#E4EDE4", "→"], code: ["#E7F0F8", "&lt;/&gt;"], demo: ["#F4EFE4", "▷"]}
        return '<section style="display:grid;gap:10px;border-top:1px solid #d9ddd4;padding-top:16px"><h2 class="kuinu-page-subtitle" style="margin:0">Explore this in Kuinu</h2><p class="kuinu-page-flow" style="margin:0">' + title + '</p>' + links.map(([kind,id,label]) => '<button type="button" data-explore-target="' + id + '" style="display:flex;align-items:center;gap:8px;text-align:left;background:#fff;border:1px solid #d9ddd4;border-radius:6px;padding:10px;color:#252923;cursor:pointer"><span aria-hidden="true" style="display:grid;place-items:center;flex:0 0 28px;height:28px;border-radius:5px;background:' + icons[kind][0] + '">' + icons[kind][1] + '</span><strong>' + label + '</strong></button>').join("") + '</section>'
    }

    #styles(style) {
        return ["screen", "laptop", "mobile"].map(breakpoint => ({
            when: {breakpoint},
            style: style(breakpoint)
        }))
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: BigPicturePage.declaration.identity.id,

        UIdefinition: () => ({default: {
            shell: {
                parent: this, className: "BasicInteractionComponent",
                style: this.#styles(breakpoint => ({
                    display: "grid",
                    gridTemplateColumns: "minmax(0, 1fr)",
                    gap: breakpoint === "mobile" ? "16px" : "24px",
                    width: "100%", maxWidth: "1500px",
                    margin: "0 auto",
                    padding: breakpoint === "mobile" ? "12px 8px" : "24px 16px",
                    boxSizing: "border-box",
                    backgroundColor: "transparent",
                    minWidth: "0"
                }))
            },
            title: {
                parent: "shell", className: "FabElement",
                parameters: {tag: "h1", innerHTML: 'Kuinu Framework — The Big Picture<span aria-hidden="true" style="display:block;width:48px;height:3px;margin-top:10px;background:#91AD00"></span>'},
                style: this.#styles(breakpoint => ({
                    margin: "0", fontFamily: "var(--kuinu-page-font)", fontSize: "var(--kuinu-page-title-size)", fontWeight: "700", color: "var(--kuinu-page-heading-color)", lineHeight: "1.25",
                    minWidth: "0"
                }))
            },
            diagram: {
                parent: "shell", className: "BasicInteractionComponent",
                style: this.#styles(breakpoint => ({
                    display: "grid",
                    // Keep layer descriptions aligned with the architecture; use fluid tracks.
                    gridTemplateColumns: breakpoint === "mobile"
                        ? "minmax(0, 1fr)"
                        : "minmax(150px, 1fr) minmax(0, 3fr) minmax(160px, 1fr)",
                    gridTemplateRows: breakpoint === "mobile"
                        ? "auto auto auto auto auto auto"
                        : "auto auto auto auto auto auto",                        
                    columnGap: breakpoint === "mobile" ? "4px" : "12px",
                    rowGap: "8px",
                    padding: breakpoint === "mobile" ? "8px" : "16px", boxSizing: "border-box",
                    border: "1px solid #DFE2D8", borderRadius: "10px", backgroundColor: "#FAFAF7",
                    overflowX: "auto",
                    alignItems: "center", width: "100%", minWidth: "0"
                }))
            },
            layersHeading: {
                parent: "diagram", className: "FabElement",
                parameters: {tag: "span", innerHTML: "Architectural layers"},
                style: this.#styles(breakpoint => ({
                    display: "block", width: "100%", minWidth: "0", alignSelf: "center", fontFamily: "var(--kuinu-page-font)", fontSize: "var(--kuinu-page-subtitle-size)", fontWeight: "700", color: "var(--kuinu-page-heading-color)", ...{gridColumn: breakpoint === "mobile" ? "1" : "1", gridRow: breakpoint === "mobile" ? "1" : "1"}
                }))
            },
            architectureHeading: {
                parent: "diagram", className: "FabElement",
                parameters: {tag: "span", innerHTML: "Application architecture"},
                style: this.#styles(breakpoint => ({gridColumn: breakpoint === "mobile" ? "1" : "2", gridRow: breakpoint === "mobile" ? "5" : "1", minWidth: "0", fontFamily: "var(--kuinu-page-font)", fontSize: "var(--kuinu-page-subtitle-size)", fontWeight: "700", color: "var(--kuinu-page-heading-color)", textAlign: "center"}))
            },
            governorsHeading: {
                parent: "diagram", className: "FabElement",
                parameters: {tag: "span", innerHTML: "Governance"},
                style: this.#styles(breakpoint => ({
                    display: "block", width: "100%", minWidth: "0", alignSelf: "center", fontFamily: "var(--kuinu-page-font)", fontSize: "var(--kuinu-page-subtitle-size)", fontWeight: "700", color: "var(--kuinu-page-heading-color)", ...{gridColumn: breakpoint === "mobile" ? "1" : "3", gridRow: breakpoint === "mobile" ? "12" : "1"}
                }))
            },
            layer1Description: {
                parent: "diagram", className: "FabElement",
                parameters: {tag: "div", innerHTML: () => this.#layerButton("modalities", "Interaction modalities", "User and agent access through workspaces and agents.", "#EAE3F3")},
                events: [{event: "click", function: async event => {if (event.target.closest("button")) await this.#selectLayer("modalities")}}],
                style: this.#styles(breakpoint => ({
                    display: "block", width: "100%", minWidth: "0", alignSelf: "center", backgroundColor: "#F3F4EF", padding: "8px", boxSizing: "border-box", borderRadius: "6px", ...{gridColumn: breakpoint === "mobile" ? "1" : "1", gridRow: breakpoint === "mobile" ? "2" : "2"}
                }))
            },
            layer1Content: {
                parent: "diagram", className: "BasicInteractionComponent",
                style: this.#styles(breakpoint => ({
                    display: "grid", gridTemplateColumns: breakpoint === "mobile" ? "minmax(0,1fr)" : "repeat(2,minmax(0,1fr))",
                    gap: breakpoint === "mobile" ? "2px" : "8px",
                    gridColumn: breakpoint === "mobile" ? "1" : "2", gridRow: breakpoint === "mobile" ? "6" : "2", minWidth: "0", alignItems: "center"
                }))
            },
            workspace: {
                parent: "layer1Content", className: "FabElement",
                parameters: {tag: "span", innerHTML: () => this.#architecturePicture("BigPicture-workspaces.svg", "Workspace interaction modality", ["modalities"])},
                events: [{event: "click", function: async event => {const target = event.target.closest("[data-layer]"); if (target) await this.#selectLayer(target.dataset.layer)}}],
                style: this.#styles(() => ({
                    display: "block", gridColumn: "1", gridRow: "1", minWidth: "0", alignSelf: "center"
                }))
            },
            agent: {
                parent: "layer1Content", className: "FabElement",
                parameters: {tag: "span", innerHTML: () => this.#architecturePicture("BigPicture-agents.svg", "Agent interaction modality", ["modalities"])},
                events: [{event: "click", function: async event => {const target = event.target.closest("[data-layer]"); if (target) await this.#selectLayer(target.dataset.layer)}}],
                style: this.#styles(breakpoint => ({
                    display: "block", gridColumn: breakpoint === "mobile" ? "1" : "2", gridRow: breakpoint === "mobile" ? "2" : "1", minWidth: "0", alignSelf: "center"
                }))
            },
            governors: {
                parent: "diagram", className: "BasicInteractionComponent",
                style: this.#styles(breakpoint => ({
                    display: "grid", gridTemplateColumns: "minmax(0, 1fr)",
                    gap: breakpoint === "mobile" ? "4px" : "10px",
                    padding: "12px", backgroundColor: "#F3F4EF", borderRadius: "8px", boxSizing: "border-box", 
                    gridColumn: breakpoint === "mobile" ? "1" : "3", gridRow: breakpoint === "mobile" ? "13" : "2 / 7", minWidth: "0",
                    alignContent: "start", alignSelf: "start"
                }))
            },
            governor1: {
                parent: "governors", className: "FabElement",
                parameters: {tag: "span", innerHTML: governorDescription("Domain Model", ["Defines identities, concepts and relationships", "Governs allowed communication and authorization", "Supports consistent semantics across components", "Governs cross-domain workflows and component reuse"])},
                style: this.#styles(() => ({
                    display: "block", width: "100%", minWidth: "0", alignSelf: "center"
                }))
            },
            governor2: {
                parent: "governors", className: "FabElement",
                parameters: {tag: "span", innerHTML: governorDescription("Registry", ["Component catalogue", "Contracts and declarations", "Runtime discovery and instantiation", "Versioning and reuse across domains"])},
                style: this.#styles(() => ({
                    display: "block", width: "100%", minWidth: "0", alignSelf: "center"
                }))
            },
            exploration: {
                parent: "governors", className: "FabElement",
                parameters: {tag: "aside", innerHTML: () => this.#explorationMarkup()},
                events: [{event: "click", function: async event => {
                    const target = event.target.closest("[data-explore-target]")
                    if (target) await this.#interactionComponent.intent2Owner({type: "documentationNavigate", intent: {id: target.dataset.exploreTarget}})
                }}]
            },
            connector12: {
                parent: "diagram", className: "FabElement",
                parameters: {tag: "span", innerHTML: protocolConnector(true)},
                style: this.#styles(breakpoint => ({
                    display: "block", width: "100%", minWidth: "0", placeSelf: "center center", ...{gridColumn: breakpoint === "mobile" ? "1" : "2", gridRow: breakpoint === "mobile" ? "7" : "3"}
                }))
            },
            layer2Description: {
                parent: "diagram", className: "BasicInteractionComponent",
                style: this.#styles(breakpoint => ({
                    display: "grid", gridTemplateColumns: "minmax(0, 1fr)",
                    gap: breakpoint === "mobile" ? "2px" : "6px",
                    gridColumn: breakpoint === "mobile" ? "1" : "1", gridRow: breakpoint === "mobile" ? "3" : "4", minWidth: "0"
                }))
            },
            layer2A: {
                parent: "layer2Description", className: "FabElement",
                parameters: {tag: "div", innerHTML: () => this.#layerButton("interaction", "Interaction Components", "Composable, reusable, technology-agnostic UI components.", "#E7F0F8")},
                events: [{event: "click", function: async event => {if (event.target.closest("button")) await this.#selectLayer("interaction")}}],
                style: this.#styles(() => ({
                    display: "block", width: "100%", minWidth: "0", alignSelf: "center", backgroundColor: "#F3F4EF", padding: "8px", boxSizing: "border-box", borderRadius: "6px"
                }))
            },
            layer2B: {
                parent: "layer2Description", className: "FabElement",
                parameters: {tag: "div", innerHTML: () => this.#layerButton("orchestration", "Orchestrators", "Deterministic workflows, business rules and coordination.", "#F4EFE4")},
                events: [{event: "click", function: async event => {if (event.target.closest("button")) await this.#selectLayer("orchestration")}}],
                style: this.#styles(() => ({
                    display: "block", width: "100%", minWidth: "0", alignSelf: "center", backgroundColor: "#F3F4EF", padding: "8px", boxSizing: "border-box", borderRadius: "6px"
                }))
            },
            layer2: {
                parent: "diagram", className: "FabElement",
                parameters: {tag: "span", innerHTML: () => this.#architecturePicture("BigPicture-interaction.svg", "Interaction Components", ["interaction"]) + this.#architecturePicture("BigPicture-orchestration.svg", "Orchestrators", ["orchestration"])},
                events: [{event: "click", function: async event => {const target = event.target.closest("[data-layer]"); if (target) await this.#selectLayer(target.dataset.layer)}}],
                style: this.#styles(breakpoint => ({
                    display: "block", width: "100%", minWidth: "0", alignSelf: "center", ...{gridColumn: breakpoint === "mobile" ? "1" : "2", gridRow: breakpoint === "mobile" ? "8" : "4"}
                }))
            },
            connector23: {
                parent: "diagram", className: "FabElement",
                parameters: {tag: "span", innerHTML: protocolConnector()},
                style: this.#styles(breakpoint => ({
                    display: "block", width: "100%", height: "fit-content", minWidth: "0", placeSelf: "center center", ...{gridColumn: breakpoint === "mobile" ? "1" : "2", gridRow: breakpoint === "mobile" ? "9" : "5"}
                }))
            },
            layer3Description: {
                parent: "diagram", className: "BasicInteractionComponent",
                style: this.#styles(breakpoint => ({
                    display: "grid", gridTemplateColumns: "minmax(0, 1fr)",
                    gap: breakpoint === "mobile" ? "2px" : "6px",
                    gridColumn: breakpoint === "mobile" ? "1" : "1", gridRow: breakpoint === "mobile" ? "4" : "6", minWidth: "0"
                }))
            },
            layer3A: {
                parent: "layer3Description", className: "FabElement",
                parameters: {tag: "div", innerHTML: () => this.#layerButton("api", "APIs", "Integration with external systems and services.", "#E5E5E5")},
                events: [{event: "click", function: async event => {if (event.target.closest("button")) await this.#selectLayer("api")}}],
                style: this.#styles(() => ({
                    display: "block", width: "100%", minWidth: "0", alignSelf: "center", backgroundColor: "#F3F4EF", padding: "8px", boxSizing: "border-box", borderRadius: "6px"
                }))
            },
            layer3B: {
                parent: "layer3Description", className: "FabElement",
                parameters: {tag: "div", innerHTML: () => this.#layerButton("backend", "Backends", "Technology-agnostic external systems, databases, LLMs and services.", "#EAE3F3")},
                events: [{event: "click", function: async event => {if (event.target.closest("button")) await this.#selectLayer("backend")}}],
                style: this.#styles(() => ({
                    display: "block", width: "100%", minWidth: "0", alignSelf: "center", backgroundColor: "#F3F4EF", padding: "8px", boxSizing: "border-box", borderRadius: "6px"
                }))
            },
            layer3: {
                parent: "diagram", className: "FabElement",
                parameters: {tag: "span", innerHTML: () => this.#architecturePicture("BigPicture-api.svg", "APIs", ["api"]) + this.#architecturePicture("BigPicture-backend.svg", "Backends", ["backend"])},
                events: [{event: "click", function: async event => {const target = event.target.closest("[data-layer]"); if (target) await this.#selectLayer(target.dataset.layer)}}],
                style: this.#styles(breakpoint => ({
                    display: "block", width: "100%", minWidth: "0", alignSelf: "center", ...{gridColumn: breakpoint === "mobile" ? "1" : "2", gridRow: breakpoint === "mobile" ? "10" : "6"}
                }))
            }
        }})
    })
}
