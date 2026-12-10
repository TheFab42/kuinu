import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class LandingPage extends InteractionComponent {
    static declaration = {
        layer: "LandingPage",
        semantics: {purpose: "Introduce Kuinu and its five architectural principles"},
        intentContract: {inbound: {clicked: {}}, outbound: {explore: {}}}
    }

    #pillars = [
        {id: "governance", title: "Architectural Governance", annotation: "Define architectural boundaries, contracts and dependencies that are enforced at runtime."},
        {id: "protocol", title: "Universal Protocol", annotation: "A common language of contracts, intents and responses."},
        {id: "composition", title: "Modular Composition", annotation: "Build complex applications from reusable, extensible entities."},
        {id: "agent", title: "Agentic Interaction", annotation: "Combine deterministic execution with intelligent orchestration."},
        {id: "developer", title: "Developer Empowerment", annotation: "Develop faster. Stay in charge."}
    ]
    
    #styles(style) {
        return ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: style(breakpoint)}))
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: LandingPage.declaration.layer,
        intentMapping: () => ({inbound: {clicked: [{action: "clicked"}]}}),
        dataModel: () => ({}),
        stateMachine: () => ({defaultState: "Default", rules: {Default: {definition: {id: 0, priority: 0}, actions: {
            clicked: {interState: "Default", target: "Default", action: async ({id}) => await this.#interactionComponent.intent2Owner({type: "explore", intent: {id}})}
        }}}}),
        UIdefinition: () => ({default: {
            shell: {parent: this, className: "BasicInteractionComponent", style: this.#styles(b => ({
                display: "grid", gridTemplateColumns: b === "screen" ? "minmax(240px, 1fr) minmax(0, 2.5fr)" : "minmax(0, 1fr)",
                gap: "24px", padding: b === "mobile" ? "16px" : "32px", maxWidth: "1500px", margin: "auto", backgroundColor: "#fafaf5", alignItems: "center"
            }))},
            introduction: {parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: '<strong style="font-size:32px;border-bottom:5px solid #C7F000">What is kuinu?</strong><p>Kuinu is an application framework built around a universal protocol for composition, behavior and communication.</p><p>Build deterministic, modular applications that humans, software and AI agents can interact with through the same architectural principles.</p><p style="font-size:14px">Its native JavaScript implementation requires no external runtime dependencies or build toolchain.</p>'}, style: this.#styles(b => ({
                display: "block", padding: "24px", border: "2px solid #68724c", borderRadius: "18px 12px 24px 15px", color: "#252923", fontSize: "17px", lineHeight: "1.6"
            }))},
            pentagon: {parent: "shell", className: "BasicInteractionComponent", style: this.#styles(b => ({
                display: "grid", gridTemplateColumns: b === "mobile" ? "minmax(0, 1fr)" : "repeat(4, minmax(0, 1fr))",
                gridTemplateAreas: b === "mobile" ? '"logo" "governance" "protocol" "composition" "agent" "developer"' : '". governance governance ." "developer logo logo protocol" "agent agent composition composition"',
                gap: "12px", alignItems: "center"
            }))},
            logo: {parent: "pentagon", className: "FabElement", parameters: {tag: "span"}, style: this.#styles(b => ({
                display: "block", gridArea: "logo", justifySelf: "center", width: "110px", height: "110px", backgroundImage: 'url("' + new URL("../../../../kuinuCore/resources/kuinuCompactR32.png", import.meta.url).href + '")', backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center"
            }))},
            ...Object.fromEntries(this.#pillars.map(pillar => [pillar.id, {
                parent: "pentagon", className: "ArchitecturePillar", domain: "kuinu.demo",
                contractFulfillment: {binding: {
                    title: () => pillar.title, annotation: () => pillar.annotation,
                    illustration: () => new URL("../resources/" + pillar.id + ".svg", import.meta.url).href,
                    clickRecipient: () => ({className: "LandingPage", domain: "kuinu.demo"})
                }},
                style: this.#styles(b => ({gridArea: pillar.id, minWidth: "0"}))
            }])),
            experience: {parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: "Experience Kuinu →"}, events: [{event: "click", function: async () => await this.#interactionComponent.intent2Owner({type: "explore", intent: {id: "agent"}})}], style: this.#styles(b => ({
                display: "block", gridColumn: "1 / -1", justifySelf: "center", backgroundColor: "#C7F000", color: "#252923", padding: "14px 28px", border: "2px solid #252923", borderRadius: "12px 18px 10px 15px", fontWeight: "bold", cursor: "pointer"
            }))}
        }})
    })
}
