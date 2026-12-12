import { InteractionComponent } from "kuinu/InteractionComponent.js"

const landingResources = new URL("../resources/", import.meta.url)

// Each source remains an independent, transparent image with its intrinsic aspect ratio.
function picture(filename, description) {
    const source = new URL(filename, landingResources)
    return '<img src="' + source.href + '" alt="' + description + '" style="display:block;width:100%;height:auto;">'
}

export class BigPicturePage extends InteractionComponent {
    static declaration = {
        layer: "BigPicturePage",
        semantics: {purpose: "Present the Kuinu framework architecture overview"},
        intentContract: {inbound: {}, outbound: {}}
    }

    #styles(style) {
        return ["screen", "laptop", "mobile"].map(breakpoint => ({
            when: {breakpoint},
            style: style(breakpoint)
        }))
    }

    #image(parent, filename, description, overrides = {}) {
        return {
            parent,
            className: "FabElement",
            parameters: {tag: "span", innerHTML: picture(filename, description)},
            style: this.#styles(() => ({
                display: "block", width: "100%", minWidth: "0",
                alignSelf: "center", ...overrides
            }))
        }
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: BigPicturePage.declaration.layer,
        intentMapping: () => ({inbound: {}}),
        dataModel: () => ({}),
        stateMachine: () => ({defaultState: "Default", rules: {Default: {definition: {id: 0, priority: -1}, actions: {}}}}),
        UIdefinition: () => ({default: {
            shell: {
                parent: this, className: "BasicInteractionComponent",
                style: this.#styles(breakpoint => ({
                    display: "grid",
                    gridTemplateColumns: "minmax(0, 1fr)",
                    gap: breakpoint === "mobile" ? "14px" : "24px",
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
                    margin: "0", fontSize: breakpoint === "mobile" ? "24px" : "30px",
                    fontWeight: "bold", color: "#252923", lineHeight: "1.25",
                    minWidth: "0"
                }))
            },
            diagram: {
                parent: "shell", className: "BasicInteractionComponent",
                style: this.#styles(breakpoint => ({
                    display: "grid",
                    // The first column is part of each aligned layer, not a detached sidebar.
                    gridTemplateColumns: breakpoint === "mobile"
                        ? "minmax(0, 30fr) minmax(0, 42fr) minmax(0, 28fr)"
                        : "minmax(0, 30fr) minmax(0, 40fr) minmax(0, 30fr)",
                    columnGap: breakpoint === "mobile" ? "4px" : "12px",
                    rowGap: breakpoint === "mobile" ? "4px" : "10px",
                    alignItems: "center", width: "100%", minWidth: "0"
                }))
            },
            layersHeading: this.#image("diagram", "SidebarLeftLayers.png", "Layers", {gridColumn: "1", gridRow: "1"}),
            architectureHeading: {
                parent: "diagram", className: "FabElement",
                parameters: {tag: "span", innerHTML: ""},
                style: this.#styles(() => ({gridColumn: "2", gridRow: "1", minWidth: "0"}))
            },
            governorsHeading: this.#image("diagram", "SidebarRightGovernors.png", "Governors", {gridColumn: "3", gridRow: "1"}),
            layer1Description: this.#image("diagram", "SidebarLayer1.png", "Interaction modalities", {gridColumn: "1", gridRow: "2"}),
            layer1Content: {
                parent: "diagram", className: "BasicInteractionComponent",
                style: this.#styles(breakpoint => ({
                    display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)",
                    gap: breakpoint === "mobile" ? "2px" : "8px",
                    gridColumn: "2", gridRow: "2", minWidth: "0", alignItems: "center"
                }))
            },
            workspace: this.#image("layer1Content", "Layer1_workspace.png", "Workspace interaction modality"),
            agent: this.#image("layer1Content", "Layer1_agent.png", "Agent interaction modality"),
            governors: {
                parent: "diagram", className: "BasicInteractionComponent",
                style: this.#styles(breakpoint => ({
                    display: "grid", gridTemplateColumns: "minmax(0, 1fr)",
                    gap: breakpoint === "mobile" ? "4px" : "10px",
                    gridColumn: "3", gridRow: "2 / 7", minWidth: "0",
                    alignContent: "start", alignSelf: "start"
                }))
            },
            governor1: this.#image("governors", "SidebarRight1.png", "Domain Model governor"),
            governor2: this.#image("governors", "SidebarRight2.png", "Protocol governor"),
            connector12: this.#image("diagram", "Layer1-2connect.png", "Connection between layers one and two", {gridColumn: "2", gridRow: "3"}),
            layer2Description: {
                parent: "diagram", className: "BasicInteractionComponent",
                style: this.#styles(breakpoint => ({
                    display: "grid", gridTemplateColumns: "minmax(0, 1fr)",
                    gap: breakpoint === "mobile" ? "2px" : "6px",
                    gridColumn: "1", gridRow: "4", minWidth: "0"
                }))
            },
            layer2A: this.#image("layer2Description", "SidebarLayer2A.png", "Interaction Components"),
            layer2B: this.#image("layer2Description", "SidebarLayer2B.png", "Orchestrators"),
            layer2: this.#image("diagram", "Layer2.png", "Interaction Components and Orchestrators architecture", {gridColumn: "2", gridRow: "4"}),
            connector23: this.#image("diagram", "Layer2-3connect.png", "Connection between layers two and three", {gridColumn: "2", gridRow: "5"}),
            layer3Description: {
                parent: "diagram", className: "BasicInteractionComponent",
                style: this.#styles(breakpoint => ({
                    display: "grid", gridTemplateColumns: "minmax(0, 1fr)",
                    gap: breakpoint === "mobile" ? "2px" : "6px",
                    gridColumn: "1", gridRow: "6", minWidth: "0"
                }))
            },
            layer3A: this.#image("layer3Description", "SidebarLayer3A.png", "APIs"),
            layer3B: this.#image("layer3Description", "SidebarLayer3B.png", "Backends"),
            layer3: this.#image("diagram", "Layer3.png", "APIs and technology-agnostic backends", {gridColumn: "2", gridRow: "6"})
        }})
    })
}
