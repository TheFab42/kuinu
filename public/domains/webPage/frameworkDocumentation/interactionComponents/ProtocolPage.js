import { InteractionComponent } from "kuinu/InteractionComponent.js"

const pictureURL = new URL("../../../../kuinuCore/resources/kuinuProtocol.png", import.meta.url)
const exampleURL = new URL("../examples/PizzaOven.js", import.meta.url)

const protocolKeywords = new Set([
    "declaration", "identity", "id", "name", "type", "layer", "semantics", "description", "relations", "represents", "composition", "subscriptions", "serviceContract", "services", "parameters", "optional", "nullable", "modifiers", "guards", "guard", "purpose", "userGoal", "guidance",
    "settingsContract", "presentationContract", "dataContract", "input", "output",
    "value", "binding", "callback", "dataType", "defaultValue", "enum",
    "intentContract", "inbound", "outbound", "result", "defineInteractionComponent",
    "intentMapping", "dataModel", "resolve", "method", "source", "modifier",
    "default", "enumResolvers", "outputFulfillment", "stateMachine",
    "defaultState", "rules", "definition", "priority", "actions", "action",
    "interState", "target", "UIdefinition", "contractFulfillment", "className",
    "intent2Owner", "sendIntent", "getCurrentState", "onInitialize", "onRender"
])

function escapeHTML(value) {
    return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function highlight(source) {
    // Match strings before comments so URLs and quoted text remain intact.
    const tokens = /\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b[A-Za-z_$][\w$]*\b/g
    let result = "", previous = 0
    for (const match of source.matchAll(tokens)) {
        result += '<span style="color:#d6d6d6">' + escapeHTML(source.slice(previous, match.index)) + '</span>'
        const token = match[0]
        const color = token.startsWith("//") ? "#999999" : protocolKeywords.has(token) ? "#C7F000" : null
        result += color ? '<span style="color:' + color + '">' + escapeHTML(token) + '</span>' : '<span style="color:#d6d6d6">' + escapeHTML(token) + '</span>'
        previous = match.index + token.length
    }
    return result + '<span style="color:#d6d6d6">' + escapeHTML(source.slice(previous)) + '</span>'
}

// Extract the actual annotated sections by their indentation and property names.
// This is a reading view of the reference file, not a JavaScript parser.
function sourceSections(source, names, indent, endMarker) {
    const lines = source.split("\n")
    const end = lines.findIndex(line => line === endMarker)
    if (end < 0) return {}
    const starts = names.map(name => {
        const index = lines.findIndex(line => line.startsWith(" ".repeat(indent) + name + ":"))
        if (index < 0 || index >= end) return -1
        let start = index
        while (start > 0 && lines[start - 1].startsWith(" ".repeat(indent) + "//")) start--
        return start
    })
    return Object.fromEntries(names.map((name, index) => {
        const start = starts[index]
        const stop = starts.slice(index + 1).find(value => value > start) ?? end
        return [name, start < 0 ? "" : lines.slice(start, stop).map(line => line.slice(indent)).join("\n").trimEnd()]
    }))
}

function protocolOverview(source) {
    const declaration = sourceSections(source, ["identity","semantics","relations","layer"], 8, "    }")
    const layer = sourceSections(source, ["settingsContract","dataContract","intentContract","intentMapping","dataModel","stateMachine"], 12, "        }")
    // The layer closing line is unique at this indentation in the declaration.
    const fulfillmentSource = source.slice(source.indexOf("    #interactionComponent ="))
    const fulfillment = sourceSections(fulfillmentSource, ["layer","modifiers","enumResolvers","outputFulfillment","UIdefinition","actions"], 8, "    })")
    const code = value => '<pre style="margin:12px 0 4px;padding:18px;background:#1b1b1b;color:#d6d6d6;border-radius:6px;overflow-x:auto;font:15px/1.75 ui-monospace,SFMono-Regular,Consolas,monospace;tab-size:4"><code style="color:#d6d6d6;font:inherit">' + highlight(value || "// Section unavailable — see View source.") + '</code></pre>'
    const row = (name, value) => '<details style="border-bottom:1px solid #333;padding:12px 0;min-width:0"><summary style="cursor:pointer;color:#f5f5f5;font-size:16px;overflow-wrap:anywhere">' + name + '</summary>' + code(value) + '</details>'
    const rows = (names, sections) => names.map(name => row(name, sections[name])).join("")
    const panel = (heading, content) => '<section style="border:1px solid #505650;border-radius:10px;padding:22px;min-width:0;flex:1"><div style="color:#C7F000;font-weight:600;font-size:16px;margin-bottom:16px">' + heading + '</div>' + content + '</section>'
    const column = (heading, content) => '<div style="display:flex;flex-direction:column;min-width:0"><h2 style="color:#eee;font:600 20px/1.4 system-ui,sans-serif;letter-spacing:1px;margin:0 0 20px">' + heading + '</h2>' + content + '</div>'
    const helpers = source.slice(source.indexOf("    async #refreshStatus()")).trimEnd().replace(/\n}$/, "")
    return '<div style="padding:28px"><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,440px),1fr));align-items:stretch;gap:28px;font:16px/1.7 ui-monospace,SFMono-Regular,Consolas,monospace">' +
        column("DECLARATIVE KNOWLEDGE", panel("static declaration", rows(["identity","semantics","relations"], declaration) + '<div style="margin-top:18px">' +
            panel("layer", rows(["settingsContract","dataContract","intentContract","intentMapping","dataModel","stateMachine"], layer)) + '</div>')) +
        column("EXECUTABLE FULFILLMENT", panel("defineInteractionComponent", rows(["layer","modifiers","enumResolvers","outputFulfillment","UIdefinition","actions"], fulfillment) + row("Private helper methods", helpers))) +
        '</div></div>'
}

