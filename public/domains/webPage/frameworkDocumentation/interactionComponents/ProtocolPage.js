import { InteractionComponent } from "kuinu/InteractionComponent.js"

const participantsURL = new URL("../../../../kuinuCore/resources/kuinuProtocol_Boxes.png", import.meta.url)
const structureURL = new URL("../../../../kuinuCore/resources/kuinuProtocolNew2.png", import.meta.url)

export class ProtocolPage extends InteractionComponent {
    static declaration = {
        identity: {
            id: "ProtocolPage",
            name: "Protocol Page",
            type: "InteractionComponent"
        },

        semantics: {description: "Presents the current Kuinu Protocol architecture alongside an interactive reader for authentic component playbooks.", purpose: "Explain the shared protocol language and inspect declarative and executable protocol examples"},
        relations: {represents: ["kuinu.webPage.frameworkDocumentation:kuinuProtocol"]},

        layer: {
            ownership: {children: ["kuinu.webPage.frameworkDocumentation.ProtocolReaderIC"]},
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

    #interactionComponent = this.defineInteractionComponent({
        layer: ProtocolPage.declaration.identity.id,

        UIdefinition: () => ({default: {
            shell: {
                parent: this,
                className: "BasicInteractionComponent",
                style: [
                    {when: {breakpoint: "screen"}, style: {display: "grid", gridTemplateColumns: "minmax(0,1fr) fit-content(60%)", alignItems: "start", gap: "32px", width: "100%", maxWidth: "1600px", margin: "0 auto", padding: "24px", boxSizing: "border-box"}},
                    {when: {breakpoint: "laptop"}, style: {display: "grid", gridTemplateColumns: "minmax(0,1fr) fit-content(60%)", alignItems: "start", gap: "20px", width: "100%", margin: "0 auto", padding: "16px", boxSizing: "border-box"}},
                    {when: {breakpoint: "mobile"}, style: {display: "grid", gridTemplateColumns: "minmax(0,1fr)", alignItems: "start", gap: "24px", width: "100%", padding: "12px", boxSizing: "border-box"}}
                ]
            },
            narrative: {
                parent: "shell",
                className: "BasicInteractionComponent",
                style: [{when: {}, style: {display: "grid", gap: "28px", minWidth: "0", color: "#252923"}}]
            },
            title: {
                parent: "narrative",
                className: "FabElement",
                parameters: {tag: "h1", innerHTML: 'The kuinu<span style="color:#91AD00;font:inherit">.</span> Protocol<span class="kuinu-title-accent" aria-hidden="true"></span>'},
                style: [{when: {}, style: {margin: "0", fontFamily: "var(--kuinu-page-font)", fontSize: "var(--kuinu-page-title-size)", fontWeight: "700", color: "var(--kuinu-page-heading-color)", lineHeight: "1.1", letterSpacing: "-0.02em"}}]
            },
            introduction: {
                parent: "narrative",
                className: "BasicInteractionComponent",
                style: [{when: {}, style: {display: "grid", gap: "12px", maxWidth: "760px"}}]
            },
            headline: {
                parent: "introduction",
                className: "FabElement",
                parameters: {tag: "h2", innerHTML: "Different actors. One shared language."},
                style: [{when: {}, style: {margin: "0", fontFamily: "var(--kuinu-page-font)", fontSize: "var(--kuinu-page-subtitle-size)", fontWeight: "700", color: "var(--kuinu-page-heading-color)", lineHeight: "1.2", letterSpacing: "-0.01em"}}]
            },
            introStatement: {
                parent: "introduction",
                className: "FabElement",
                parameters: {tag: "p", innerHTML: "Explicit declarations describe identity, knowledge, capabilities, relationships and behavior — understandable by humans, interpretable by AI and deterministically fulfilled by the framework."},
                style: [{when: {}, style: {margin: "0", fontFamily: "var(--kuinu-page-font)", fontSize: "var(--kuinu-page-flow-size)", color: "var(--kuinu-page-flow-color)", lineHeight: "1.65"}}]
            },
            participants: {
                parent: "narrative",
                className: "FabElement",
                parameters: {tag: "span", innerHTML: '<img src="' + participantsURL.href + '" alt="Human and AI Agent actors share the Kuinu Protocol language with Orchestrator, InteractionComponent, Workspace and API roles" style="display:block;width:100%;height:auto;">'},
                style: [{when: {}, style: {display: "block", width: "100%", minWidth: "0"}}]
            },
            structureSection: {
                parent: "narrative",
                className: "BasicInteractionComponent",
                style: [{when: {}, style: {display: "grid", gap: "18px", minWidth: "0"}}]
            },
            structureHeadline: {
                parent: "structureSection",
                className: "FabElement",
                parameters: {tag: "h2", innerHTML: "One protocol. Two complementary aspects."},
                style: [{when: {}, style: {margin: "0", fontFamily: "var(--kuinu-page-font)", fontSize: "var(--kuinu-page-subtitle-size)", fontWeight: "700", color: "var(--kuinu-page-heading-color)", lineHeight: "1.25"}}]
            },
            structureImage: {
                parent: "structureSection",
                className: "FabElement",
                parameters: {tag: "span", innerHTML: '<img src="' + structureURL.href + '" alt="Declarative knowledge and executable fulfillment are complementary aspects of the Kuinu Protocol" style="display:block;width:100%;height:auto;">'},
                style: [{when: {}, style: {display: "block", width: "100%", minWidth: "0"}}]
            },
            structurePrinciple: {
                parent: "structureSection",
                className: "FabElement",
                parameters: {tag: "p", innerHTML: "<strong>Discoverable before instantiation. Fulfilled at runtime.</strong><br>Not every component requires every protocol section."},
                style: [{when: {}, style: {margin: "0", fontFamily: "var(--kuinu-page-font)", fontSize: "var(--kuinu-page-flow-size)", color: "var(--kuinu-page-flow-color)", lineHeight: "1.6"}}]
            },
            guarantees: {
                parent: "narrative",
                className: "FabElement",
                parameters: {tag: "section", innerHTML: "<h2 style=\"margin:0 0 10px;font-family:var(--kuinu-page-font);font-size:var(--kuinu-page-subtitle-size);font-weight:700;color:var(--kuinu-page-heading-color);line-height:1.35\">What the protocol guarantees</h2><ul style=\"margin:0;padding-left:22px;line-height:1.8;font-family:var(--kuinu-page-font);font-size:var(--kuinu-page-flow-size);color:var(--kuinu-page-flow-color)\"><li>Explicit architectural knowledge</li><li>Deterministic execution</li><li>Contract-governed interaction</li><li>Human and AI discoverability</li></ul>"},
                style: [{when: {}, style: {fontFamily: "var(--kuinu-page-font)", fontSize: "var(--kuinu-page-flow-size)", color: "var(--kuinu-page-flow-color)", marginBottom: "8px"}}]
            },
            readerSlot: {
                parent: "shell",
                className: "BasicInteractionComponent",
                style: [
                    {when: {breakpoint: "screen"}, style: {position: "sticky", top: "24px", minWidth: "0", width: "max-content", maxWidth: "100%", height: "auto", maxHeight: "calc(100dvh - 96px)"}},
                    {when: {breakpoint: "laptop"}, style: {position: "sticky", top: "16px", minWidth: "0", width: "max-content", maxWidth: "100%", height: "auto", maxHeight: "calc(100dvh - 80px)"}},
                    {when: {breakpoint: "mobile"}, style: {position: "static", minWidth: "0", width: "max-content", maxWidth: "100%", height: "auto", maxHeight: "calc(100dvh - 24px)"}}
                ]
            },
            reader: {parent: "readerSlot", className: "ProtocolReaderIC", contractFulfillment: {value: {expandable: false}, binding: {}, callback: {}}}
        }})
    })
}
