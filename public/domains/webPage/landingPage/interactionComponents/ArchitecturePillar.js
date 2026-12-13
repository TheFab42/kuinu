import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class ArchitecturePillar extends InteractionComponent {
    static declaration = {
        identity: {
            id: "ArchitecturePillar",
            name: "Architecture Pillar",
            type: "InteractionComponent"
        },

        semantics: {
            "purpose": "Present an architectural principle with a sketch and annotation",
            "description": "Displays a bound title, illustration and annotation and reports sketch selection to the configured ancestor.",
            "concepts": [
                "kuinu.webPage.landingPage:architecturePrinciple"
            ]
        },

        layer: {
            dataContract: {
                input: {
                    value: {},
                    binding: {
                        title: {dataType: "string"},
                        illustration: {dataType: "string"},
                        annotation: {dataType: "string"},
                        clickRecipient: {dataType: "object"}
                    },
                    callback: {}
                }},

            intentContract: {
                inbound: {},
                outbound: {
                    clicked: {semantics: "Report selection of the illustrated architecture principle."}
                }
            },

            dataModel: {
                title: {resolve: [{method: "binding", source: "title"}]},
                illustration: {resolve: [{method: "binding", source: "illustration"}]},
                annotation: {resolve: [{method: "binding", source: "annotation"}]},
                clickRecipient: {resolve: [{method: "binding", source: "clickRecipient"}]}
            },

            stateMachine: ({
                defaultState: "Default",

                rules: {
                    Default: {definition: {id: 0, priority: 0}, actions: {}}
                }
            })
        }
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: ArchitecturePillar.declaration.identity.id,

        UIdefinition: () => ({default: {
            innerShell: {parent: this, className: "BasicInteractionComponent",
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {
                    display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "8px", margin: "8px", minWidth: "0"
                }}))},
            sketch: {parent: "innerShell", className: "FabElement", parameters: {tag: "button"},
                events: [{event: "click", function: async () => await this.#interactionComponent.sendIntent({
                    ancestor: await this.#interactionComponent.data("clickRecipient"), intentType: "clicked", intent: {id: this.id}, async: false
                })}],
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {
                    display: "block", width: "100%", height: breakpoint === "mobile" ? "100px" : "120px",
                    backgroundColor: "#fafaf5", backgroundImage: async () => 'url("' + (await this.#interactionComponent.data("illustration")) + '")',
                    backgroundSize: "auto 80%", backgroundPosition: "center", backgroundRepeat: "no-repeat",
                    border: "2px solid #252923", borderRadius: "12px 20px 14px 18px / 18px 12px 20px 14px",
                    boxShadow: "3px 4px 0 #C7F000", cursor: "pointer"
                }}))},
            title: {parent: "innerShell", className: "FabElement", parameters: {tag: "span", innerHTML: async () => this.#escape(await this.#interactionComponent.data("title"))},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {
                    display: "block", textAlign: "center", fontSize: breakpoint === "mobile" ? "19px" : "21px",
                    fontWeight: "bold", color: "#252923", borderBottom: "3px solid #C7F000", justifySelf: "center"
                }}))},
            annotation: {parent: "innerShell", className: "FabElement", parameters: {tag: "span", innerHTML: async () => this.#escape(await this.#interactionComponent.data("annotation"))},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {
                    display: "block", fontFamily: "'Bradley Hand', 'Segoe Print', cursive", fontSize: "16px",
                    lineHeight: "1.4", color: "#515b39", textAlign: "center", padding: "4px"
                }}))}
        }})
    })

    #escape(value) {
        return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    }
}
