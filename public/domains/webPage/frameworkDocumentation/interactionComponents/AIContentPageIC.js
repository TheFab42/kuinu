import { InteractionComponent } from "kuinu/InteractionComponent.js"

const resources = new URL("../resources/", import.meta.url)

const illustrations = {
    "AI-01": ["Two Perspectives of Architecture-2.png", "Two dimensions of AI integration on a shared architectural foundation"],
    "AI-01B": ["Kuinu Architecture Sketch Diagram-1.png", "A shared architectural foundation for Kuinu"],
    "AI-02": ["Agent Interaction with Kuinu-3.png", "Human and agentic interaction converging on shared application capabilities"],
    "KM-01": ["Hand-Drawn Pizza Semantic Graph-3.png", "Pizza domain semantic graph"],
    "KM-00": ["Semantic Knowledge Model Map.png", "Federated semantic knowledge across domains; the semantic language itself is composed of concepts."],
    "KM-02a": ["Hand-Drawn Margherita Pizza Knowledge Map-4.png", "Pizza Margherita with the dairy mozzarella recipe"],
    "KM-02b": ["Pizza Margherita Knowledge Evolution-5.png", "Pizza Margherita with the vegan recipe"],
    "KM-03": ["Knowledge Evolution Timeline Diagram-6.png", "Knowledge evolving from declared architecture to runtime context"],
    "KM-04": ["Living Enterprise Knowledge Landscape-1.png", "Federated enterprise knowledge across human-maintained domains"],
    "KM-05": ["Two Perspectives of Architecture-2.png", "The knowledge and executable perspectives of the same architecture"],
    "KM-06a": ["AI Agent Ecosystem Diagram-2.png", "An AI agent discovering and accessing application data"],
    "KM-06b": ["AI Agent Meets Kuinu Protocol-5.png", "An AI agent interacting with application components"],
    "AI-04": ["AI Agent Ecosystem Diagram-2.png", "Provider-independent AI integration architecture"],
    "AI-05": ["Hand-Drawn AI Agent Protocol Diagram-4.png", "Trust boundaries and deterministic execution"],
    "AI-06": ["Kuinu Protocol Concept Map-6.png", "Kuinu architectural principles and the Kuinu Protocol"],
    "AI-06B": ["Kuinu Protocol Knowledge Flow-1.png", "Knowledge flow through Kuinu Protocol declarations and implementation"],
    "AI-07": ["Iterative Engineering Lifecycle Sketch-2.png", "Collaborative engineering knowledge lifecycle"],
    "AI-09": ["kpa.png", "A representative static check of supported protocol declarations, not a live runtime guarantee"]
}

export class AIContentPageIC extends InteractionComponent {
    static declaration = {
        identity: {id: "AIContentPageIC", name: "AI Content Page IC", type: "InteractionComponent"},
        semantics: {
            description: "Presents the AI and Kuinu documentation portfolio using one declarative content model.",
            purpose: "Explain AI interaction and AI-assisted engineering within the Kuinu architecture",
            userGoal: "Understand the architectural value of Kuinu for human and AI collaboration"
        },
        relations: {represents: ["kuinu.webPage.frameworkDocumentation:frameworkDocumentation", "kuinu.webPage.frameworkDocumentation:aiAgent"]},
        layer: {
            ownership: {children: ["kuinu.webPage.frameworkDocumentation.SidebarIC", "kuinu.webPage.frameworkDocumentation.EngineeringApproachIC"]},
            exposure: {
                selectOverview: {visual: true, agentic: true, intent: "itemClick", arguments: {id: "overview"}},
                selectAgenticInteraction: {visual: true, agentic: true, intent: "itemClick", arguments: {id: "agenticInteraction"}},
                selectKnowledgeModel: {visual: true, agentic: true, intent: "itemClick", arguments: {id: "knowledgeModel"}},
                selectBackendImplementation: {visual: true, agentic: true, intent: "itemClick", arguments: {id: "backendImplementation"}},
                selectTrustBoundaries: {visual: true, agentic: true, intent: "itemClick", arguments: {id: "trustBoundaries"}},
                selectPrinciplesProtocol: {visual: true, agentic: true, intent: "itemClick", arguments: {id: "principlesProtocol"}},
                selectEngineeringApproach: {visual: true, agentic: true, intent: "itemClick", arguments: {id: "engineeringApproach"}},
                selectKPA: {visual: true, agentic: true, intent: "itemClick", arguments: {id: "kpa"}}
            },
            intentContract: {
                inbound: {
                    activate: {},
                    deactivate: {},
                    itemClick: {parameters: {id: {dataType: "string"}}},
                    pizzaDemoVisibilityChanged: {parameters: {visible: {dataType: "boolean"}}}
                },
                outbound: {
                    activate: {},
                    deactivate: {},
                    refreshSelection: {},
                    documentationNavigate: {parameters: {id: {dataType: "string"}}},
                    pizzaDemoVisibilityChanged: {parameters: {visible: {dataType: "boolean"}}}
                }
            },
            subscriptions: {
                engineeringApproachEvents: {
                    target: {entity: "EngineeringApproachIC"},
                    scope: "owned",
                    direction: "inbound",
                    intents: ["pizzaDemoVisibilityChanged"]
                },
                engineeringApproachControls: {
                    target: {entity: "EngineeringApproachIC"},
                    scope: "owned",
                    direction: "outbound",
                    intents: ["activate", "deactivate"]
                }
            },
            intentMapping: {inbound: {
                activate: [{action: "activate"}],
                deactivate: [{action: "deactivate"}],
                itemClick: [{action: "selectPage"}],
                pizzaDemoVisibilityChanged: [{action: "forwardPizzaDemoVisibilityChanged"}]
            }},
            dataModel: {},
            stateMachine: {defaultState: "Inactive", rules: {
                Inactive: {definition: {id: 0, priority: 0}, actions: {
                    activate: {target: "Active", action: "setPageActive"},
                    deactivate: {action: "setPageInactive"},
                    selectPage: {action: "selectPage"},
                    forwardPizzaDemoVisibilityChanged: {action: "forwardPizzaDemoVisibilityChanged"}
                }},
                Active: {definition: {id: 1, priority: 0}, actions: {
                    activate: {action: "setPageActive"},
                    deactivate: {target: "Inactive", action: "setPageInactive"},
                    selectPage: {action: "selectPage"},
                    forwardPizzaDemoVisibilityChanged: {action: "forwardPizzaDemoVisibilityChanged"}
                }}
            }}
        }
    }

