import { InteractionComponent } from "kuinu/InteractionComponent.js"
import { componentAppearance, componentIcon } from "../frameworkDocumentation/interactionComponents/componentAppearance.js"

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
                input: {value: {region: {dataType: "string", defaultValue: "content"}}, binding: {}, callback: {}},
                output: {value: {}, binding: {}, callback: {}}
            },
            intentContract: {
                inbound: {
                        itemClick: {parameters: {id: {dataType: "string"}}},
                    selectPage: {parameters: {id: {dataType: "string"}}}
                },
                outbound: {
                    itemClick: {parameters: {id: {dataType: "string"}}},
                    perspectiveSelected: {parameters: {
                        id: {dataType: "string"},
                        perspective: {dataType: "string"}
                    }},
                    openDemo: {parameters: {id: {dataType: "string"}}}
                }
            },
            intentMapping: {
                inbound: {
                    itemClick: [{action: "selectPage"}],
                    selectPage: [{action: "selectPage"}]
                }
            },
            dataModel: {region: {dataType: "string", resolve: [{method: "value", source: "region"}]}},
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
    #protocolIndex = 0
    #protocolSources = {
    "componentOrchestration": [
        "demo/pizzaFactory/orchestrators/PizzaFactoryOrchestrator",
        "demo/pizzaFactory/orchestrators/SupplierOrchestrator",
        "demo/pizzaFactory/orchestrators/ConsumerOrchestrator",
        "demo/pizzaFactory/interactionComponents/Bakery",
        "demo/pizzaFactory/interactionComponents/HungryKuinu"
    ],
    "dataBinding": [
        "demo/proofOfConcepts/collections/interactionComponents/PizzaCardComparisonIC",
        "demo/proofOfConcepts/collections/interactionComponents/PizzaCardIC",
        "demo/proofOfConcepts/collections/interactionComponents/PremiumPizzaCardIC"
    ],
    "nestedCollections": [
        "demo/proofOfConcepts/collections/interactionComponents/PizzaMenuIC",
        "demo/proofOfConcepts/collections/interactionComponents/PizzaListIC",
        "../kuinuCore/Collection",
        "demo/proofOfConcepts/collections/interactionComponents/PizzaItemIC",
        "demo/proofOfConcepts/collections/interactionComponents/PizzaDetailIC"
    ],
    "responsiveLayouts": [
        "demo/proofOfConcepts/layouts/interactionComponents/LayoutComponent"
    ],
    "settingsLocalization": [
        "demo/proofOfConcepts/settings/orchestrators/SettingsDemoOrchestrator",
        "demo/proofOfConcepts/settings/interactionComponents/LanguageSettingsIC",
        "demo/proofOfConcepts/settings/interactionComponents/FoodPreferenceIC",
        "demo/proofOfConcepts/settings/interactionComponents/MenuProposalIC"
    ],
    "backendIntegration": [
        "demo/proofOfConcepts/authentication/apis/TestAPI"
    ],
    "authenticationRecovery": [
        "demo/proofOfConcepts/authentication/orchestrators/AuthOrchestrator",
        "demo/proofOfConcepts/authentication/apis/TestAPI"
    ],
    "semanticDiscovery": [
        "demo/agent/orchestrators/AgentDemoOrchestrator",
        "demo/agent/interactionComponents/AgentDemoPage",
        "demo/agent/interactionComponents/PizzaSelector"
    ],
    "protocolEnforcement": [
        "demo/pizzaFactory/orchestrators/PizzaFactoryOrchestrator",
        "demo/pizzaFactory/interactionComponents/ResponseInspector"
    ],
    "runtimeTransparency": [
        "runtimeExplorer/orchestrators/ExplorerOrchestrator",
        "runtimeExplorer/interactionComponents/RuntimeGraphIC",
        "runtimeExplorer/interactionComponents/GraphControlsIC"
    ]
}

    #headers = [
        {id: "overview", label: "Overview"},
        {id: "applicationArchitecture", label: "Application Architecture"},
        {id: "agenticArchitecture", label: "Agentic Architecture"},
        {id: "architecturalGuarantees", label: "Architectural Guarantees"}
    ]

    #items = [
        {id: "overview", headerId: "overview", label: "Overview"},
        {id: "componentOrchestration", headerId: "applicationArchitecture", label: "Component Orchestration"},
        {id: "dataBinding", headerId: "applicationArchitecture", label: "Inheritance & Derivation"},
        {id: "nestedCollections", headerId: "applicationArchitecture", label: "Composition & Collections"},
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
        dataBinding: {title: "Inheritance & Derivation", subtitle: "Reuse existing capabilities and extend them without duplication.", description: "Derived InteractionComponents reuse existing component layers while introducing additional declarations, presentation and behavior. Each layer remains identifiable, independently fulfilled and architecturally transparent.", kind: "PoC", live: true},
        nestedCollections: {title: "Composition & Collections", subtitle: "Compose independent components into a reactive application.", description: "InteractionComponents compose independent child components and fulfill their declared contracts. Collections dynamically instantiate components from data, while bindings and callbacks connect behavior without introducing dependencies between sibling components.", kind: "PoC", live: true},
        responsiveLayouts: {title: "Responsive Layouts", subtitle: "Breakpoint composition PoC", description: "Resize the browser to observe responsive placement and preserved component composition.", kind: "PoC", live: true},
        settingsLocalization: {title: "Settings & Localization", subtitle: "Nested contextual settings", description: "Change local settings and watch one orchestrator present three nested Workspaces with framework-resolved inherited and overridden values.", kind: "Demo", live: true},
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
                        {when: {breakpoint: "screen"}, style: {display: "grid", gridTemplateColumns: "minmax(0,1fr)", alignItems: "start", gap: "24px", padding: "0", width: "100%", boxSizing: "border-box"}},
                        {when: {breakpoint: "laptop"}, style: {display: "grid", gridTemplateColumns: "minmax(0,1fr)", alignItems: "start", gap: "16px", padding: "0", width: "100%", boxSizing: "border-box"}},
                        {when: {breakpoint: "mobile"}, style: {display: "grid", gridTemplateColumns: "minmax(0,1fr)", alignItems: "start", gap: "12px", padding: "0", width: "100%", boxSizing: "border-box"}}
                    ]
                },
                sidebar: {
                    condition: async () => (await this.#interactionComponent.data("region")) === "sidebar",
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
                    condition: async () => (await this.#interactionComponent.data("region")) !== "sidebar",
                    parent: "innerShell",
                    className: "BasicInteractionComponent",
                    style: [{when: {}, style: {display: "grid", gap: "16px", minWidth: "0", width: "100%"}}]
                },
                heading: {
                    condition: async () => (await this.#interactionComponent.data("region")) !== "sidebar",
                    parent: "content",
                    className: "FabElement",
                    parameters: {tag: "span", innerHTML: () => this.#headingMarkup()},
                    style: [{when: {}, style: {display: "block", minWidth: "0"}}]
                },
                perspectives: {
                    condition: async () => (await this.#interactionComponent.data("region")) !== "sidebar",
                    parent: "content",
                    className: "FabElement",
                    parameters: {tag: "span", innerHTML: () => this.#perspectiveMarkup()},
                    events: [{event: "click", function: async event => {
                        const button = event.target.closest("[data-demo-perspective]")
                        if (button) {
                            this.#perspective = button.dataset.demoPerspective
                            await this.#refreshContent()
                            await this.#interactionComponent.intent2Owner({
                                type: "perspectiveSelected",
                                intent: {id: this.#selectedItemId, perspective: this.#perspective},
                                async: true
                            })
                        }
                    }}],
                    style: [{when: {}, style: {display: "block", minWidth: "0"}}]
                },
                body: {
                    condition: async () => (await this.#interactionComponent.data("region")) !== "sidebar",
                    parent: "content",
                    className: "FabElement",
                    parameters: {tag: "span", innerHTML: async () => await this.#bodyMarkup()},
                    events: [{event: "change", function: async event => {
                        if (event.target.matches("[data-demo-protocol]")) {
                            this.#protocolIndex = Number(event.target.value)
                            await this.#interactionComponent.refreshInteractionComponent("body")
                        }
                    }}, {event: "click", function: async event => {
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
                this.#protocolIndex = 0
                this.#perspective = "live"
                await this.#refreshContent()
                return {outcome: "executed", result: {id}}
            }
        }
    })

    async #refreshContent() {
        if ((await this.#interactionComponent.data("region")) === "sidebar") {
            await this.#interactionComponent.refreshInteractionComponent("sidebar")
            return
        }
        await this.#interactionComponent.refreshInteractionComponent("heading")
        await this.#interactionComponent.refreshInteractionComponent("perspectives")
        await this.#interactionComponent.refreshInteractionComponent("body")
    }

    #sidebarMarkup() {
        return "<div style='padding:12px;box-sizing:border-box'>" + this.#headers.map(header => {
            const items = this.#items.filter(item => item.headerId === header.id).map(item => {
                const active = item.id === this.#selectedItemId
                const iconId = ({overview:"overview",componentOrchestration:"orchestrator",dataBinding:"interactionComponent",nestedCollections:"collection",responsiveLayouts:"workspace",settingsLocalization:"workspace",backendIntegration:"api",authenticationRecovery:"trustBoundaries",semanticDiscovery:"aiAgent",protocolEnforcement:"kuinuProtocol",runtimeTransparency:"kpa"})[item.id]
                const icon = "<span style='display:grid;place-items:center;flex:0 0 28px;height:28px;border-radius:5px;background:" + componentAppearance[iconId].color + ";color:#414141'>" + componentIcon(iconId) + "</span>"
                return "<button type='button' data-sidebar-item='" + this.#escape(item.id) + "' aria-pressed='" + active + "' style='display:flex;align-items:center;gap:7px;width:100%;text-align:left;border:0;border-radius:5px;padding:5px;margin:3px 0;cursor:pointer;color:#252923;background:" + (active ? "#C7F000" : "#F3F4EF") + ";font:inherit'>" +
                    icon + "<span style='min-width:0;overflow-wrap:anywhere'>" + this.#escape(item.label) + "</span></button>"
            }).join("")
            return "<div style='margin-bottom:14px'><strong>" + this.#escape(header.label) + "</strong>" + items + "</div>"
        }).join("") + "</div>"
    }

    #headingMarkup() {
        const entry = this.#definitions[this.#selectedItemId] ?? this.#definitions.overview
        return "<div style='max-width:900px;display:grid;gap:12px'><h1 class='kuinu-page-title' style='margin:0'>" + this.#escape(entry.title) + "</h1><span class='kuinu-title-accent' aria-hidden='true'></span>" +
            (entry.subtitle ? "<div class='kuinu-page-subtitle'>" + this.#escape(entry.subtitle) + "</div>" : "") +
            "<div class='kuinu-page-flow'>" + this.#escape(entry.description) + "</div></div>"
    }

    #perspectiveMarkup() {
        if (this.#selectedItemId === "overview") return ""
        return ["live", "protocol", "implementation"].map(value => {
            const label = value === "live" ? "Live Demo" : value === "protocol" ? "Kuinu Protocol" : "Implementation"
            const active = this.#perspective === value
            return "<button type='button' data-demo-perspective='" + value + "' style='border:0;border-radius:5px;padding:8px 10px;margin-right:6px;cursor:pointer;font:inherit;font-weight:700;background:" + (active ? "#C7F000" : "#F3F4EF") + ";color:#252923'>" + label + "</button>"
        }).join("")
    }

    async #bodyMarkup() {
        if (this.#selectedItemId === "overview") return this.#overviewMarkup()
        const entry = this.#definitions[this.#selectedItemId]
        if (this.#perspective === "protocol") {
            return await this.#protocolMarkup()
        }
        if (this.#perspective === "implementation") {
            return "<section style='border:1px solid #d9ddd4;border-radius:6px;padding:14px;background:#111111;color:#C7F000;font-family:monospace;white-space:pre-wrap;overflow-wrap:anywhere'><strong>Existing implementation</strong>\n\n" +
                this.#escape(this.#implementationText()) + "</section>"
        }
        if (this.#selectedItemId === "runtimeTransparency") {
            return "<section style='border:1px solid #d9ddd4;border-radius:6px;padding:18px;background:#F3F4EF;min-height:180px;display:grid;align-content:center;gap:12px'>" +
                "<div class='kuinu-page-subtitle'>Open the full Runtime Explorer</div>" +
                "<div class='kuinu-page-flow'>Inspect runtime instances, ownership and the declared architecture in the cross-cutting Runtime Explorer.</div>" +
                "<button type='button' data-open-demo='" + this.#escape(this.#selectedItemId) + "' style='justify-self:start;border:0;border-radius:5px;padding:9px 12px;background:#718900;color:#fff;font:inherit;font-weight:700;cursor:pointer'>Open Runtime Explorer</button>" +
                "</section>"
        }
        if (entry.live) return ""
        return "<section style='border:1px solid #d9ddd4;border-radius:6px;padding:18px;background:#F3F4EF;min-height:180px'>" +
            "<strong class='kuinu-page-subtitle'>Available implementation</strong><p class='kuinu-page-flow'>" + this.#escape(this.#liveDescription()) + "</p>" +
            "</section>"
    }

    #overviewMarkup() {
        const groups = [
            ["Application Architecture", ["componentOrchestration", "dataBinding", "nestedCollections", "responsiveLayouts", "settingsLocalization", "backendIntegration", "authenticationRecovery"]],
            ["Agentic Architecture", ["semanticDiscovery"]],
            ["Architectural Guarantees", ["protocolEnforcement", "runtimeTransparency"]]
        ]
        return groups.map(([label, ids]) => "<section style='margin-bottom:18px'><h2 class='kuinu-page-subtitle' style='margin:0 0 12px'>" + label + "</h2>" +
            "<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:12px'>" + ids.map(id => {
                const entry = this.#definitions[id]
                return "<article style='border:1px solid #d9ddd4;border-radius:6px;padding:16px;background:#FAFAF7;display:grid;gap:8px'>" +
                    "<div style='font-weight:700;color:#252923'>" + this.#escape(entry.title) + "</div>" +
                    "<div style='font-size:13px;color:#718900'>" + this.#escape(entry.kind) + "</div>" +
                    "<div style='color:#555'>" + this.#escape(entry.description) + "</div>" +
                    "</article>"
            }).join("") + "</div></section>").join("")
    }

    async #protocolMarkup() {
        const sources = this.#protocolSources[this.#selectedItemId] ?? []
        const selected = sources[this.#protocolIndex] ?? sources[0]
        if (!selected) return "No component declaration available."
        const url = new URL("../../" + selected + ".js", import.meta.url)
        const options = sources.map((source, index) => "<option value='" + index + "'" + (source === selected ? " selected" : "") + ">" + this.#escape(source.split("/").pop()) + "</option>").join("")
        let content = ""
        try {
            const module = await import(url.href)
            const component = module[selected.split("/").pop()]
            if (!component?.declaration) throw new Error("No static declaration exported")
            for (let layer = component; layer && Object.hasOwn(layer, "declaration"); layer = Object.getPrototypeOf(layer)) {
                const declaration = layer.declaration
                content += "<h3 style='color:#C7F000 !important'>" + this.#escape(declaration.identity?.name ?? layer.name) + "</h3>"
                for (const [section, value] of Object.entries(declaration)) {
                    const entries = section === "layer" ? Object.entries(value) : [[section, value]]
                    for (const [key, data] of entries) {
                        content += "<details style='border:1px solid #444;border-radius:5px;padding:8px;margin:6px 0'><summary style='cursor:pointer;color:#C7F000 !important'>" + this.#escape(key) + "</summary><pre style='color:#d9ddd4 !important;overflow:auto;max-height:50vh;white-space:pre-wrap'>" + this.#escape(JSON.stringify(data, null, 2)) + "</pre></details>"
                    }
                }
            }
        } catch (error) {
            content = "<p style='color:#d9ddd4 !important'>Declaration unavailable: " + this.#escape(error.message) + "</p>"
        }
        return "<section style='max-width:1000px;background:#111;color:#d9ddd4 !important;padding:16px;border-radius:8px;box-sizing:border-box'><label style='color:#d9ddd4 !important'>Component <select data-demo-protocol style='margin:0 12px;padding:6px'>" + options + "</select></label><a style='color:#C7F000 !important' target='_blank' rel='noopener' href='" + this.#escape(url.href) + "'>View source</a>" + content + "</section>"
    }

    #implementationText() {
        const sources = {
            componentOrchestration: "orchestrators/PizzaFactoryOrchestrator.js\ninteractionComponents/PizzaFactoryPage.js",
            dataBinding: "interactionComponents/PizzaCardComparisonIC.js\ninteractionComponents/PizzaCardIC.js\ninteractionComponents/PremiumPizzaCardIC.js",
            nestedCollections: "interactionComponents/PizzaMenuIC.js\ninteractionComponents/PizzaListIC.js\ninteractionComponents/PizzaItemIC.js\ninteractionComponents/PizzaDetailIC.js",
            responsiveLayouts: "interactionComponents/LayoutComponent.js\nconcepts/responsiveLayout.json",
            settingsLocalization: "orchestrators/SettingsDemoOrchestrator.js\ninteractionComponents/LanguageSettingsIC.js\ninteractionComponents/FoodPreferenceIC.js\ninteractionComponents/MenuProposalIC.js\nresources/SettingsPresentation.js",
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
            dataBinding: "PremiumPizzaCardIC derives from PizzaCardIC through the authentic InteractionComponent layer mechanism.",
            nestedCollections: "PizzaMenuIC owns the genuine Kuinu Collection that reconciles PizzaItemIC instances.",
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
