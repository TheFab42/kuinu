import { InteractionComponent } from "kuinu/InteractionComponent.js"

const resources = new URL("../resources/", import.meta.url)
const lifecycleImage = new URL("engineering-cycle.png", resources).href
const designImage = new URL("pizza-ordering-design.png", resources).href
const blueprintURL = new URL("engineering-approach.blueprint.json", resources)

const tabs = [
    ["idea", "Idea"],
    ["design", "Design"],
    ["blueprint", "Kuinu Blueprint"],
    ["implementAndVerify", "Implement & Verify"],
    ["reviewAndEvolve", "Review & Evolve"]
]

export class EngineeringApproachIC extends InteractionComponent {
    static declaration = {
        identity: {id: "EngineeringApproachIC", name: "Engineering Approach", type: "InteractionComponent"},
        semantics: {
            purpose: "Present the Kuinu engineering lifecycle and pizza-ordering acceptance scenario",
            description: "Connects authoritative Academy knowledge to approved design, implementation, verification and creative evolution."
        },
        layer: {
            intentContract: {
                inbound: {
                    activate: {},
                    deactivate: {},
                    selectTab: {parameters: {id: {dataType: "string"}}}
                },
                outbound: {
                    activate: {},
                    deactivate: {},
                    refreshProjection: {},
                    pizzaDemoVisibilityChanged: {parameters: {visible: {dataType: "boolean"}}}
                }
            },
            subscriptions: {
                refreshBlueprintProjection: {
                    target: {entity: "BlueprintProjectionIC"},
                    scope: "owned",
                    direction: "outbound",
                    intents: ["refreshProjection"]
                }
            },
            intentMapping: {inbound: {activate: [{action: "activate"}], deactivate: [{action: "deactivate"}], selectTab: [{action: "selectTab"}]}},
            dataModel: {},
            stateMachine: {
                defaultState: "Inactive",
                rules: {
                    Inactive: {
                        definition: {id: 0, priority: 0},
                        actions: {activate: {target: "Active", action: "activate"}}
                    },
                    Active: {
                        definition: {id: 1, priority: 0},
                        actions: {
                            activate: {action: "activate"},
                            deactivate: {target: "Inactive", action: "deactivate"},
                            selectTab: {action: "selectTab"}
                        }
                    }
                }
            }
        }
    }

    #active = false
    #activeTab = "idea"
    #blueprint = null
    #blueprintLoading = false
    #blueprintError = ""
    #blueprintPromise = null
    #transition = Promise.resolve()