    #selectedItemId = "overview"
    #pageActive = false
    #transition = Promise.resolve()
    #margheritaSituation = "t0"
    #accessSituation = "data"

    #headers = [
        {id: "main", label: "AI & Kuinu"},
        {id: "interaction", label: "AI Interaction"},
        {id: "engineering", label: "AI Engineering"}
    ]
    #items = [
        {id: "overview", headerId: "main", label: "Overview"},
        {id: "agenticInteraction", headerId: "interaction", label: "Agentic Interaction"},
        {id: "knowledgeModel", headerId: "interaction", label: "Knowledge Model"},
        {id: "backendImplementation", headerId: "interaction", label: "Backend Implementation"},
        {id: "trustBoundaries", headerId: "interaction", label: "Trust & Boundaries"},
        {id: "principlesProtocol", headerId: "engineering", label: "Principles & Kuinu Protocol"},
        {id: "engineeringApproach", headerId: "engineering", label: "Engineering Approach"},
        {id: "kpa", headerId: "engineering", label: "KPA"}
    ]

    #pages = {
        overview: {
            title: "AI & Kuinu", keyMessage: "Built for humans. Understood by AI.", subtitle: "One architecture. Two dimensions of AI integration.",
            intro: "Kuinu brings humans, artificial intelligence and application architecture together through shared knowledge, explicit contracts and deterministic execution.",
            summary: [["AI-ready by architecture", "establish a foundation for AI interaction without application-specific workarounds."], ["Shared understanding", "make architectural knowledge accessible to humans and AI."], ["Controlled autonomy", "enable intelligent reasoning within explicit architectural boundaries."], ["Sustainable engineering", "retain knowledge and architectural decisions with the application."]],
            illustrations: ["AI-01", "AI-01B"], related: [["agenticInteraction", "Explore AI Interaction → Agentic Interaction"], ["principlesProtocol", "Explore AI Engineering → Principles & Kuinu Protocol"]],
            sections: [
                ["A common architectural foundation", "AI interaction and AI engineering are often addressed as separate challenges. Kuinu approaches them through the same fundamental principles. An application that explicitly describes its responsibilities, capabilities, relationships and constraints is easier for humans to understand, easier for AI to interact with and easier for both to evolve."],
                ["Intelligence without architectural dependency", "AI technologies continue to evolve. Application architecture should not need to be reinvented every time a new model, provider or interaction mechanism becomes available. Kuinu separates intelligence from deterministic application behavior."],
                ["Two complementary dimensions", "AI Interaction addresses how artificial intelligence discovers, understands and participates in application workflows. AI Engineering addresses how humans and AI collaborate to understand, develop and verify applications."]
            ]
        },
        agenticInteraction: {
            title: "Agentic Interaction", keyMessage: "Freedom of reasoning. Controlled execution.",
            intro: "Kuinu enables AI to participate in application workflows without requiring a separate application architecture. Human and agentic interaction can operate on the same underlying capabilities, state and business logic.",
            summary: [["Multiple interaction modalities", "visual and agentic interaction share the same architectural foundation."], ["Reusable business capabilities", "avoid duplicating application logic for AI."], ["Context-aware interaction", "reason about declared capabilities and application state."], ["Predictable execution", "application behavior remains deterministic and governed."]],
            illustrations: ["AI-02"], related: [["agentPrompt", "Agent Prompt Demo"], ["pizzaFactory", "Pizza Factory"], ["knowledgeModel", "Knowledge Model"], ["trustBoundaries", "Trust & Boundaries"]],
            sections: [
                ["Beyond the chatbot", "Adding a chatbot does not necessarily make an application agentic. Meaningful agentic interaction requires AI to understand what an application can do, under which conditions and with which outcomes."],
                ["Reasoning and execution are different responsibilities", "AI can interpret goals, evaluate options and determine which capabilities may help achieve an objective. The application remains responsible for authorization, validation, business logic and execution."],
                ["One application, multiple experiences", "Visual interaction and agentic interaction complement each other. Existing capabilities can be exposed to additional interaction modalities without implementing separate business logic."]
            ]
        },
        knowledgeModel: {
            title: "Knowledge Model", keyMessage: "An application that can explain itself.",
            intro: "Kuinu makes architectural knowledge an intrinsic part of the application. Knowledge emerges from cumulative semantics, declarations, relationships and runtime context rather than a parallel knowledge library. The semantic language itself is composed of concepts, including the concepts used to express relationships.",
            summary: [["Cumulative", "every architectural participant contributes to the knowledge landscape."], ["Intrinsic", "knowledge belongs to the architecture itself."], ["Dynamic", "declared knowledge is complemented by evolving runtime reality."], ["Federated", "knowledge is maintained locally and discovered across domain boundaries."], ["Connected to execution", "knowledge describes capabilities; executable fulfillment provides behavior."]],
            illustrations: ["KM-00"],
            related: [["overview", "Overview"], ["runtimeExplorer", "Runtime Explorer"], ["agenticInteraction", "Agentic Interaction"], ["trustBoundaries", "Trust & Boundaries"], ["principlesProtocol", "Kuinu Protocol main page"]],
            sections: []
        },
        backendImplementation: {
            title: "Backend Implementation", keyMessage: "Intelligence is pluggable. Architecture remains stable.",
            intro: "Kuinu separates application architecture from the technologies used to provide artificial intelligence. Models and providers can evolve without defining the application architecture.",
            summary: [["Provider independence", "avoid architectural dependency on a specific AI model."], ["Controlled integration", "integrate AI through explicit application boundaries."], ["Context provisioning", "provide relevant application knowledge to reasoning."], ["Technology flexibility", "use the Kuinu backend reference implementation or alternative integrations."]],
            illustrations: ["AI-04"], related: [["agentPrompt", "Agent Prompt Demo"], ["trustBoundaries", "Trust & Boundaries"], ["knowledgeModel", "Knowledge Model"]],
            sections: [
                ["Separation of architectural responsibilities", "The application defines capabilities and business behavior. AI integration provides access to reasoning technologies and manages context and responses."],
                ["A reference implementation, not a technology mandate", "The repository's AI demo uses the available backend integration as an interaction layer. The architectural principles are not tied to a particular provider, language or hosting environment."],
                ["From AI responses to application interaction", "Generated responses are not automatically trusted application instructions. Intent is translated into authorized requests and processed through declared application boundaries."]
            ]
        },
        trustBoundaries: {
            title: "Trust & Boundaries", keyMessage: "Knowing what is possible does not grant permission to do it.",
            intro: "Kuinu addresses controlled AI interaction through explicit architectural boundaries. Authorization, contracts, ownership and application state remain relevant whether interaction originates from a human or an AI agent.",
            summary: [["Discovery is not authorization", "knowledge of a capability does not imply permission."], ["Explicit communication boundaries", "relationships and domain rules govern communication."], ["Contract-driven interaction", "requests and results follow declared expectations."], ["State-aware execution", "the current situation governs behavior."], ["Transparent outcomes", "success and failure are explicit."]],
            illustrations: ["AI-05"], related: [["principlesProtocol", "Kuinu Protocol main page"], ["knowledgeModel", "Knowledge Model"], ["agenticInteraction", "Agentic Interaction"]],
            sections: [
                ["Trust the architecture, not the prediction", "AI can reason about appropriateness, but the application determines whether a request is permitted and valid."],
                ["Declared communication", "Participants communicate within domain relationships. Instantiation, subscriptions and contracts provide complementary communication controls."],
                ["Controlled autonomy", "AI may reason and select among capabilities while the application retains execution control. Conventional authentication and authorization remain necessary."],
                ["Failure is part of the protocol", "Rejected and unsuccessful interactions are meaningful outcomes, not silent exceptions."]
            ]
        },
        principlesProtocol: {
            title: "Principles & Kuinu Protocol", keyMessage: "Architecture as a shared language.",
            intro: "Effective collaboration between humans and AI requires a shared understanding of responsibilities, communication, behavior and constraints.",
            summary: [["Explicit architecture", "responsibilities and relationships are declared."], ["Shared vocabulary", "humans and AI reason about the same concepts."], ["Contract-driven development", "expectations become explicit."], ["Local reasoning", "components can be understood without reconstructing the whole application."], ["Architectural consistency", "implementation freedom remains within shared principles."]],
            illustrations: ["AI-06", "AI-06B"], related: [["protocol", "Explore the Kuinu Protocol →"]],
            sections: [
                ["Making the implicit explicit", "Kuinu declarations describe responsibilities, contracts, relationships and behavior through shared semantics."],
                ["The protocol as a common reference", "The Kuinu Protocol connects conceptual architecture with implementation and provides a foundation for architectural analysis."],
                ["Freedom within structure", "Participants remain free in their internal implementation while exposing their architectural responsibilities."]
            ]
        },
        engineeringApproach: {
            title: "Engineering Approach", keyMessage: "Build shared understanding. Then build software.",
            intro: "Kuinu promotes repository-grounded engineering in which humans and AI collaborate through persistent knowledge, approved decisions and independently verifiable implementation.",
            summary: [["Persistent engineering knowledge", "decisions survive individual AI sessions."], ["Reduced context reconstruction", "discover relevant knowledge from authoritative sources."], ["Controlled implementation autonomy", "delegate execution within approved boundaries."], ["Independent verification", "evaluate implementation against explicit expectations."], ["Sustainable collaboration", "humans and AI contribute complementary capabilities."]],
            illustrations: ["AI-07"], related: [["principlesProtocol", "Principles & Kuinu Protocol"], ["kpa", "KPA"]],
            sections: [
                ["Beyond conversational development", "Requirements, architectural decisions and implementation knowledge remain in the repository instead of a transient conversation."],
                ["Understanding before execution", "Establish conceptual requirements and an executable architecture before implementation. The repository defines phases from requirements and design through skeleton implementation and verification."],
                ["Complementary engineering capabilities", "Humans contribute business understanding, judgment and acceptance; AI contributes reasoning, implementation and analysis."],
                ["Speed without losing control", "Structured knowledge, explicit contracts and independent verification accelerate development without losing architectural control."]
            ]
        },
        kpa: {
            title: "KPA", keyMessage: "A deterministic engineering companion for humans and AI.",
            intro: "The Academy teaches Kuinu. The Blueprint describes the intended solution and authorized scope. KPA — the Kuinu Protocol Analyzer — helps engineers discover, understand and independently assess supported architecture throughout the engineering cycle. It provides evidence, not a substitute for AI reasoning or human judgment.",
            summary: [
                ["Discover & understand", "Explore registered concepts, principles, patterns, participants and relationships; inspect protocols, contracts, responsibilities, ownership and dependencies."],
                ["Find guidance & verify", "Retrieve authoritative semantic and correction guidance, then deterministically assess supported declarations, contracts and relationships."],
                ["Scope & compare", "Separate architectural validity from engineering scope, correction responsibility and execution authority; compare revision reports to distinguish existing from newly observed findings without assuming causation."]
            ],
            illustrations: ["AI-09"], related: [["protocol", "Kuinu Protocol main page"], ["engineeringApproach", "Engineering Approach"]],
            sections: [
                ["Different evidence, separate checks", "Architectural verification does not establish functional acceptance, runtime behavior or visual quality. KPA is static: compatible, incompatible and indeterminate findings describe supported checks, not a complete application verdict."],
                ["Implemented now; planned next", "KPA provides semantic discovery and description, architectural analysis, diagnostic guidance, report comparison and an optional assignment-scoped perspective. That perspective annotates responsibility without changing whether a finding is compatible, incompatible or indeterminate. Richer domain-oriented perspectives and runtime analysis are planned, not implemented."]
            ]
        }
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: AIContentPageIC.declaration.identity.id,
        UIdefinition: () => ({default: {
            shell: {
                parent: this, className: "BasicInteractionComponent",
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {
                    display: "grid", gridTemplateColumns: breakpoint === "screen" ? "240px minmax(0, 1fr) 260px" : breakpoint === "laptop" ? "200px minmax(0, 1fr)" : "minmax(0, 1fr)",
                    gridTemplateAreas: breakpoint === "screen" ? '"sidebar main exploration"' : breakpoint === "laptop" ? '"sidebar main" "sidebar exploration"' : '"sidebar" "main" "exploration"',
                    maxWidth: "2048px", margin: "0 auto", alignItems: "start", gap: breakpoint === "mobile" ? "12px" : breakpoint === "laptop" ? "16px" : "24px", width: "100%", padding: breakpoint === "mobile" ? "8px" : breakpoint === "laptop" ? "16px" : "24px", boxSizing: "border-box"
                }}))
            },
            sidebar: {
                parent: "shell", className: "SidebarIC",
                subscriptions: {outbound: [{intentType: "refreshSelection", sourceLayer: "AIContentPageIC", targetLayer: "SidebarIC"}]},
                contractFulfillment: {layerContracts: {SidebarIC: {value: {headers: this.#headers, items: this.#items}, binding: {selectedItemId: () => this.#selectedItemId}, callback: {}}}},
                style: [{when: {}, style: {gridArea: "sidebar", width: "100%", minWidth: "0"}}]
            },
            mainContent: {
                parent: "shell", className: "FabElement",
                style: [{when: {}, style: {gridArea: "main", display: "grid", gap: "24px", minWidth: "0", width: "100%", maxWidth: "1500px", boxSizing: "border-box"}}]
            },
            content: {parent: "mainContent", className: "FabElement", parameters: {tag: "article", innerHTML: async () => this.#contentMarkup()}, events: [
                {event: "click", function: async event => {
                    const target = event.target.closest("[data-ai-target]")
                    if (target) await this.#selectPage(target.dataset.aiTarget)
                    if (event.target.closest("[data-margherita]")) {
                        this.#margheritaSituation = event.target.closest("[data-margherita]").dataset.margherita
                        await this.#interactionComponent.refreshInteractionComponent("content")
                    }
                    if (event.target.closest("[data-access]")) {
                        this.#accessSituation = event.target.closest("[data-access]").dataset.access
                        await this.#interactionComponent.refreshInteractionComponent("content")
                    }
                }}
            ], style: [{when: {}, style: {display: async () => this.#pageActive && this.#selectedItemId !== "engineeringApproach" ? "grid" : "none", gap: "24px", minWidth: "0", width: "100%", boxSizing: "border-box"}}]},
            engineeringApproach: {
                parent: "mainContent",
                className: "EngineeringApproachIC",
                style: [{when: {}, style: {display: async () => this.#pageActive && this.#selectedItemId === "engineeringApproach" ? "block" : "none", width: "100%", minWidth: "0"}}]
            },
            exploration: {
                parent: "shell", className: "FabElement",
                parameters: {tag: "aside", innerHTML: () => this.#explorationMarkup()},
                events: [{event: "click", function: async event => {
                    const target = event.target.closest("[data-ai-target]")
                    if (target) await this.#selectPage(target.dataset.aiTarget)
                }}],
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {gridArea: "exploration", minWidth: "0", width: "100%", gridColumn: breakpoint === "laptop" ? "2" : "auto", position: breakpoint === "screen" ? "sticky" : "static", top: "24px", boxSizing: "border-box"}}))
            }
        }}),
        actions: {
            setPageActive: async () => await this.#enqueueTransition(async () => await this.#setPageActive(true)),
            setPageInactive: async () => await this.#enqueueTransition(async () => await this.#setPageActive(false)),
            selectPage: async ({id}) => await this.#selectPage(id),
            forwardPizzaDemoVisibilityChanged: async ({visible}) => {
                const response = await this.#interactionComponent.intent2Owner({
                    type: "pizzaDemoVisibilityChanged",
                    intent: {visible},
                    async: true
                })
                if (response?.outcome !== "executed") throw new Error("AIContentPageIC | pizza presentation request was not delivered to its owner")
                return response
            }
        }
    })

    #enqueueTransition(action) {
        const transition = this.#transition.then(action, action)
        this.#transition = transition.catch(() => {})
        return transition
    }

    async #selectPage(id) {
        if (id === "agentPrompt" || id === "pizzaFactory" || id === "runtimeExplorer" || id === "protocol") {
            return await this.#select(id)
        }
        return await this.#enqueueTransition(async () => await this.#select(id))
    }

    async #setPageActive(active) {
        if (this.#pageActive === active) return {outcome: "executed", context: {unchanged: true}}
        if (this.#selectedItemId === "engineeringApproach") await this.#setEngineeringActive(active)
        this.#pageActive = active
        await this.#interactionComponent.refreshInteractionComponent("content")
        await this.#interactionComponent.refreshInteractionComponent("engineeringApproach")
        return {outcome: "executed", context: {active}}
    }

    async #setEngineeringActive(active) {
        const response = await this.#interactionComponent.sendIntent({
            recipient: this.#interactionComponent.getInteractionComponent("engineeringApproach"),
            intentType: active ? "activate" : "deactivate",
            intent: {},
            async: true
        })
        if (response?.outcome !== "executed") {
            throw new Error(`AIContentPageIC | Engineering Approach ${active ? "activation" : "deactivation"} was not executed`)
        }
        return response
    }

    async #select(id) {
        if (id === "agentPrompt" || id === "pizzaFactory" || id === "runtimeExplorer" || id === "protocol") {
            await this.#interactionComponent.intent2Owner({type: "documentationNavigate", intent: {id}})
            return
        }
        if (!this.#pages[id]) return {outcome: "ignored", context: {reason: "unknownAIPage", id}}
        if (this.#selectedItemId === id) return {outcome: "ignored", context: {reason: "pageAlreadySelected", id}}
        const wasEngineeringApproach = this.#selectedItemId === "engineeringApproach"
        if (this.#pageActive && wasEngineeringApproach) await this.#setEngineeringActive(false)
        this.#selectedItemId = id
        await this.#interactionComponent.refreshInteractionComponent("content")
        await this.#interactionComponent.refreshInteractionComponent("engineeringApproach")
        await this.#interactionComponent.refreshInteractionComponent("exploration")
        await this.#interactionComponent.sendIntent({recipient: this.#interactionComponent.getInteractionComponent("sidebar"), targetLayer: "SidebarIC", intentType: "refreshSelection", intent: {}})
        if (this.#pageActive && id === "engineeringApproach") {
            await this.#setEngineeringActive(true)
        }
    }

    #contentMarkup() {
        const page = this.#pages[this.#selectedItemId]
        const grid = this.#selectedItemId === "knowledgeModel" ? "display:flex;flex-wrap:wrap;gap:24px;align-items:flex-start" : "display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:24px;align-items:start"
        let markup = '<header style="display:grid;gap:0"><h1 class="kuinu-page-title">' + this.#escape(page.title) + '</h1><span aria-hidden="true" class="kuinu-title-accent"></span></header>'
        let intro = '<div style="display:grid;gap:16px;' + (this.#selectedItemId === "knowledgeModel" ? "flex:2 1 280px;min-width:0" : "") + '"><h2 class="kuinu-page-subtitle">' + this.#escape(page.keyMessage) + '</h2>'
        if (page.subtitle) intro += '<p class="kuinu-page-subtitle">' + this.#escape(page.subtitle) + '</p>'
        intro += '<p class="kuinu-page-flow">' + this.#escape(page.intro) + '</p>'
        if (page.summary.length) intro += '<div style="display:grid;gap:8px">' + page.summary.map(([name, text], index) => '<div style="display:grid;grid-template-columns:8px minmax(0,1fr);gap:10px;padding:12px;background:#F3F4EF;border-radius:6px"><span aria-hidden="true" style="width:7px;height:7px;border-radius:50%;background:#91AD00;margin-top:9px"></span><div class="kuinu-page-flow"><strong style="display:block;color:#252923">' + this.#escape(name) + '</strong>' + this.#escape(text) + '</div></div>').join("") + '</div>'
        intro += '</div>'
        markup += '<section style="' + grid + '">' + intro + (page.illustrations.length ? '<div style="display:grid;align-content:start;align-self:start;gap:16px;min-width:0;' + (this.#selectedItemId === "knowledgeModel" ? "flex:3 1 420px" : "") + '">' + page.illustrations.map(id => this.#illustration(id)).join("") + '</div>' : '') + '</section>'
        if (this.#selectedItemId === "overview") markup += '<p class="kuinu-page-flow" style="font-weight:700">Kuinu does not just integrate artificial intelligence. It creates an architectural foundation for collaboration between different forms of intelligence.</p>'
        if (this.#selectedItemId === "knowledgeModel") markup += this.#knowledgeMarkup()
        else if (page.sections.length) markup += '<section style="display:grid;gap:16px;border-top:1px solid #d9ddd4;padding-top:24px"><h2 class="kuinu-page-subtitle">Architectural principles</h2><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:14px">' + page.sections.map(([heading, text], index) => '<section style="display:grid;align-content:start;gap:10px;border:1px solid #d9ddd4;border-radius:8px;padding:18px"><span aria-hidden="true" style="display:grid;place-items:center;width:32px;height:32px;border-radius:5px;background:' + ["#EAE3F3","#F4EFE4","#E7F0F8","#DDEDEA"][index % 4] + ';color:#414141;font-weight:700">' + String(index + 1).padStart(2,"0") + '</span><h3 class="kuinu-page-subtitle">' + this.#escape(heading) + '</h3><p class="kuinu-page-flow">' + this.#escape(text) + '</p></section>').join("") + '</div></section>'
        if (this.#selectedItemId === "principlesProtocol") markup += '<aside style="padding:20px;border-left:4px solid #91AD00;background:#F4EFE4"><strong class="kuinu-page-subtitle">The Kuinu Protocol</strong><p class="kuinu-page-flow" style="margin-top:8px">Explore the architectural concepts, declarations, communication mechanisms and technical contracts behind Kuinu.</p></aside>'
        return markup
    }

    #explorationMarkup() {
        const page = this.#pages[this.#selectedItemId]
        if (page.related.length) {
            const destinations = {agentPrompt: ["Semantic Discovery", "See how AI interprets declared application knowledge.", "demo"], pizzaFactory: ["Component Orchestration", "Experience human and agentic workflow control.", "demo"], runtimeExplorer: ["Runtime Explorer", "Inspect runtime ownership and semantic relationships."], protocol: ["Kuinu Protocol", "Explore authentic component protocol declarations.", "code"]}
            return '<nav aria-label="Related navigation" style="display:grid;gap:12px;border-left:1px solid #d9ddd4;padding-left:16px"><h2 class="kuinu-page-subtitle">Explore this in Kuinu</h2><div style="' + 'display:grid;gap:10px' + '">' + page.related.map(([id, label]) => {
                const destination = destinations[id] || [label, this.#pages[id]?.keyMessage || ""]
                const kind = destination[2] || "link"
                const icon = this.#explorationIcon(kind)
                return '<button type="button" data-ai-target="' + this.#escape(id) + '" style="display:flex;align-items:center;gap:12px;text-align:left;border:1px solid #d9ddd4;border-radius:6px;padding:14px;background:#fff;color:#252923;cursor:pointer">' + icon + '<span style="flex:1;min-width:0"><strong style="display:block">' + this.#escape(destination[0]) + '</strong><span style="display:block;font-size:14px;color:#62675f;margin-top:4px">' + this.#escape(destination[1]) + '</span></span></button>'
            }).join("") + '</div></nav>'
        }
        return ""
    }

    #explorationIcon(kind) {
        const appearances = {
            link: {label: "Link", color: "#E4EDE4", path: '<path d="M4 12h16m-6-6 6 6-6 6"/>'},
            code: {label: "Code", color: "#E7F0F8", path: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6M14 4l-4 16"/>'},
            demo: {label: "Demo or proof of concept", color: "#F4EFE4", path: '<path d="m8 5 12 7-12 7z"/>'}
        }
        const appearance = appearances[kind]
        return '<span title="' + appearance.label + '" style="display:grid;place-items:center;flex:0 0 28px;width:28px;height:28px;border-radius:5px;background:' + appearance.color + ';color:#414141"><svg role="img" aria-label="' + appearance.label + '" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + appearance.path + '</svg></span>'
    }

    #knowledgeMarkup() {
        let html = '<section style="display:grid;gap:12px;border-top:1px solid #d9ddd4;padding-top:24px"><h2 class="kuinu-page-subtitle">1 — Semantic knowledge</h2><p class="kuinu-page-flow"><strong>From technical structures to meaningful knowledge.</strong></p>' + this.#illustration("KM-01") +
            '<p class="kuinu-page-flow">A traditional technical model describes entities and relationships primarily for execution. A semantic knowledge model additionally describes what entities mean and how they relate to the application domain. The Pizza domain graph is illustrative, not a claim that every depicted relationship exists in the current implementation.</p></section>'

        html += '<section style="display:grid;gap:12px;border-top:1px solid #d9ddd4;padding-top:24px"><h2 class="kuinu-page-subtitle">2 — Declarative and runtime knowledge</h2><p class="kuinu-page-flow"><strong>The application describes its world. The runtime describes its current reality.</strong></p>' +
            '<div style="display:flex;flex-wrap:wrap;gap:8px"><button type="button" data-margherita="t0" style="border:0;border-radius:5px;padding:8px 12px;background:' + (this.#margheritaSituation === "t0" ? "#C7F000" : "#F3F4EF") + '">t₀ — Dairy mozzarella</button><button type="button" data-margherita="t1" style="border:0;border-radius:5px;padding:8px 12px;background:' + (this.#margheritaSituation === "t1" ? "#C7F000" : "#F3F4EF") + '">t₁ — Vegan recipe</button></div>' +
            this.#illustration(this.#margheritaSituation === "t0" ? "KM-02a" : "KM-02b") +
            '<p class="kuinu-page-flow"><strong>Illustrative agent question:</strong> “Is the Pizza Margherita vegan?”</p><p class="kuinu-page-flow"><strong>Deterministic response:</strong> ' + (this.#margheritaSituation === "t0" ? "No. The current Margherita recipe contains dairy mozzarella. It is vegetarian, but not vegan." : "Yes. The current Margherita recipe uses exclusively vegan ingredients, including plant-based cheese.") + '</p>' +
            '<p class="kuinu-page-flow">Architectural declarations establish an initial understanding. Runtime context can evolve as applications change. AI interprets authoritative application knowledge; it does not decide or own the effective reality.</p></section>'

        html += '<section style="display:grid;gap:12px;border-top:1px solid #d9ddd4;padding-top:24px"><h2 class="kuinu-page-subtitle">3 — Knowledge evolution</h2><p class="kuinu-page-flow"><strong>From declared architecture to evolving runtime knowledge.</strong></p>' + this.#illustration("KM-03") +
            '<p class="kuinu-page-flow">Distinguish declared knowledge, initial runtime context, evolving runtime context and effective knowledge at a given time: <strong>K_effective(t) = resolve(K_declared, C_runtime(t))</strong>. This conceptual relationship describes resolution; it does not introduce a new API. Runtime context can enrich, refine, replace or invalidate individual pieces of information.</p></section>'

        html += '<section style="display:grid;gap:12px;border-top:1px solid #d9ddd4;padding-top:24px"><h2 class="kuinu-page-subtitle">4 — Federated enterprise knowledge</h2><p class="kuinu-page-flow"><strong>Knowledge is maintained where it belongs. Intelligence discovers it where it needs it.</strong></p>' + this.#illustration("KM-04") +
            '<aside style="display:grid;gap:8px;padding:16px;background:#F4EFE4;border-radius:6px"><strong>Cumulative semantics:</strong> knowledge combines the semantics of individual architectural participants.<strong>Declarative and runtime knowledge:</strong> declarations describe what exists; runtime knowledge describes the current reality.<strong>No separate knowledge libraries:</strong> Kuinu knowledge originates in concepts and participants rather than a separately maintained AI model.</aside>' +
            '<p class="kuinu-page-flow">Illustrative scenario: Why is this payment on hold? An enterprise architect maintains shared financial concepts, a Payments domain specializes them, and a Risk engineer maintains risk classification and assessment capabilities. An AI agent discovers only the relevant inherited and cross-domain knowledge within its accessible scope. An illustrative consolidated understanding is: “The payment is awaiting a required review following an elevated risk assessment.” This is an enterprise scenario, not an existing payment application.</p>' +
            '<p class="kuinu-page-flow">Knowledge is maintained at its source. Humans evolve declarations and semantics alongside the application; individual domains remain specialized while sharing inherited concepts. Discovery remains subject to accessibility and authorization boundaries.</p></section>'

        html += '<section style="display:grid;gap:12px;border-top:1px solid #d9ddd4;padding-top:24px"><h2 class="kuinu-page-subtitle">5 — Knowledge and executables</h2><p class="kuinu-page-flow"><strong>The concepts that describe the application are also the concepts that make it work.</strong></p>' + this.#illustration("KM-05") +
            '<p class="kuinu-page-flow">Architectural participants provide identity, semantics, relationships, contracts and runtime context on the knowledge side; actions, services, state transitions and business behavior belong to the executable side of the same identity. A participant can discover knowledge and interact with appropriately exposed capabilities. Traditional integrations often maintain separate descriptions of functions and APIs; Kuinu keeps meaning and behavior within the same architectural identity.</p>' +
            '<p class="kuinu-page-flow">Knowledge discovery allows AI to understand available capabilities. The executable perspective allows it to participate through declared mechanisms. External knowledge sources can complement the architecture, but the architecture itself needs no parallel executable knowledge library.</p></section>'

        html += '<section style="display:grid;gap:12px;border-top:1px solid #d9ddd4;padding-top:24px"><h2 class="kuinu-page-subtitle">6 — Data access and application interaction</h2><p class="kuinu-page-flow"><strong>Discover knowledge. Access information. Participate in workflows.</strong></p>' +
            '<div style="display:flex;flex-wrap:wrap;gap:8px"><button type="button" data-access="data" style="border:0;border-radius:5px;padding:8px 12px;background:' + (this.#accessSituation === "data" ? "#C7F000" : "#F3F4EF") + '">A — Access data</button><button type="button" data-access="interaction" style="border:0;border-radius:5px;padding:8px 12px;background:' + (this.#accessSituation === "interaction" ? "#C7F000" : "#F3F4EF") + '">B — Interact with components</button></div>' +
            this.#illustration(this.#accessSituation === "data" ? "KM-06a" : "KM-06b") +
            (this.#accessSituation === "data"
                ? '<p class="kuinu-page-flow"><strong>Objective:</strong> “Why is this payment on hold?”</p><pre style="margin:0;padding:14px;background:#111;color:#C7F000;white-space:pre-wrap">getPaymentStatus\npaymentId: "P-1042"\nResult: success\nstatus: "onHold"\nreason: "riskReviewRequired"</pre>'
                : '<p class="kuinu-page-flow"><strong>Objective:</strong> “Request a review of this payment.”</p><pre style="margin:0;padding:14px;background:#111;color:#C7F000;white-space:pre-wrap">requestPaymentReview\npaymentId: "P-1042"\nResult: success\nreviewId: "R-2081"\nstatus: "reviewRequested"</pre>') +
            '<p class="kuinu-page-flow">These are illustrative business capabilities, not literal Kuinu API signatures. Exposure is governed by semantic declarations, structure and relationships, exposed data and runtime context, information requests, intents, named services and events. Not every mechanism is automatically accessible to an external AI agent.</p>' +
            '<p class="kuinu-page-flow">For data access, the application determines what information is accessible. For workflow interaction, AI participates through declared capabilities; authorization, contract validation, state and business logic remain application responsibilities. Knowledge connects understanding, information access and interaction.</p></section>'

        html += '<p class="kuinu-page-flow"><strong>The application is its own knowledge foundation.</strong> Its architecture provides meaning, its runtime provides context, its contracts provide boundaries and its executables provide capabilities. Humans maintain and evolve it; AI discovers, understands and interacts with it.</p>'
        return html
    }

    #illustration(id) {
        const [filename, alt] = illustrations[id]
        const url = new URL(filename, resources)
        return '<figure style="margin:0;display:grid;gap:8px;min-width:0"><img src="' + url.href + '" alt="' + this.#escape(alt) + '"' + (id === "KM-00" ? ' onerror="this.onerror=null;this.src=\'' + new URL(illustrations["KM-01"][0], resources).href + '\'"' : '') + ' style="display:block;width:100%;max-height:' + (id === "AI-08" ? "220px" : id === "KM-00" ? "none" : "520px") + ';height:auto;object-fit:contain;object-position:center top"><figcaption style="font-size:13px;color:#62675f">' + this.#escape(alt) + '</figcaption></figure>'
    }

    #escape(value) {
        return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")
    }
}