export class ProtocolPage extends InteractionComponent {
    static declaration = {
        identity: {
            id: "ProtocolPage",
            name: "Protocol Page",
            type: "InteractionComponent"
        },

        semantics: {description: "Displays the protocol overview and structured reading guide and syntax-highlighted PizzaOven example source.",  purpose: "Explain the Kuinu Protocol through a visual overview and annotated source"},
        relations: {represents: ["kuinu.webPage.frameworkDocumentation:kuinuProtocol"]},

        layer: {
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

    #source = ""
    #interactionComponent = this.defineInteractionComponent({
        layer: ProtocolPage.declaration.identity.id,

        onInitialize: async () => {
            try {
                const response = await fetch(exampleURL)
                if (!response.ok) throw new Error("HTTP " + response.status)
                this.#source = await response.text()
            } catch (error) {
                console.error("ProtocolPage | example could not be loaded", error)
                this.#source = "// PizzaOven.js could not be loaded."
            }
        },

        UIdefinition: () => ({default: {
            picture: {
                parent: this,
                className: "FabElement",
                parameters: {tag: "span", innerHTML: '<img src="' + pictureURL.href + '" alt="The Kuinu Protocol — different actors, one shared language" style="display:block;width:100%;height:auto;">'},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: "block", width: "100%", maxWidth: "1500px", margin: "24px auto 0", padding: "0 12px", boxSizing: "border-box"}}))
            },
            example: {
                parent: this,
                className: "FabElement",
                parameters: {tag: "span", innerHTML: () => '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px;border-bottom:1px solid #444"><strong style="color:#C7F000">PizzaOven.js</strong><a style="color:#C7F000" href="' + exampleURL.href + '" target="_blank" rel="noopener">View source</a></div>' + protocolOverview(this.#source)},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: "block", width: "calc(100% - 24px)", maxWidth: "1450px", minWidth: "0", margin: "24px auto 32px", backgroundColor: "#101010", color: "#F5F5F5", borderRadius: "12px", overflow: "hidden", boxSizing: "border-box"}}))
            }
        }})
    })
}