    #interactionComponent = this.defineInteractionComponent({
        layer: EngineeringApproachIC.declaration.identity.id,
        UIdefinition: () => ({default: {
            article: {
                parent: this,
                className: "FabElement",
                style: [{when: {}, style: {display: async () => this.#active ? "grid" : "none", gap: "20px", width: "100%", minWidth: "0", color: "#252923"}}]
            },
            header: {
                parent: "article",
                className: "FabElement",
                parameters: {tag: "section", innerHTML: () => this.#headerMarkup()},
                style: [{when: {}, style: {display: "grid", gap: "12px", width: "100%", minWidth: "0"}}]
            },
            tabList: {
                parent: "article",
                className: "FabElement",
                parameters: {tag: "div", role: "tablist", accessibleLabel: "Engineering approach phases", innerHTML: () => this.#tabsMarkup()},
                events: [{event: "click", function: async event => {
                    const button = event.target.closest("[data-engineering-tab]")
                    if (button) await this.#selectTab(button.dataset.engineeringTab)
                }}, {event: "keydown", function: async event => {
                    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return
                    const selectedIndex = tabs.findIndex(([id]) => id === this.#activeTab)
                    const index = event.key === "Home" ? 0
                        : event.key === "End" ? tabs.length - 1
                        : (selectedIndex + (event.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length
                    event.preventDefault()
                    await this.#selectTab(tabs[index][0])
                    document.getElementById(`engineering-tab-${tabs[index][0]}`)?.focus()
                }}],
                style: [{when: {}, style: {display: "flex", flexWrap: "wrap", gap: "8px", padding: "8px", borderRadius: "8px", background: "#F3F4EF"}}]
            },
            panel: {
                parent: "article",
                className: "FabElement",
                parameters: {tag: "section", role: "tabpanel", id: "engineering-panel", innerHTML: () => this.#panelMarkup()},
                style: [{when: {}, style: {display: "grid", gap: "14px", width: "100%", minWidth: "0"}}]
            },
            blueprintProjection: {
                parent: "article",
                className: "BlueprintProjectionIC",
                contractFulfillment: {binding: {
                    blueprint: () => this.#blueprint,
                    active: () => this.#active && this.#activeTab === "blueprint" && Boolean(this.#blueprint)
                }},
                style: [{when: {}, style: {width: "100%", minWidth: "0"}}]
            }
        }}),
        actions: {
            activate: async () => await this.#enqueueTransition(async () => await this.#activate()),
            deactivate: async () => await this.#enqueueTransition(async () => await this.#deactivate()),
            selectTab: async ({id}) => await this.#selectTab(id)
        }
    })

    #enqueueTransition(action) {
        const transition = this.#transition.then(action, action)
        this.#transition = transition.catch(() => {})
        return transition
    }

    async #activate() {
        this.#active = true
        await this.#refresh()
        await this.#emitVisibility(this.#activeTab === "implementAndVerify")
    }

    async #deactivate() {
        const wasVisible = this.#active && this.#activeTab === "implementAndVerify"
        this.#active = false
        await this.#refresh()
        if (wasVisible) await this.#emitVisibility(false)
    }

    async #selectTab(id) {
        return await this.#enqueueTransition(async () => await this.#applyTab(id))
    }

    async #applyTab(id) {
        if (!tabs.some(([tabId]) => tabId === id)) throw new Error(`EngineeringApproachIC | unknown tab: ${id}`)
        const wasDemoVisible = this.#active && this.#activeTab === "implementAndVerify"
        this.#activeTab = id
        if (id === "blueprint" || id === "reviewAndEvolve") await this.#loadBlueprint()
        await this.#refresh()
        const isDemoVisible = this.#active && this.#activeTab === "implementAndVerify"
        if (wasDemoVisible !== isDemoVisible) await this.#emitVisibility(isDemoVisible)
    }

    async #loadBlueprint() {
        if (this.#blueprint) return
        if (this.#blueprintPromise) return await this.#blueprintPromise
        this.#blueprintLoading = true
        this.#blueprintError = ""
        this.#blueprintPromise = (async () => {
            await this.#refresh()
            try {
                const response = await fetch(blueprintURL)
                if (!response.ok) throw new Error(`HTTP ${response.status} while loading the canonical Blueprint`)
                const blueprint = await response.json()
                if (!blueprint || !Array.isArray(blueprint.participants) || !Array.isArray(blueprint.requirements)) {
                    throw new TypeError("Canonical Blueprint is missing required participant or requirement data")
                }
                this.#blueprint = blueprint
            } catch (error) {
                this.#blueprintError = error instanceof Error ? error.message : String(error)
                console.error("EngineeringApproachIC | canonical Blueprint load failed", error)
            } finally {
                this.#blueprintLoading = false
                this.#blueprintPromise = null
                await this.#refresh()
            }
        })()
        return await this.#blueprintPromise
    }

    async #refresh() {
        await this.#interactionComponent.refreshInteractionComponent("article")
        await this.#interactionComponent.refreshInteractionComponent("header")
        await this.#interactionComponent.refreshInteractionComponent("tabList")
        await this.#interactionComponent.refreshInteractionComponent("panel")
        const response = await this.#interactionComponent.sendIntent({
            recipient: this.#interactionComponent.getInteractionComponent("blueprintProjection"),
            intentType: "refreshProjection",
            intent: {},
            async: true
        })
        if (response?.outcome !== "executed") throw new Error("EngineeringApproachIC | Blueprint projection refresh was not executed")
    }

    #headerMarkup() {
        return `<header style="display:grid;gap:8px"><h1 class="kuinu-page-title" style="margin:0">Engineering Approach</h1><span aria-hidden="true" class="kuinu-title-accent"></span>
            <h2 class="kuinu-page-subtitle" style="margin:0">Build shared understanding. Then build software.</h2>
            <p class="kuinu-page-flow" style="margin:0">Idea begins the cycle. Design iterates requirements and source-grounded architecture into an approved Blueprint; Implement &amp; Verify establishes executable behavior, while independent Review &amp; Evolve feeds new understanding back into Design and the Academy.</p>
            <figure style="display:grid;gap:8px;margin:0"><img src="${lifecycleImage}" alt="Idea, Design, Blueprint, Implement & Verify, and Review & Evolve, with bidirectional knowledge exchange with the Kuinu Academy and Creative Evolution." style="display:block;width:100%;height:auto;max-height:500px;object-fit:contain;object-position:center top"><figcaption style="font-size:13px;color:#62675f">The engineering cycle is iterative; knowledge exchange with the Academy is bidirectional.</figcaption></figure></header>`
    }

    #tabsMarkup() {
        return tabs.map(([id, label]) => {
            const selected = this.#activeTab === id
            return `<button type="button" role="tab" aria-selected="${selected}" aria-controls="engineering-panel" tabindex="${selected ? 0 : -1}" id="engineering-tab-${id}" data-engineering-tab="${id}" style="border:1px solid ${selected ? "#718900" : "#d9ddd4"};border-radius:6px;padding:9px 13px;background:${selected ? "#C7F000" : "#fff"};color:#252923;font:inherit;font-weight:${selected ? "700" : "500"};cursor:pointer">${label}</button>`
        }).join("")
    }

    #panelMarkup() {
        if (!this.#active) return ""
        if (this.#activeTab === "idea") {
            return `<section style="display:grid;gap:12px;padding:18px;border:1px solid #dfe3da;border-radius:9px;background:#fff"><h2 class="kuinu-page-subtitle" style="margin:0">The idea</h2>
                <p class="kuinu-page-flow" style="margin:0">Create a small, local pizza-ordering experience that makes the engineering cycle tangible: choose a fictional store, select pizzas, review a cart, and watch a bicycle delivery meet a playful but deterministic interruption. An idea is a starting point; Design turns it into agreed functional intent.</p>
                <p class="kuinu-page-flow" style="margin:0">No payment, authentication, external map, backend or real delivery is involved. The scenario is an acceptance test for the approved application design, not a second source of business logic.</p>
                <p class="kuinu-page-flow" style="margin:0"><strong>Academy guidance:</strong> engineeringCycle treats Idea as the unnumbered starting point and Design as collaborative iteration, with bidirectional knowledge exchange.</p></section>`
        }
        if (this.#activeTab === "design") {
            return `<section style="display:grid;gap:12px;padding:18px;border:1px solid #dfe3da;border-radius:9px;background:#fff"><h2 class="kuinu-page-subtitle" style="margin:0">Design decisions</h2>
                <p class="kuinu-page-flow" style="margin:0">The PizzaOrderingOrchestrator owns business state, validation, the order snapshot and delivery timer. A purely structural PizzaOrderingLayoutIC composes distinct interaction-component classes and exposes selected participants through its public output contract. Collection manages repeated rows with item-scoped fulfillment.</p>
                <aside style="display:grid;gap:7px;padding:14px;border-left:4px solid #718900;background:#F4EFE4"><strong>Composition sovereignty &amp; encapsulation</strong><span class="kuinu-page-flow">Interaction stays within declared ownership, compatible contracts and authorized subscriptions. External participants use explicitly exposed contracts; private descendants do not communicate across branches. No forwarding proxy or generic peer addressing is introduced.</span></aside>
                <p class="kuinu-page-flow" style="margin:0"><strong>Execution authorization:</strong> implement inside the approved application scope, preserve established contracts, and return consequential unapproved decisions to Design. No framework change is required for this composition.</p>
                <figure style="display:grid;gap:8px;margin:0"><img src="${designImage}" alt="Approved functional sketch for the pizza-ordering workflow." style="display:block;width:100%;height:auto;object-fit:contain"><figcaption style="font-size:13px;color:#62675f">Maintainer-approved pizza-ordering design sketch.</figcaption></figure></section>`
        }
        if (this.#activeTab === "blueprint") {
            if (this.#blueprintLoading) return '<p role="status" class="kuinu-page-flow">Loading the canonical Blueprint…</p>'
            if (this.#blueprintError) return `<p role="alert" class="kuinu-page-flow" style="padding:14px;border-left:4px solid #9a4c24;background:#f8e9d8">Unable to load the canonical Blueprint: ${this.#escape(this.#blueprintError)}</p>`
            return '<p class="kuinu-page-flow">The participant declarations, relationships, workflows, decisions and complete JSON below are projections of the same consolidated Blueprint.</p>'
        }
        if (this.#activeTab === "implementAndVerify") {
            return `<section style="display:grid;gap:12px;padding:18px;border:1px solid #dfe3da;border-radius:9px;background:#fff"><h2 class="kuinu-page-subtitle" style="margin:0">Implement & Verify</h2>
                <p class="kuinu-page-flow" style="margin:0">The live four-stage ordering experience is presented below this page by its independent Orchestrator. Selecting another Engineering Approach tab withdraws that presentation and cancels an active delivery timer. KPA and runtime verification complement functional acceptance; neither substitutes for the other.</p>
                <h3 style="margin:0;font-size:16px">Verification evidence</h3>${this.#verificationMarkup()}</section>`
        }
        return this.#reviewMarkup()
    }

    #reviewMarkup() {
        if (this.#blueprintLoading) return '<p role="status" class="kuinu-page-flow">Loading approved acceptance criteria…</p>'
        if (this.#blueprintError) return `<p role="alert" class="kuinu-page-flow">Unable to load acceptance criteria: ${this.#escape(this.#blueprintError)}</p>`
        const acceptance = this.#blueprint?.acceptance ?? []
        const criteria = acceptance.map(item => `<li style="min-width:0;overflow-wrap:anywhere"><strong>${this.#escape(item.criterion)}</strong><p class="kuinu-page-flow" style="margin:5px 0 0"><strong>Verification:</strong> ${this.#escape(item.verification)}</p></li>`).join("")
        return `<section style="display:grid;gap:12px;width:100%;min-width:0;box-sizing:border-box;padding:18px;border:1px solid #dfe3da;border-radius:9px;background:#fff">
            <h2 class="kuinu-page-subtitle" style="margin:0;min-width:0;overflow-wrap:anywhere">Review & Evolve</h2>
            <h3 style="margin:0;font-size:16px;min-width:0;overflow-wrap:anywhere">Functional acceptance</h3><ul style="display:grid;gap:7px;width:100%;min-width:0;box-sizing:border-box;margin:0;padding-left:22px;overflow-wrap:anywhere">${criteria}</ul>
            <h3 style="margin:0;font-size:16px">Independent architectural evidence</h3>${this.#verificationMarkup()}
            <aside style="display:grid;gap:7px;padding:14px;border-left:4px solid #718900;background:#F4EFE4"><strong>💡 Creative Evolution</strong><p class="kuinu-page-flow" style="margin:0">A working solution can inspire new understanding and new ideas. Distinguish correction, refinement and new functional intent; preserve unaffected capabilities and evidence, and return consequential new decisions to Design.</p><span class="kuinu-page-flow">YAY! Just one more thing... 🍕</span></aside>
        </section>`
    }

    #verificationMarkup() {
        return `<div style="display:grid;gap:8px">
            <p class="kuinu-page-flow" style="margin:0"><strong>Blueprint:</strong> 17 requirements, 17 participants, 54 relationships, 9 workflows, 14 decisions and 17 acceptance cases; the served JSON is byte-identical to the canonical Blueprint. The composition regression test passes.</p>
            <p class="kuinu-page-flow" style="margin:0"><strong>Browser:</strong> selected Kuinu Kitchen and Margherita, reviewed ingredients, changed quantity from 1 to 2 ($12.50 to $25.00), and completed the order. After 4.3 seconds delivery intercepted with both Kuinu images and the exact apology; Order Again reset to empty store selection.</p>
            <p class="kuinu-page-flow" style="margin:0"><strong>Lifecycle and layout:</strong> hiding during delivery cancelled the timer; returning resumed delivery and interception followed after about four seconds. At 375x812 the document scroll and client widths matched (360px). At 1440x900 the navigation shell extends 10px beyond the document client width (1435px scroll width versus 1425px client width); this screen-breakpoint issue remains outside the authorized laptop correction.</p>
            <p class="kuinu-page-flow" style="margin:0"><strong>KPA reports:</strong> using the same analyzer, baseline 1,693 compatible / 0 incompatible / 13 indeterminate; candidate 1,774 / 0 / 15. Comparison: 88 added findings, 5 removed (not treated as corrections), 0 changed, 2 ambiguous repeated sites and 0 new incompatibilities. Coverage increased from 109 to 120 parsed files and 269 to 326 compatibility checks.</p>
            <p class="kuinu-page-flow" style="margin:0"><strong>Limitations:</strong> KPA tests pass 77/77. The full suite passes 148/159; 11 failures remain across Collection (5), component documentation/catalog (1), layer declaration (1), pizza PoC assertions (1) and structural discovery (3); an unmodified-baseline comparison is not established, and runtime structural-discovery behavior remains unverified. The static server returns HTTP 501 for the Demo API POST, which the existing handler catches. Navigation corrections were separately authorized outside the pizza Blueprint.</p>
        </div>`
    }

    async #emitVisibility(visible) {
        const response = await this.#interactionComponent.intent2Owner({
            type: "pizzaDemoVisibilityChanged",
            intent: {visible},
            async: true
        })
        if (response?.outcome !== "executed") throw new Error("EngineeringApproachIC | visibility change was not delivered to its owner")
    }

    #escape(value) {
        return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")
    }
}
