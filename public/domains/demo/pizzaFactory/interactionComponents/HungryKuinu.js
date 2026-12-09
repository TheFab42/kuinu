import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class HungryKuinu extends InteractionComponent {
    static declaration = {
        layer: "HungryKuinu",
        semantics: {purpose: "Present the consumer and report completion of its eating animation"},
        intentContract: {inbound: {startEating: {}, showIdle: {}}, outbound: {eatingCompleted: {}}}
    }

    #eating = false
    #timer
    #interactionComponent = this.defineInteractionComponent({
        layer: HungryKuinu.declaration.layer,
        intentMapping: () => ({inbound: {
            startEating: [{action: "startEating"}],
            showIdle: [{action: "showIdle"}]
        }}),
        dataModel: () => ({}),
        stateMachine: () => ({defaultState: "Idle", rules: {
            Idle: {definition: {id: 0, priority: 0}, actions: {
                startEating: {interState: "Eating", target: "Eating", action: async ({duration}) => {
                    this.#eating = true
                    await this.#interactionComponent.refreshInteractionComponent("illustration")
                    await this.#interactionComponent.refreshInteractionComponent("status")
                    this.#timer = setTimeout(async () => {
                        try {
                            await this.#interactionComponent.intent2Owner({type: "eatingCompleted", intent: {}})
                        } catch (error) {
                            console.error("HungryKuinu | eating completion failed", error)
                        }
                    }, duration)
                }}
            }},
            Eating: {definition: {id: 1, priority: 0}, actions: {
                showIdle: {interState: "Idle", target: "Idle", action: async () => {
                    clearTimeout(this.#timer)
                    this.#eating = false
                    await this.#interactionComponent.refreshInteractionComponent("illustration")
                    await this.#interactionComponent.refreshInteractionComponent("status")
                }}
            }}
        }}),
        UIdefinition: () => ({default: {
            orchestratorShell: {parent: this, className: "BasicInteractionComponent", style: [{when: {}, style: {display: "grid", gap: "12px", padding: "14px", border: "1px solid #d4cbb9", borderRadius: "12px", backgroundColor: "#F4EFE4"}}]},
            orchestratorProtocolCode: {parent: "orchestratorShell", className: "FabElement", parameters: {tag: "button", innerHTML: "&lt;/&gt; Orchestrator"}, events: [{event: "click", function: async () => {
                const dialog = document.createElement("dialog")
                dialog.style.cssText = "background:#000;color:#C7F000;border:1px solid #666;border-radius:12px;padding:24px;max-width:85vw;max-height:80vh"
                const title = document.createElement("h2")
                title.textContent = "ConsumerOrchestrator.js — actual source"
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
                    const response = await fetch(new URL("../orchestrators/ConsumerOrchestrator.js", import.meta.url))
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
            protocolCode: {parent: "orchestratorShell", className: "FabElement", parameters: {tag: "button", innerHTML: "&lt;/&gt; IC Protocol"}, events: [{event: "click", function: () => {
                const dialog = document.createElement("dialog")
                dialog.style.cssText = "background:#000;color:#C7F000;border:1px solid #666;border-radius:12px;padding:24px;max-width:85vw;max-height:80vh"
                const title = document.createElement("h2")
                title.textContent = "HungryKuinu.js — protocol declaration"
                const code = document.createElement("pre")
                code.style.cssText = "white-space:pre-wrap;overflow-wrap:anywhere"
                const declaration = HungryKuinu.declaration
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
            orchestratorTitle: {parent: "orchestratorShell", className: "FabElement", parameters: {tag: "span", innerHTML: '<span style="display:inline-block;background:#91ad00;color:white;border-radius:6px;padding:4px 8px">▶</span> Consumer Orchestrator'}, style: [{when: {}, style: {fontWeight: "bold", fontSize: "18px"}}]},
            shell: {parent: "orchestratorShell", className: "BasicInteractionComponent", style: [{when: {}, style: {
                display: "grid", gap: "12px", padding: "20px", border: "1px solid #c4d4e2",
                borderRadius: "18px", backgroundColor: "#e7f0f8", color: "#252923"
            }}]},
            title: {parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: "InteractionComponent: HungryKuinu.js"}},
            illustration: {parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: () => {
                const filename = this.#eating ? "kuinuBlackMunching.gif" : "kuinuBlack.gif"
                const url = new URL("../../../../kuinuCore/resources/" + filename, import.meta.url).href
                return '<img src="' + url + '" alt="' + (this.#eating ? "Kuinu eating pizza" : "Hungry kuinu") + '" style="display:block;width:100%;height:220px;object-fit:contain">'
            }}},
            status: {parent: "shell", className: "FabElement", parameters: {tag: "span",
                innerHTML: () => this.#eating ? "Eating pizza!" : "Idle — waiting for pizza"},
                style: [{when: {}, style: {fontWeight: "bold", padding: "12px", backgroundColor: "#C7F000"}}]}
        }})
    })
}
