import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class PizzaFactoryPage extends InteractionComponent {
    static declaration = {
        layer: "PizzaFactoryPage",
        semantics: {purpose: "Start independent pizza factory workflows"},
        intentContract: {inbound: {showFactoryStatus: {}}, outbound: {startSupplier: {}, startConsumer: {}, pause: {}, resume: {}}}
    }
    #paused = false
    #message = ""
    #started = new Set()
    #starting = new Set()
    #interactionComponent = this.defineInteractionComponent({
        layer: PizzaFactoryPage.declaration.layer,
        intentMapping: () => ({inbound: {showFactoryStatus: [{action: "showFactoryStatus"}]}}),
        dataModel: () => ({}),
        stateMachine: () => ({defaultState: "Default", rules: {Default: {definition: {id: 0, priority: 0}, actions: {
            showFactoryStatus: {action: async ({state, message, supplierStarted, consumerStarted}) => {
                this.#paused = state === "Paused"
                this.#message = message
                this.#started = new Set([...(supplierStarted ? ["startSupplier"] : []), ...(consumerStarted ? ["startConsumer"] : [])])
                for (const id of ["lifecycle", "pause", "resume", "message", "startSupplierContainer", "startConsumerContainer", "startSupplier", "startConsumer"]) await this.#interactionComponent.refreshInteractionComponent(id)
            }}
        }}}}),
        UIdefinition: () => ({default: {
            shell: {parent: this, className: "BasicInteractionComponent", style: [{when: {}, style: {display: "grid", gap: "12px", padding: "20px", backgroundColor: "#f4efe4"}}]},
            orchestratorProtocolCode: {parent: "shell", className: "FabElement", parameters: {tag: "button", innerHTML: "&lt;/&gt; Orchestrator"}, events: [{event: "click", function: async () => {
                const dialog = document.createElement("dialog")
                dialog.style.cssText = "background:#000;color:#C7F000;border:1px solid #666;border-radius:12px;padding:24px;max-width:85vw;max-height:80vh"
                const title = document.createElement("h2")
                title.textContent = "PizzaFactoryOrchestrator.js — actual source"
                const code = document.createElement("pre")
                code.style.cssText = "white-space:pre-wrap;overflow-wrap:anywhere"
                code.textContent = "Loading source…"
                const close = document.createElement("button")
                close.textContent = "Close"
                close.onclick = () => dialog.close()
                dialog.addEventListener("close", () => dialog.remove(), {once: true})
                dialog.append(title, code, close)
                document.body.append(dialog)
                dialog.showModal()
                try {
                    const response = await fetch(new URL("../orchestrators/PizzaFactoryOrchestrator.js", import.meta.url))
                    if (!response.ok) throw new Error("HTTP " + response.status)
                    const source = await response.text()
                    code.textContent = ""
                    for (const sourceLine of source.split("\n")) {
                        const line = document.createElement("span")
                        line.style.color = /^\s*(?:\/\/|\/\*|\*)/.test(sourceLine) || /:\s*\(\)\s*=>\s*\(\{\}\)/.test(sourceLine) || /:\s*\{\s*\}\s*,?\s*$/.test(sourceLine) ? "#999" : "#C7F000"
                        line.textContent = sourceLine + "\n"
                        code.append(line)
                    }
                } catch (error) {
                    code.textContent = "Source unavailable: " + error.message
                }
            }}], style: [{when: {}, style: {justifySelf: "end", cursor: "pointer", backgroundColor: "#E7F0F8", border: "1px solid #c4d4e2", borderRadius: "6px", padding: "6px 10px"}}]},
            protocolCode: {parent: "shell", className: "FabElement", parameters: {tag: "button", innerHTML: "&lt;/&gt; IC Protocol"}, events: [{event: "click", function: () => {
                const dialog = document.createElement("dialog")
                dialog.style.cssText = "background:#000;color:#C7F000;border:1px solid #666;border-radius:12px;padding:24px;max-width:85vw;max-height:80vh"
                const title = document.createElement("h2")
                title.textContent = "PizzaFactoryPage.js — protocol declaration"
                const code = document.createElement("pre")
                code.style.cssText = "white-space:pre-wrap;overflow-wrap:anywhere"
                const declaration = PizzaFactoryPage.declaration
                for (const [key, value] of Object.entries(declaration)) {
                    const line = document.createElement("span")
                    line.style.color = key === "semantics" ? "#999" : "#C7F000"
                    line.textContent = key + ": " + JSON.stringify(value, null, 2) + "\n\n"
                    code.append(line)
                }
                const close = document.createElement("button")
                close.textContent = "Close"
                close.onclick = () => dialog.close()
                dialog.addEventListener("close", () => dialog.remove(), {once: true})
                dialog.append(title, code, close)
                document.body.append(dialog)
                dialog.showModal()
            }}], style: [{when: {}, style: {justifySelf: "end", cursor: "pointer", backgroundColor: "#E7F0F8", border: "1px solid #c4d4e2", borderRadius: "6px", padding: "6px 10px"}}]},
            title: {parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: "▶ Main Orchestrator",}, style: [{when: {}, style: {fontSize: "24px", fontWeight: "bold"}}]},
            lifecycle: {parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: () => this.#paused ? "STATE · Paused" : "STATE · Started"}},
            ...Object.fromEntries(["pause", "resume"].map(id => [id, {
                parent: "shell", className: "FabElement", parameters: {tag: "button", innerHTML: id === "pause" ? "Pause" : "Resume"},
                events: [{event: "click", function: async () => {
                    if (this.#paused !== (id === "resume")) return
                    await this.#interactionComponent.intent2Owner({type: id, intent: {}})
                }}],
                style: [{when: {}, style: {padding: "8px", backgroundColor: () => this.#paused === (id === "resume") ? "#C7F000" : "#dddddd"}}]
            }])),
            message: {parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: () => this.#message}, style: [{when: {}, style: {color: "#59452c", fontWeight: "bold"}}]},
            intro: {parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: "An unnecessarily sophisticated architecture for a very simple appetite."}},
            ...Object.fromEntries(Object.entries({startSupplier: "Supplier Orchestrator", startConsumer: "Consumer Orchestrator"}).flatMap(([id, label]) => [[id + "Container", {
                parent: "shell", className: "BasicInteractionComponent", style: [{when: {}, style: {display: () => this.#started.has(id) ? "none" : "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", padding: "12px", border: "1px solid #d4cbb9", borderRadius: "12px", backgroundColor: "#F4EFE4"}}]
            }], [id + "Title", {
                parent: id + "Container", className: "FabElement", parameters: {tag: "span", innerHTML: "▶ " + label}
            }], [id, {
                parent: id + "Container", className: "FabElement", parameters: {tag: "button", innerHTML: () => this.#started.has(id) ? "Started" : this.#starting.has(id) ? "Starting…" : "Start"},
                events: [{event: "click", function: async () => {
                    if (this.#paused || this.#started.has(id) || this.#starting.has(id)) return
                    this.#starting.add(id)
                    try {
                        await this.#interactionComponent.refreshInteractionComponent(id)
                        await this.#interactionComponent.intent2Owner({type: id, intent: {}})
                    } finally {
                        this.#starting.delete(id)
                        await this.#interactionComponent.refreshInteractionComponent(id)
                    }
                }}],
                style: [{when: {}, style: {padding: "12px", backgroundColor: () => this.#paused || this.#started.has(id) || this.#starting.has(id) ? "#dddddd" : "#C7F000", cursor: () => this.#paused || this.#started.has(id) || this.#starting.has(id) ? "default" : "pointer", border: "0", borderRadius: "8px"}}]
            }]]))
        }})
    })
}
