import { InteractionComponent } from "kuinu/InteractionComponent.js"

const landingResources = new URL("../../landingPage/resources/", import.meta.url)

// Each source remains an independent, transparent image with its intrinsic aspect ratio.
function picture(filename, description) {
    const source = new URL(filename, landingResources)
    return '<img src="' + source.href + '" alt="' + description + '" style="display:block;width:100%;height:auto;">'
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
            intentContract: {inbound: {}, outbound: {}},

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
                        ? "minmax(110px, 1fr) minmax(260px, 3fr) minmax(120px, 1fr)"
                        : "minmax(150px, 1fr) minmax(0, 3fr) minmax(160px, 1fr)",
                    gridTemplateRows: breakpoint === "mobile"
                        ? "auto auto auto auto auto auto"
                        : "auto auto auto auto auto auto",                        
                    columnGap: breakpoint === "mobile" ? "4px" : "12px",
                    rowGap: "12px",
                    padding: breakpoint === "mobile" ? "8px" : "16px", boxSizing: "border-box",
                    border: "1px solid #DFE2D8", borderRadius: "10px", backgroundColor: "#FAFAF7",
                    overflowX: "auto",
                    alignItems: "center", width: "100%", minWidth: "0"
                }))
            },
            layersHeading: {
                parent: "diagram", className: "FabElement",
                parameters: {tag: "span", innerHTML: "Architectural layers"},
                style: this.#styles(() => ({
                    display: "block", width: "100%", minWidth: "0", alignSelf: "center", fontFamily: "var(--kuinu-page-font)", fontSize: "var(--kuinu-page-subtitle-size)", fontWeight: "700", color: "var(--kuinu-page-heading-color)", ...{gridColumn: "1", gridRow: "1"}
                }))
            },
            architectureHeading: {
                parent: "diagram", className: "FabElement",
                parameters: {tag: "span", innerHTML: "Application architecture"},
                style: this.#styles(() => ({gridColumn: "2", gridRow: "1", minWidth: "0", fontFamily: "var(--kuinu-page-font)", fontSize: "var(--kuinu-page-subtitle-size)", fontWeight: "700", color: "var(--kuinu-page-heading-color)", textAlign: "center"}))
            },
            governorsHeading: {
                parent: "diagram", className: "FabElement",
                parameters: {tag: "span", innerHTML: "Governance"},
                style: this.#styles(() => ({
                    display: "block", width: "100%", minWidth: "0", alignSelf: "center", fontFamily: "var(--kuinu-page-font)", fontSize: "var(--kuinu-page-subtitle-size)", fontWeight: "700", color: "var(--kuinu-page-heading-color)", ...{gridColumn: "3", gridRow: "1"}
                }))
            },
            layer1Description: {
                parent: "diagram", className: "FabElement",
                parameters: {tag: "span", innerHTML: layerDescription("Interaction modalities", "User and agent access through workspaces and agents.", "#EAE3F3")},
                style: this.#styles(() => ({
                    display: "block", width: "100%", minWidth: "0", alignSelf: "center", backgroundColor: "#F3F4EF", padding: "8px", boxSizing: "border-box", borderRadius: "6px", ...{gridColumn: "1", gridRow: "2"}
                }))
            },
            layer1Content: {
                parent: "diagram", className: "BasicInteractionComponent",
                style: this.#styles(breakpoint => ({
                    display: "grid", gridTemplateColumns: "auto auto",
                    gap: breakpoint === "mobile" ? "2px" : "8px",
                    gridColumn: "2", gridRow: "2", minWidth: "0", alignItems: "center"
                }))
            },
            workspace: {
                parent: "layer1Content", className: "FabElement",
                parameters: {tag: "span", innerHTML: picture("Layer1_workspace.png", "Workspace interaction modality")},
                style: this.#styles(() => ({
                    display: "block", gridColumn: "1", gridRow: "1", minWidth: "0", alignSelf: "center"
                }))
            },
            agent: {
                parent: "layer1Content", className: "FabElement",
                parameters: {tag: "span", innerHTML: picture("Layer1_agent.png", "Agent interaction modality")},
                style: this.#styles(() => ({
                    display: "block", gridColumn: "2", gridRow: "1", minWidth: "0", alignSelf: "center"
                }))
            },
            governors: {
                parent: "diagram", className: "BasicInteractionComponent",
                style: this.#styles(breakpoint => ({
                    display: "grid", gridTemplateColumns: "minmax(0, 1fr)",
                    gap: breakpoint === "mobile" ? "4px" : "10px",
                    padding: "12px", backgroundColor: "#F3F4EF", borderRadius: "8px", boxSizing: "border-box", 
                    gridColumn: "3", gridRow: "2 / 7", minWidth: "0",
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
            connector12: {
                parent: "diagram", className: "FabElement",
                parameters: {tag: "span", innerHTML: picture("Layer1-2connect.png", "Connection between layers one and two")},
                style: this.#styles(() => ({
                    display: "block", width: "56%", minWidth: "0", placeSelf: "center center", ...{gridColumn: "2", gridRow: "3"}
                }))
            },
            layer2Description: {
                parent: "diagram", className: "BasicInteractionComponent",
                style: this.#styles(breakpoint => ({
                    display: "grid", gridTemplateColumns: "minmax(0, 1fr)",
                    gap: breakpoint === "mobile" ? "2px" : "6px",
                    gridColumn: "1", gridRow: "4", minWidth: "0"
                }))
            },
            layer2A: {
                parent: "layer2Description", className: "FabElement",
                parameters: {tag: "span", innerHTML: layerDescription("Interaction Components", "Composable, reusable, technology-agnostic UI components.", "#E7F0F8")},
                style: this.#styles(() => ({
                    display: "block", width: "100%", minWidth: "0", alignSelf: "center", backgroundColor: "#F3F4EF", padding: "8px", boxSizing: "border-box", borderRadius: "6px"
                }))
            },
            layer2B: {
                parent: "layer2Description", className: "FabElement",
                parameters: {tag: "span", innerHTML: layerDescription("Orchestrators", "Deterministic workflows, business rules and coordination.", "#F4EFE4")},
                style: this.#styles(() => ({
                    display: "block", width: "100%", minWidth: "0", alignSelf: "center", backgroundColor: "#F3F4EF", padding: "8px", boxSizing: "border-box", borderRadius: "6px"
                }))
            },
            layer2: {
                parent: "diagram", className: "FabElement",
                parameters: {tag: "span", innerHTML: picture("Layer2.png", "Interaction Components and Orchestrators architecture")},
                style: this.#styles(() => ({
                    display: "block", width: "100%", minWidth: "0", alignSelf: "center", ...{gridColumn: "2", gridRow: "4"}
                }))
            },
            connector23: {
                parent: "diagram", className: "FabElement",
                parameters: {tag: "span", innerHTML: picture("Layer2-3connect.png", "Connection between layers two and three")},
                style: this.#styles(() => ({
                    display: "block", width: "45%", height: "fit-content", minWidth: "0", placeSelf: "center center", ...{gridColumn: "2", gridRow: "5"}
                }))
            },
            layer3Description: {
                parent: "diagram", className: "BasicInteractionComponent",
                style: this.#styles(breakpoint => ({
                    display: "grid", gridTemplateColumns: "minmax(0, 1fr)",
                    gap: breakpoint === "mobile" ? "2px" : "6px",
                    gridColumn: "1", gridRow: "6", minWidth: "0"
                }))
            },
            layer3A: {
                parent: "layer3Description", className: "FabElement",
                parameters: {tag: "span", innerHTML: layerDescription("APIs", "Integration with external systems and services.", "#E5E5E5")},
                style: this.#styles(() => ({
                    display: "block", width: "100%", minWidth: "0", alignSelf: "center", backgroundColor: "#F3F4EF", padding: "8px", boxSizing: "border-box", borderRadius: "6px"
                }))
            },
            layer3B: {
                parent: "layer3Description", className: "FabElement",
                parameters: {tag: "span", innerHTML: layerDescription("Backends", "Technology-agnostic external systems, databases, LLMs and services.", "#EAE3F3")},
                style: this.#styles(() => ({
                    display: "block", width: "100%", minWidth: "0", alignSelf: "center", backgroundColor: "#F3F4EF", padding: "8px", boxSizing: "border-box", borderRadius: "6px"
                }))
            },
            layer3: {
                parent: "diagram", className: "FabElement",
                parameters: {tag: "span", innerHTML: picture("Layer3.png", "APIs and technology-agnostic backends")},
                style: this.#styles(() => ({
                    display: "block", width: "100%", minWidth: "0", alignSelf: "center", ...{gridColumn: "2", gridRow: "6"}
                }))
            }
        }})
    })
}
