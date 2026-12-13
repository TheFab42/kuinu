import { InteractionComponent } from "kuinu/InteractionComponent.js"

const landingResources = new URL("../resources/", import.meta.url)
const coreResources = new URL("../../../../kuinuCore/resources/", import.meta.url)

// Keep the image intrinsic proportions; each FabElement supplies its own image tag.
function picture(source, description) {
    return '<img src="' + source.href + '" alt="' + description + '" style="display:block;width:100%;height:auto;">'
}

export class LandingPage extends InteractionComponent {
    static declaration = {
        identity: {
            id: "LandingPage",
            name: "Landing Page",
            type: "InteractionComponent"
        },

        semantics: {
            "purpose": "Introduce Kuinu through its architecture and visual identity",
            "description": "Presents the framework introduction, five architectural principles and Kuinu pizza imagery in a responsive layout.",
            "userGoal": "Understand the framework at a glance.",
            "concepts": [
                "kuinu.webPage.landingPage:frameworkIntroduction",
                "kuinu.webPage.landingPage:architecturePrinciple"
            ]
        },

        layer: {
            intentContract: {inbound: {}, outbound: {}},

            intentMapping: ({
                inbound: {}
            }),

            dataModel: ({}),

            stateMachine: ({
                defaultState: "Default",
                rules: {Default: {definition: {id: 0, priority: 0}, actions: {}}}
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
        layer: LandingPage.declaration.identity.id,

        UIdefinition: () => ({default: {
            shell: {
                parent: this, className: "BasicInteractionComponent",
                style: this.#styles(breakpoint => ({
                    display: "grid",
                    gridTemplateColumns: "minmax(0, 1fr)",
                    gap: breakpoint === "mobile" ? "24px" : "40px",
                    width: "100%", maxWidth: "1500px",
                    margin: "0 auto",
                    padding: breakpoint === "mobile" ? "16px" : "32px",
                    boxSizing: "border-box",
                    backgroundColor: "transparent",
                    minWidth: "0"
                }))
            },
            header: {
                parent: "shell", className: "BasicInteractionComponent",
                style: this.#styles(breakpoint => ({
                    display: "grid", gridTemplateColumns: "minmax(0, 1fr)",
                    gap: breakpoint === "mobile" ? "8px" : "14px",
                    justifyItems: "center", textAlign: "center", minWidth: "0"
                }))
            },
            logo: {
                parent: "header", className: "FabElement",
                parameters: {tag: "span", innerHTML: picture(
                    new URL("kuinuFullLight.png", coreResources), "kuinu."
                )},
                style: this.#styles(breakpoint => ({
                    display: "block",
                    width: breakpoint === "mobile" ? "min(65%, 260px)" : "min(52%, 430px)",
                    maxWidth: "100%",
                    minWidth: "0"
                }))
            },
            subtitle: {
                parent: "header", className: "FabElement",
                parameters: {tag: "p", innerHTML: "A contract-driven, composable framework for deterministic, AI ready applications"},
                style: this.#styles(breakpoint => ({
                    display: "block", margin: "0",
                    fontSize: breakpoint === "mobile" ? "16px" : "20px",
                    lineHeight: "1.45", color: "#252923",
                    maxWidth: "900px", minWidth: "0"
                }))
            },
            introduction: {
                parent: "shell", className: "BasicInteractionComponent",
                style: this.#styles(breakpoint => ({
                    display: "grid",
                    gridTemplateColumns: breakpoint === "mobile"
                        ? "minmax(0, 1fr)"
                        : "minmax(0, 35fr) minmax(0, 65fr)",
                    alignItems: "center",
                    gap: breakpoint === "mobile" ? "20px" : "24px",
                    width: "100%", minWidth: "0"
                }))
            },
            introductionBox: {
                parent: "introduction", className: "FabElement",
                parameters: {tag: "span", innerHTML: picture(
                    new URL("kuinuLandingpageBox.png", landingResources),
                    "What is Kuinu? A concise introduction"
                )},
                style: this.#styles(() => ({display: "block", width: "93%", minWidth: "0", justifySelf: "center"}))
            },
            pentagon: {
                parent: "introduction", className: "FabElement",
                parameters: {tag: "span", innerHTML: picture(
                    new URL("kuinuLandingpagePentagon.png", landingResources),
                    "Five principles of the Kuinu framework"
                )},
                style: this.#styles(() => ({display: "block", width: "100%", minWidth: "0"}))
            },
            pizzaScene: {
                parent: "shell", className: "BasicInteractionComponent",
                style: this.#styles(breakpoint => ({
                    display: "grid",
                    gridTemplateColumns: "minmax(0, 1fr) minmax(0, 0.2fr) minmax(0, 1fr)",
                    gap: breakpoint === "mobile" ? "8px" : "24px",
                    width: "100%", alignItems: "center", minWidth: "0"
                }))
            },
            kuinuLeft: {
                parent: "pizzaScene", className: "FabElement",
                parameters: {tag: "span", innerHTML: picture(
                    new URL("kuinuLandingpageKuinu1.png", landingResources), "Kuinu looking toward the pizza"
                )},
                style: this.#styles(() => ({display: "block", width: "25%", minWidth: "0", justifySelf: "center"}))
            },
            pizza: {
                parent: "pizzaScene", className: "FabElement",
                parameters: {tag: "span", innerHTML: picture(
                    new URL("kuinuLandingpagePizza.png", landingResources), "A slice of pizza"
                )},
                style: this.#styles(() => ({display: "block", width: "100%", minWidth: "0"}))
            },
            kuinuRight: {
                parent: "pizzaScene", className: "FabElement",
                parameters: {tag: "span", innerHTML: picture(
                    new URL("kuinuLandingpageKuinu2.png", landingResources), "Kuinu looking toward the pizza"
                )},
                style: this.#styles(() => ({display: "block", width: "25%", minWidth: "0", justifySelf: "center"}))
            }
        }})
    })
}
