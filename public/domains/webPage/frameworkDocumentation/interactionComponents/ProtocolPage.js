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
        result += escapeHTML(source.slice(previous, match.index))
        const token = match[0]
        const color = token.startsWith("//") ? "#999999" : protocolKeywords.has(token) ? "#C7F000" : null
        result += color ? '<span style="color:' + color + '">' + escapeHTML(token) + '</span>' : escapeHTML(token)
        previous = match.index + token.length
    }
    return result + escapeHTML(source.slice(previous))
}

// A reading guide, not a second protocol declaration. The complete source follows.
function protocolOverview() {
    const panel = (heading, content) => '<section style="border:1px solid #505650;border-radius:8px;padding:16px;min-width:0"><div style="color:#C7F000;font-weight:600;margin-bottom:12px">' + heading + '</div>' + content + '</section>'
    const rows = names => names.map(name => '<div style="padding:4px 0">' + name + '</div>').join("")
    const caption = text => '<div style="color:#aaa;font-size:13px;margin-bottom:12px">' + text + '</div>'
    return '<div style="padding:20px;border-bottom:1px solid #444"><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:20px;font:14px/1.6 ui-monospace,SFMono-Regular,Consolas,monospace">' +
        '<div>' + caption('Declarative knowledge — discoverable before instantiation') +
        panel('static declaration', rows(['identity','semantics','relations']) + '<div style="margin-top:12px">' +
            panel('layer', rows(['settingsContract','dataContract','intentContract','intentMapping','dataModel','stateMachine'])) + '</div>') + '</div>' +
        '<div>' + caption('Executable fulfillment — instance-specific behavior') +
        panel('defineInteractionComponent', rows(['layer','modifiers','enumResolvers','outputFulfillment','UIdefinition','actions'])) + '</div>' +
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
                parameters: {tag: "span", innerHTML: () => '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px;border-bottom:1px solid #444"><strong style="color:#C7F000">PizzaOven.js</strong><a style="color:#C7F000" href="' + exampleURL.href + '" target="_blank" rel="noopener">View source</a></div>' + protocolOverview() + '<pre style="margin:0;padding:20px;overflow-x:auto;font:13px/1.65 ui-monospace,SFMono-Regular,Consolas,monospace;tab-size:4"><code>' + highlight(this.#source) + '</code></pre>'},
                style: ["screen", "laptop", "mobile"].map(breakpoint => ({when: {breakpoint}, style: {display: "block", width: "calc(100% - 24px)", maxWidth: "1450px", minWidth: "0", margin: "24px auto 32px", backgroundColor: "#101010", color: "#F5F5F5", borderRadius: "12px", overflow: "hidden", boxSizing: "border-box"}}))
            }
        }})
    })
}
