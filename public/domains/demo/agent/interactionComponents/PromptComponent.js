import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class PromptComponent extends InteractionComponent {

    static declaration = {
        identity: {id: "PromptComponent", name: "Prompt Component", type: "InteractionComponent"},
        semantics: {description: "Collects typed text and submits it to the owner through an intent.",  purpose: "Collect natural language input"},
        relations: {represents: ["kuinu.webPage.frameworkDocumentation:aiAgent"]},
        layer: {
            dataContract: {input: {value: {
                heading: {dataType: "string"},
                guidance: {dataType: "string", optional: true, defaultValue: ""},
                compact: {dataType: "boolean", optional: true, defaultValue: false},
                fillHeight: {dataType: "boolean", optional: true, defaultValue: false}
            }, binding: {}, callback: {}}},
            intentContract: {inbound: {click: {}}, outbound: {promptSubmitted: {}}},
            intentMapping: {inbound: {click: [{action: "submit"}]}},
            dataModel: {
                fillHeight: {resolve: [{method: "value", source: "fillHeight"}]},
                compact: {resolve: [{method: "value", source: "compact"}]},
                guidance: {resolve: [{method: "value", source: "guidance"}]},
                heading: {resolve: [{method: "value", source: "heading"}]}
            },
            stateMachine: {
                defaultState: "Default",
                rules: {
                    Default: {
                        definition: {id: 0, priority: 0},
                        actions: {submit: {interState: "Default", target: "Default", action: "submit"}}
                    }
                }
            }
        }
    }

    #prompt = ""

    #interactionComponent = this.defineInteractionComponent({
        layer: PromptComponent.declaration.identity.id,
        actions: {
            submit: async () => {
                if (this.#prompt.trim()) return await this.#interactionComponent.intent2Owner({type: "promptSubmitted", intent: {prompt: this.#prompt}})
            }
        },

        UIdefinition: () => ({
            default: {
                innerShell: {
                    parent: this, className: "BasicInteractionComponent", 
                    style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: "grid", boxSizing: "border-box", height: async () => await this.#interactionComponent.data("fillHeight") ? "100%" : "auto", minHeight: "0", gridTemplateRows: async () => await this.#interactionComponent.data("fillHeight") ? "auto minmax(0, 1fr)" : "auto", gridTemplateColumns: async () => await this.#interactionComponent.data("compact") ? "minmax(0, 1fr) auto" : "minmax(0, 1fr)", gap: async () => await this.#interactionComponent.data("compact") ? "10px" : "12px", padding: async () => await this.#interactionComponent.data("compact") ? "16px" : breakpoint === "mobile" ? "14px" : "20px", margin: async () => await this.#interactionComponent.data("compact") ? "0" : "6px", backgroundColor: "#f3f4ef", color: "#252923", borderRadius: "12px", minWidth: "0"}}))
                },
                eyebrow: {
                    parent: "innerShell", className: "FabElement", 
                    parameters: {tag: "span", innerHTML: "02 / AGENT INTERACTION"}, 
                    style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: async () => await this.#interactionComponent.data("compact") ? "none" : "block", fontSize: "11px", letterSpacing: "1.5px", color: "#68724c"}}))
                },
                heading: {
                    parent: "innerShell", className: "FabElement", 
                    parameters: {tag: "span", innerHTML: async () => await this.#interactionComponent.data("heading")}, 
                    style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {gridColumn: "1 / -1", fontSize: async () => await this.#interactionComponent.data("compact") ? "16px" : "22px", fontWeight: "bold"}}))
                },
                guidance: {
                    parent: "innerShell", className: "FabElement",
                    parameters: {tag: "span", innerHTML: async () => String(await this.#interactionComponent.data("guidance") ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")},
                    style: [{when: {}, style: {display: async () => await this.#interactionComponent.data("guidance") ? "block" : "none", gridColumn: "1 / -1", fontSize: "13px", color: "#68724c"}}]
                },
                input: {
                    parent: "innerShell", 
                    className: "FabElement", 
                    parameters: {tag: "textarea"},
                    events: [
                        {event: "input", function: event => {this.#prompt = event.target.value}},
                        {event: "keydown", function: async event => {
                            if (event.key !== "Enter" || event.shiftKey || event.isComposing || event.keyCode === 229) return
                            event.preventDefault()
                            if (event.repeat || !this.#prompt.trim()) return
                            await this.#interactionComponent.stateChange({action: "submit", args: {}})
                        }}
                    ],
                    style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {width: "100%", boxSizing: "border-box", minHeight: async () => await this.#interactionComponent.data("fillHeight") ? "0" : await this.#interactionComponent.data("compact") ? "48px" : breakpoint === "mobile" ? "120px" : "100px", height: async () => await this.#interactionComponent.data("fillHeight") ? "100%" : await this.#interactionComponent.data("compact") ? "52px" : "auto", padding: async () => await this.#interactionComponent.data("compact") ? "10px" : "12px", borderRadius: "8px", fontSize: async () => await this.#interactionComponent.data("compact") ? "14px" : "16px", border: "1px solid #d2d6cb", backgroundColor: "#ffffff", color: "#252923", fontFamily: "inherit", resize: async () => await this.#interactionComponent.data("fillHeight") ? "none" : "vertical"}}))
                },
                submit: {
                    parent: "innerShell", className: "IconButton", domain: "kuinu.demo.agent",
                    contractFulfillment: {binding: {picture: () => "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" d="M3 11l18-8-8 18-2-8-8-2zm8 2L21 3"/></svg>'), backgroundColor: () => "#8AA800"}},
                    style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {justifySelf: "end", alignSelf: "end"}}))
                }
        }})
    })
}
