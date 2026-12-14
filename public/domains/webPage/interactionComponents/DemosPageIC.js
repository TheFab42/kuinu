import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class DemosPageIC extends InteractionComponent {
    static declaration = {
        identity: {
            id: "DemosPageIC",
            name: "Demos and PoCs Page",
            type: "InteractionComponent"
        },
        semantics: {
            purpose: "Present consolidated executable demonstrations",
            description: "Provides overview, capability navigation and live/protocol/implementation perspectives.",
            userGoal: "Learn Kuinu capabilities through working demonstrations"
        },
        relations: {represents: ["kuinu.webPage:website", "kuinu.webPage:navigation"]},
        layer: {
            ownership: {children: ["kuinu.webPage.frameworkDocumentation.SidebarIC"]},
            dataContract: {
                input: {value: {}, binding: {}, callback: {}},
                output: {value: {}, binding: {}, callback: {}}
            },
            intentContract: {
                inbound: {
                        itemClick: {parameters: {id: {dataType: "string"}}},
                    selectPage: {parameters: {id: {dataType: "string"}}}
                },
                outbound: {
                    itemClick: {parameters: {id: {dataType: "string"}}},
                    openDemo: {parameters: {id: {dataType: "string"}}}
                }
            },
            intentMapping: {
                inbound: {
                    itemClick: [{action: "selectPage"}],
                    selectPage: [{action: "selectPage"}]
                }
            },
            dataModel: {},
            stateMachine: {
                defaultState: "Available",
                rules: {
                    Available: {
                        definition: {id: 0, priority: 0},
                        actions: {
                            selectPage: {action: "Available_selectPage"}
                        }
                    }
                }
            }
        }
    }

    #selectedItemId = "overview"
    #perspective = "live"

    #headers = [
        {id: "overview", label: "Overview"},
        {id: "applicationArchitecture", label: "Application Architecture"},
        {id: "agenticArchitecture", label: "Agentic Architecture"},
        {id: "architecturalGuarantees", label: "Architectural Guarantees"}
    ]

    #items = [
        {id: "overview", headerId: "overview", label: "Overview"},
        {id: "componentOrchestration", headerId: "applicationArchitecture", label: "Component Orchestration"},
        {id: "dataBinding", headerId: "applicationArchitecture", label: "Data & Binding"},
        {id: "nestedCollections", headerId: "applicationArchitecture", label: "Nested Collections"},
        {id: "responsiveLayouts", headerId: "applicationArchitecture", label: "Responsive Layouts"},
        {id: "settingsLocalization", headerId: "applicationArchitecture", label: "Settings & Localization"},
        {id: "backendIntegration", headerId: "applicationArchitecture", label: "Backend Integration"},
        {id: "authenticationRecovery", headerId: "applicationArchitecture", label: "Authentication & Recovery"},
        {id: "semanticDiscovery", headerId: "agenticArchitecture", label: "Semantic Discovery"},
        {id: "protocolEnforcement", headerId: "architecturalGuarantees", label: "Protocol Enforcement"},
        {id: "runtimeTransparency", headerId: "architecturalGuarantees", label: "Runtime Transparency"}
    ]

    #definitions = {
        overview: {title: "Demos & PoCs", subtitle: "Genuine executable Kuinu capabilities", description: "Explore working implementations grouped by application architecture, agentic architecture and architectural guarantees.", kind: "Overview"},
        componentOrchestration: {title: "Component Orchestration", subtitle: "Pizza Factory", description: "Experience nested ownership, protocol communication, state machines and independently owned supplier and consumer workflows.", kind: "Demo", live: true},
        dataBinding: {title: "Data & Binding", subtitle: "Data resolution PoC", description: "Observe declared input contracts, derived values and propagation across composed collection components.", kind: "PoC", live: true},
        nestedCollections: {title: "Nested Collections", subtitle: "Collection instantiation PoC", description: "Observe collection-managed instantiation, nested ownership and communication across collection boundaries.", kind: "PoC", live: true},
        responsiveLayouts: {title: "Responsive Layouts", subtitle: "Breakpoint composition PoC", description: "Resize the browser to observe responsive placement and preserved component composition.", kind: "PoC", live: true},
        settingsLocalization: {title: "Settings & Localization", subtitle: "Workspace settings PoC", description: "Inspect workspace settings, runtime enum resolution and locale propagation.", kind: "PoC", live: true},
        backendIntegration: {title: "Backend Integration", subtitle: "End-to-end API PoC", description: "Review the real API declaration and service lifecycle. Backend availability determines whether live execution can be exercised.", kind: "PoC"},
        authenticationRecovery: {title: "Authentication & Recovery", subtitle: "Access and recovery PoC", description: "Review the existing authentication orchestration and access-denied recovery workflow.", kind: "PoC"},
        semanticDiscovery: {title: "Semantic Discovery", subtitle: "Agent and pizza selection", description: "See how current agent integration relates provider-produced selections to declared application knowledge.", kind: "Demo", live: true},
        protocolEnforcement: {title: "Protocol Enforcement", subtitle: "Pizza Factory protocol inspection", description: "Observe declared capabilities, authorized intents and structured outcomes enforced by the framework.", kind: "PoC"},
        runtimeTransparency: {title: "Runtime Transparency", subtitle: "Runtime Explorer", description: "Open the existing Runtime Explorer to inspect runtime instances, ownership and the declared architecture.", kind: "Demo", live: true}
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: DemosPageIC.declaration.identity.id,

        UIdefinition: () => ({
            default: {
                innerShell: {
                    parent: this,
                    className: "BasicInteractionComponent",
                    style: [
                        {when: {breakpoint: "screen"}, style: {display: "grid", gridTemplateColumns: "240px minmax(0,1fr)", alignItems: "start", gap: "24px", padding: "24px", width: "100%", boxSizing: "border-box"}},
                        {when: {breakpoint: "laptop"}, style: {display: "grid", gridTemplateColumns: "200px minmax(0,1fr)", alignItems: "start", gap: "16px", padding: "16px", width: "100%", boxSizing: "border-box"}},
                        {when: {breakpoint: "mobile"}, style: {display: "grid", gridTemplateColumns: "minmax(0,1fr)", alignItems: "start", gap: "12px", padding: "8px", width: "100%", boxSizing: "border-box"}}
                    ]
                },
                sidebar: {
                    parent: "innerShell",
                    className: "FabElement",
                    parameters: {tag: "span", innerHTML: () => this.#sidebarMarkup()},
                    events: [{event: "click", function: async event => {
                        const item = event.target.closest("[data-sidebar-item]")
                        if (item) await this.#interactionComponent.intent2Owner({
                            type: "itemClick",
                            intent: {id: item.dataset.sidebarItem},
                            async: true
                        })
                    }}],
                    style: [{when: {}, style: {width: "100%", minWidth: "0"}}]
                },
                content: {
                    parent: "innerShell",
                    className: "BasicInteractionComponent",
                    style: [{when: {}, style: {display: "grid", gap: "16px", minWidth: "0", width: "100%"}}]
                },
                heading: {
                    parent: "content",
                    className: "FabElement",
                    parameters: {tag: "span", innerHTML: () => this.#headingMarkup()},
                    style: [{when: {}, style: {display: "block", minWidth: "0"}}]
                },
                perspectives: {
                    parent: "content",
                    className: "FabElement",
                    parameters: {tag: "span", innerHTML: () => this.#perspectiveMarkup()},
                    events: [{event: "click", function: async event => {
                        const button = event.target.closest("[data-demo-perspective]")
                        if (button) {
                            this.#perspective = button.dataset.demoPerspective
                            await this.#refreshContent()
                        }
                    }}],
                    style: [{when: {}, style: {display: "block", minWidth: "0"}}]
                },
                body: {
                    parent: "content",
                    className: "FabElement",
                    parameters: {tag: "span", innerHTML: () => this.#bodyMarkup()},
                    events: [{event: "click", function: async event => {
                        const open = event.target.closest("[data-open-demo]")
                        if (open) await this.#interactionComponent.intent2Owner({
                            type: "openDemo",
                            intent: {id: open.dataset.openDemo},
                            async: true
                        })
                    }}],
                    style: [{when: {}, style: {display: "block", minWidth: "0"}}]
                }
            }
        }),

        actions: {
            Available_selectPage: async ({id}) => {
                if (!this.#items.some(item => item.id === id)) {
                    return {outcome: "ignored", context: {reason: "unknownDemoItem", id}}
                }
                this.#selectedItemId = id
                this.#perspective = "live"
                await this.#refreshContent()
                return {outcome: "executed", result: {id}}
            }
        }
    })

    async #refreshContent() {
        await this.#interactionComponent.refreshInteractionComponent("sidebar")
        await this.#interactionComponent.refreshInteractionComponent("heading")
        await this.#interactionComponent.refreshInteractionComponent("perspectives")
        await this.#interactionComponent.refreshInteractionComponent("body")
    }

    #sidebarMarkup() {
        return this.#headers.map(header => {
            const items = this.#items.filter(item => item.headerId === header.id).map(item => {
                const active = item.id === this.#selectedItemId
                return "<button type='button' data-sidebar-item='" + this.#escape(item.id) + "' aria-pressed='" + active + "' style='display:block;width:100%;text-align:left;border:0;border-radius:5px;padding:7px;margin:3px 0;cursor:pointer;color:#252923;background:" + (active ? "#C7F000" : "#F3F4EF") + ";font:inherit'>" +
                    this.#escape(item.label) + "</button>"
            }).join("")
            return "<div style='margin-bottom:14px'><strong>" + this.#escape(header.label) + "</strong>" + items + "</div>"
        }).join("")
    }

    #headingMarkup() {
        const entry = this.#definitions[this.#selectedItemId] ?? this.#definitions.overview
        return "<div style='max-width:760px'><h1 style='font-size:30px;line-height:1.15;margin:0 0 6px;color:#252923'>" + this.#escape(entry.title) + "</h1>" +
            (entry.subtitle ? "<div style='font-size:16px;color:#718900;font-weight:700;margin-bottom:10px'>" + this.#escape(entry.subtitle) + "</div>" : "") +
            "<div style='font-size:16px;color:#252923;line-height:1.55'>" + this.#escape(entry.description) + "</div></div>"
    }

    #perspectiveMarkup() {
        if (this.#selectedItemId === "overview") return ""
        return ["live", "protocol", "implementation"].map(value => {
            const label = value === "live" ? "Live Demo" : value === "protocol" ? "Kuinu Protocol" : "Implementation"
            const active = this.#perspective === value
            return "<button type='button' data-demo-perspective='" + value + "' style='border:0;border-radius:5px;padding:8px 10px;margin-right:6px;cursor:pointer;font:inherit;font-weight:700;background:" + (active ? "#C7F000" : "#F3F4EF") + ";color:#252923'>" + label + "</button>"
        }).join("")
    }

    #bodyMarkup() {
        if (this.#selectedItemId === "overview") return this.#overviewMarkup()
        const entry = this.#definitions[this.#selectedItemId]
        if (this.#perspective === "protocol") {
            return "<section style='border:1px solid #d9ddd4;border-radius:6px;padding:14px;background:#111111;color:#C7F000;font-family:monospace;white-space:pre-wrap;overflow-wrap:anywhere'><strong>Authentic protocol declaration</strong>\n\n" +
                this.#escape(this.#protocolText()) + "</section>"
        }
        if (this.#perspective === "implementation") {
            return "<section style='border:1px solid #d9ddd4;border-radius:6px;padding:14px;background:#111111;color:#C7F000;font-family:monospace;white-space:pre-wrap;overflow-wrap:anywhere'><strong>Existing implementation</strong>\n\n" +
                this.#escape(this.#implementationText()) + "</section>"
        }
        if (entry.live) {
            return "<section style='border:1px solid #d9ddd4;border-radius:6px;padding:18px;background:#F3F4EF;min-height:180px;display:grid;align-content:center;gap:12px'>" +
                "<div style='font-weight:700;color:#252923'>Open the executable " + this.#escape(entry.kind) + "</div>" +
                "<div style='color:#555'>This launches the existing runtime implementation; it is not a simulated duplicate.</div>" +
                "<button type='button' data-open-demo='" + this.#escape(this.#selectedItemId) + "' style='justify-self:start;border:0;border-radius:5px;padding:9px 12px;background:#718900;color:#fff;font:inherit;font-weight:700;cursor:pointer'>Open Live " + this.#escape(entry.kind) + "</button>" +
                "</section>"
        }
        return "<section style='border:1px solid #d9ddd4;border-radius:6px;padding:18px;background:#F3F4EF;min-height:180px'>" +
            "<strong>Available implementation</strong><p style='line-height:1.55'>" + this.#escape(this.#liveDescription()) + "</p>" +
            "</section>"
    }

    #overviewMarkup() {
        const groups = [
            ["Application Architecture", ["componentOrchestration", "dataBinding", "nestedCollections", "responsiveLayouts", "settingsLocalization", "backendIntegration", "authenticationRecovery"]],
            ["Agentic Architecture", ["semanticDiscovery"]],
            ["Architectural Guarantees", ["protocolEnforcement", "runtimeTransparency"]]
        ]
        return groups.map(([label, ids]) => "<section style='margin-bottom:18px'><h2 style='font-size:18px;margin:0 0 8px;color:#252923'>" + label + "</h2>" +
            ids.map(id => {
                const entry = this.#definitions[id]
                return "<article style='border:1px solid #d9ddd4;border-radius:6px;padding:12px;margin:8px 0;display:grid;gap:5px'>" +
                    "<div style='font-weight:700;color:#252923'>" + this.#escape(entry.title) + "</div>" +
                    "<div style='font-size:13px;color:#718900'>" + this.#escape(entry.kind) + "</div>" +
                    "<div style='color:#555'>" + this.#escape(entry.description) + "</div>" +
                    "</article>"
            }).join("") + "</section>").join("")
    }

    #protocolText() {
        const sources = {
            componentOrchestration: "public/domains/demo/pizzaFactory/orchestrators/PizzaFactoryOrchestrator.js",
            dataBinding: "public/domains/demo/proofOfConcepts/collections/interactionComponents/DerivedComponent.js",
            nestedCollections: "public/domains/demo/proofOfConcepts/collections/interactionComponents/NestedCollection.js",
            responsiveLayouts: "public/domains/demo/proofOfConcepts/layouts/concepts/responsiveLayout.json",
            settingsLocalization: "public/domains/demo/proofOfConcepts/settings/concepts/runtimeConfiguration.json",
            backendIntegration: "public/domains/demo/services.php",
            authenticationRecovery: "public/domains/demo/proofOfConcepts/authentication/concepts/accessDeniedHandling.json",
            semanticDiscovery: "public/domains/demo/agent/orchestrators/AgentDemoOrchestrator.js",
            protocolEnforcement: "public/domains/demo/pizzaFactory/inspectProtocol.js",
            runtimeTransparency: "public/domains/runtimeExplorer/orchestrators/ExplorerOrchestrator.js"
        }
        return "Source: " + (sources[this.#selectedItemId] ?? "Existing domain implementation") + "\nCapabilities and contracts are declared by the runtime component; this page does not duplicate protocol authority."
    }

    #implementationText() {
        const sources = {
            componentOrchestration: "orchestrators/PizzaFactoryOrchestrator.js\ninteractionComponents/PizzaFactoryPage.js",
            dataBinding: "interactionComponents/DerivedComponent.js\ninteractionComponents/DoubleDerivedComponent.js",
            nestedCollections: "interactionComponents/NestedCollection.js\ninteractionComponents/NestedComponent.js",
            responsiveLayouts: "interactionComponents/LayoutComponent.js\nconcepts/responsiveLayout.json",
            settingsLocalization: "interactionComponents/SettingsDemo.js\ninteractionComponents/LanguageContent.js",
            backendIntegration: "backend/domains/demo/services.php\nbackend/domains/demo/apis/pizza.php",
            authenticationRecovery: "orchestrators/AuthOrchestrator.js\napis/TestAPI.js",
            semanticDiscovery: "orchestrators/AgentDemoOrchestrator.js\ninteractionComponents/AgentDemoPage.js",
            protocolEnforcement: "pizzaFactory/inspectProtocol.js\npizzaFactory/interactionComponents/ResponseInspector.js",
            runtimeTransparency: "runtimeExplorer/orchestrators/ExplorerOrchestrator.js"
        }
        return sources[this.#selectedItemId] ?? "Existing runtime implementation"
    }

    #liveDescription() {
        const descriptions = {
            dataBinding: "The existing DerivedComponent, DoubleDerivedComponent and CollectionComponent implementations remain the authoritative implementation.",
            nestedCollections: "Use the existing NestedCollection and NestedComponent components for collection-managed nesting.",
            backendIntegration: "Use the real API and PHP route only when the backend is available; static hosting reports a truthful dependency limitation.",
            authenticationRecovery: "Use the existing AuthOrchestrator and TestAPI workflow; passwords and session values are never displayed.",
            protocolEnforcement: "Use the Pizza Factory messenger flow and existing ResponseInspector or protocol inspection helpers."
        }
        return descriptions[this.#selectedItemId] ?? "Launch the existing implementation through its runtime orchestrator."
    }

    #escape(value) {
        return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")
    }
}
