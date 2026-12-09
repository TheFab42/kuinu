import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class Bakery extends InteractionComponent {
    static declaration = {
        layer: "Bakery",
        semantics: {purpose: "Display bakery state and request available supplier actions"},
        intentContract: {
            inbound: {showBakeryState: {}},
            outbound: {createPizza: {}, bakePizza: {}, feedConsumer: {}}
        }
    }
    #state = "Idle"
    #actions = {Idle: "createPizza", PizzaCreated: "bakePizza", PizzaBaked: "feedConsumer"}
    #interactionComponent = this.defineInteractionComponent({
        layer: Bakery.declaration.layer,
        intentMapping: () => ({inbound: {showBakeryState: [{action: "showBakeryState"}]}}),
        dataModel: () => ({}),
        stateMachine: () => ({defaultState: "Default", rules: {
            Default: {definition: {id: 0, priority: 0}, actions: {
                showBakeryState: {action: async ({state}) => {
                    this.#state = state
                    for (const id of ["illustration", "status", "createPizza", "bakePizza", "feedConsumer"]) {
                        await this.#interactionComponent.refreshInteractionComponent(id)
                    }
                }}
            }}
        }}),
        UIdefinition: () => ({default: {
            orchestratorShell: {parent: this, className: "BasicInteractionComponent", style: [{when: {}, style: {display: "grid", gap: "12px", padding: "14px", border: "1px solid #d4cbb9", borderRadius: "12px", backgroundColor: "#F4EFE4"}}]},
            orchestratorProtocolCode: {parent: "orchestratorShell", className: "FabElement", parameters: {tag: "button", innerHTML: "&lt;/&gt; Orchestrator"}, events: [{event: "click", function: async () => {
                const dialog = document.createElement("dialog")
                dialog.style.cssText = "background:#000;color:#C7F000;border:1px solid #666;border-radius:12px;padding:24px;max-width:85vw;max-height:80vh"
                const title = document.createElement("h2")
                title.textContent = "SupplierOrchestrator.js — actual source"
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
                    const response = await fetch(new URL("../orchestrators/SupplierOrchestrator.js", import.meta.url))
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
                title.textContent = "Bakery.js — protocol declaration"
                const code = document.createElement("pre")
                code.style.cssText = "white-space:pre-wrap;overflow-wrap:anywhere"
                const declaration = Bakery.declaration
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
            orchestratorTitle: {parent: "orchestratorShell", className: "FabElement", parameters: {tag: "span", innerHTML: '<span style="display:inline-block;background:#91ad00;color:white;border-radius:6px;padding:4px 8px">▶</span> Supplier Orchestrator'}, style: [{when: {}, style: {fontWeight: "bold", fontSize: "18px"}}]},
            shell: {parent: "orchestratorShell", className: "BasicInteractionComponent", style: [{when: {}, style: {
                display: "grid", gap: "12px", padding: "20px", border: "1px solid #c4d4e2",
                borderRadius: "18px", backgroundColor: "#e7f0f8", color: "#252923"
            }}]},
            title: {parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: "InteractionComponent: Bakery.js"}},
            illustration: {parent: "shell", className: "FabElement", parameters: {tag: "span", innerHTML: () => ({"Idle":"<svg viewBox=\"0 0 240 160\" xmlns=\"http://www.w3.org/2000/svg\" style=\"width:100%;max-height:220px\"><g stroke=\"#292923\" stroke-width=\"2.5\" stroke-linejoin=\"round\"><path d=\"M16 130 L16 35 Q120 22 224 35 L224 130\" fill=\"#e8e2d3\"/><path d=\"M58 88 V57 Q120 -1 182 57 V88Z\" fill=\"#a99b85\"/><path d=\"M78 85 V60 Q120 22 162 60 V85Z\" fill=\"#38342e\"/><path d=\"M104 82 Q88 66 112 52 Q108 68 124 70 Q141 48 144 82\" fill=\"#e8a34b\"/><path d=\"M8 124 L232 122 L229 137 L12 139Z\" fill=\"#c4a984\"/></g><text x=\"120\" y=\"112\" text-anchor=\"middle\" font-size=\"12\" fill=\"#686257\">awaiting dough...</text></svg>","PizzaCreated":"<svg viewBox=\"0 0 240 160\" xmlns=\"http://www.w3.org/2000/svg\" style=\"width:100%;max-height:220px\"><g stroke=\"#292923\" stroke-width=\"2.5\" stroke-linejoin=\"round\"><path d=\"M16 130 L16 35 Q120 22 224 35 L224 130\" fill=\"#e8e2d3\"/><path d=\"M58 88 V57 Q120 -1 182 57 V88Z\" fill=\"#a99b85\"/><path d=\"M78 85 V60 Q120 22 162 60 V85Z\" fill=\"#38342e\"/><path d=\"M104 82 Q88 66 112 52 Q108 68 124 70 Q141 48 144 82\" fill=\"#e8a34b\"/><path d=\"M8 124 L232 122 L229 137 L12 139Z\" fill=\"#c4a984\"/></g><g transform=\"translate(120 100)\"><ellipse rx=\"65\" ry=\"24\" fill=\"#e8d3a8\" stroke=\"#292923\" stroke-width=\"3\"/><ellipse rx=\"56\" ry=\"18\" fill=\"#e6a18a\" stroke=\"#292923\" stroke-width=\"1.5\"/><g fill=\"#b84b38\" stroke=\"#292923\"><ellipse cx=\"-26\" cy=\"-5\" rx=\"8\" ry=\"4\"/><ellipse cx=\"17\" cy=\"7\" rx=\"8\" ry=\"4\"/><ellipse cx=\"32\" cy=\"-8\" rx=\"7\" ry=\"4\"/><ellipse cx=\"-8\" cy=\"9\" rx=\"7\" ry=\"4\"/></g></g></svg>","PizzaBaked":"<svg viewBox=\"0 0 240 160\" xmlns=\"http://www.w3.org/2000/svg\" style=\"width:100%;max-height:220px\"><g stroke=\"#292923\" stroke-width=\"2.5\" stroke-linejoin=\"round\"><path d=\"M16 130 L16 35 Q120 22 224 35 L224 130\" fill=\"#e8e2d3\"/><path d=\"M58 88 V57 Q120 -1 182 57 V88Z\" fill=\"#a99b85\"/><path d=\"M78 85 V60 Q120 22 162 60 V85Z\" fill=\"#38342e\"/><path d=\"M104 82 Q88 66 112 52 Q108 68 124 70 Q141 48 144 82\" fill=\"#e8a34b\"/><path d=\"M8 124 L232 122 L229 137 L12 139Z\" fill=\"#c4a984\"/></g><g transform=\"translate(120 100)\"><ellipse rx=\"65\" ry=\"24\" fill=\"#c78b42\" stroke=\"#292923\" stroke-width=\"3\"/><ellipse rx=\"56\" ry=\"18\" fill=\"#efb94c\" stroke=\"#292923\" stroke-width=\"1.5\"/><g fill=\"#b84b38\" stroke=\"#292923\"><ellipse cx=\"-26\" cy=\"-5\" rx=\"8\" ry=\"4\"/><ellipse cx=\"17\" cy=\"7\" rx=\"8\" ry=\"4\"/><ellipse cx=\"32\" cy=\"-8\" rx=\"7\" ry=\"4\"/><ellipse cx=\"-8\" cy=\"9\" rx=\"7\" ry=\"4\"/></g></g></svg>"})[this.#state]}},
            status: {parent: "shell", className: "FabElement", parameters: {tag: "span",
                innerHTML: () => "STATE · " + this.#state},
                style: [{when: {}, style: {fontWeight: "bold", padding: "12px"}}]},
            ...Object.fromEntries(Object.entries({createPizza: "Create pizza", bakePizza: "Bake pizza", feedConsumer: "Feed consumer"}).map(([id, label]) => [id, {
                parent: "shell", className: "FabElement",
                parameters: {tag: "span", innerHTML: () => (this.#actions[this.#state] === id ? "▶ " : "— ") + label},
                events: [{event: "click", function: async () => {
                    if (this.#actions[this.#state] !== id) return
                    await this.#interactionComponent.intent2Owner({type: id, intent: {}})
                }}],
                style: [{when: {}, style: {padding: "10px", cursor: () => this.#actions[this.#state] === id ? "pointer" : "default", border: "1px solid #292923", borderRadius: "8px", backgroundColor: () => this.#actions[this.#state] === id ? "#C7F000" : "#dddddd", color: () => this.#actions[this.#state] === id ? "#252923" : "#888888"}}]
            }]))
        }})
    })
}
