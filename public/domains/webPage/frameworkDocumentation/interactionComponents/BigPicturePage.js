import { InteractionComponent } from "kuinu/InteractionComponent.js"

const landingResources = new URL("../../landingPage/resources/", import.meta.url)

// Each source remains an independent, transparent image with its intrinsic aspect ratio.
function picture(filename, description) {
    const source = new URL(filename, landingResources)
    return '<img src="' + source.href + '" alt="' + description + '" style="display:block;width:100%;height:auto;">'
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
                    gap: breakpoint === "mobile" ? "20px" : "30px",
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
                parameters: {tag: "h1", innerHTML: "Kuinu Framework - the Big Picture"},
                style: this.#styles(breakpoint => ({
                    margin: "0", fontFamily: "var(--kuinu-page-font)", fontSize: "var(--kuinu-page-title-size)", fontWeight: "700", color: "var(--kuinu-page-heading-color)", lineHeight: "1.25",
                    minWidth: "0"
                }))
            },
            diagram: {
                parent: "shell", className: "BasicInteractionComponent",
                style: this.#styles(breakpoint => ({
                    display: "grid",
                    // The first column is part of each aligned layer, not a detached sidebar.
                    gridTemplateColumns: breakpoint === "mobile"
                        ? "auto 750px auto"
                        : "auto 750px auto",
                    gridTemplateRows: breakpoint === "mobile"
                        ? "auto auto 75px auto 60px auto"
                        : "auto auto 75px auto 60px auto",                        
                    columnGap: breakpoint === "mobile" ? "4px" : "12px",
                    rowGap: breakpoint === "mobile" ? "0px" : "0px",
                    alignItems: "center", width: "100%", minWidth: "0"
                }))
            },
            layersHeading: {
                parent: "diagram", className: "FabElement",
                parameters: {tag: "span", innerHTML: picture("SidebarLeftLayers.png", "Layers")},
                style: this.#styles(() => ({
                    display: "block", width: "40%", minWidth: "0", alignSelf: "center", ...{gridColumn: "1", gridRow: "1"}
                }))
            },
            architectureHeading: {
                parent: "diagram", className: "FabElement",
                parameters: {tag: "span", innerHTML: ""},
                style: this.#styles(() => ({gridColumn: "2", gridRow: "1", minWidth: "0"}))
            },
            governorsHeading: {
                parent: "diagram", className: "FabElement",
                parameters: {tag: "span", innerHTML: picture("SidebarRightGovernors.png", "Governors")},
                style: this.#styles(() => ({
                    display: "block", marginLeft: "40px", width: "40%", minWidth: "0", alignSelf: "center", ...{gridColumn: "3", gridRow: "1"}
                }))
            },
            layer1Description: {
                parent: "diagram", className: "FabElement",
                parameters: {tag: "span", innerHTML: picture("SidebarLayer1.png", "Interaction modalities")},
                style: this.#styles(() => ({
                    display: "block", width: "80%", minWidth: "0", alignSelf: "center", ...{gridColumn: "1", gridRow: "2"}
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
                    marginLeft: "40px", 
                    gridColumn: "3", gridRow: "2 / 7", minWidth: "0",
                    alignContent: "start", alignSelf: "start"
                }))
            },
            governor1: {
                parent: "governors", className: "FabElement",
                parameters: {tag: "span", innerHTML: picture("SidebarRight1.png", "Domain Model governor")},
                style: this.#styles(() => ({
                    display: "block", width: "100%", minWidth: "0", alignSelf: "center"
                }))
            },
            governor2: {
                parent: "governors", className: "FabElement",
                parameters: {tag: "span", innerHTML: picture("SidebarRight2.png", "Protocol governor")},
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
                parameters: {tag: "span", innerHTML: picture("SidebarLayer2A.png", "Interaction Components")},
                style: this.#styles(() => ({
                    display: "block", width: "80%", minWidth: "0", alignSelf: "center"
                }))
            },
            layer2B: {
                parent: "layer2Description", className: "FabElement",
                parameters: {tag: "span", innerHTML: picture("SidebarLayer2B.png", "Orchestrators")},
                style: this.#styles(() => ({
                    display: "block", width: "80%", minWidth: "0", alignSelf: "center"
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
                    display: "block", width: "45%", heigth: "fit-content", minWidth: "0", placeSelf: "center center", ...{gridColumn: "2", gridRow: "5"}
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
                parameters: {tag: "span", innerHTML: picture("SidebarLayer3A.png", "APIs")},
                style: this.#styles(() => ({
                    display: "block", width: "80%", minWidth: "0", alignSelf: "center"
                }))
            },
            layer3B: {
                parent: "layer3Description", className: "FabElement",
                parameters: {tag: "span", innerHTML: picture("SidebarLayer3B.png", "Backends")},
                style: this.#styles(() => ({
                    display: "block", width: "80%", minWidth: "0", alignSelf: "center"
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
