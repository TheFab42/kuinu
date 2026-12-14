import {readFile, writeFile} from "node:fs/promises"

const root = new URL("../", import.meta.url)
const playbookRoot = new URL("public/domains/webPage/frameworkDocumentation/playbooks/", root)
const output = new URL("public/domains/webPage/frameworkDocumentation/interactionComponents/playbookSources.js", root)
const read = path => readFile(new URL(path, root), "utf8")
const playbooks = {
    Orchestrator: "PizzaBakeryOrchestrator.js",
    InteractionComponent: "PizzaOrderInteractionComponent.js",
    Workspace: "PizzaBakeryWorkspace.js",
    API: "PizzaOrderAPI.js",
    AIAgent: "PizzaAgentAdapter.js",
    Collection: "PizzaMenuCollection.js",
    FabElement: "PizzaPriceFabElement.js",
    Widgets: "PizzaToppingWidget.js",
    KuinuProtocol: "PizzaOrderInteractionComponent.js"
}

const sources = {}
for (const [topic, file] of Object.entries(playbooks)) {
    sources[topic] = {file, source: await readFile(new URL(file, playbookRoot), "utf8")}
}

const model = JSON.parse(await read("public/config/domainModel.json"))
const registeredDomain = model.webPage.domains.frameworkDocumentation.domains.playbooks
if (!registeredDomain) throw new Error("Missing registered frameworkDocumentation.playbooks domain")
sources.DomainModel = {
    file: "domainModel.json",
    source: [
        "// Generated from public/config/domainModel.json; this excerpt stays synchronized with the registered Domain Model.",
        "// Component categories contain only real runtime roles. Concepts remain non-executable knowledge.",
        "// Workspace is runtime infrastructure; AI is a modality; Collection and FabElement are mechanisms.",
        "export const playbooksDomain = " + JSON.stringify(registeredDomain, null, 4) + ";",
        ""
    ].join("\n")
}

sources.Concept = {file: "concepts/authenticPlaybooks.json", source: await readFile(new URL("concepts/authenticPlaybooks.json", playbookRoot), "utf8")}

const topicOrder = [
    "Orchestrator", "InteractionComponent", "Workspace", "API", "AIAgent",
    "Collection", "FabElement", "Widgets", "DomainModel", "Concept", "KuinuProtocol"
]
const orderedSources = Object.fromEntries(topicOrder.map(topic => [topic, sources[topic]]))
const content = "// Generated from authoritative playbook sources. Regenerate with scripts/generate-playbook-sources.mjs.\n" +
    "export const playbookSources = " + JSON.stringify(orderedSources, null, 2) + "\n"

if (process.argv.includes("--check")) {
    const current = await readFile(output, "utf8")
    if (current !== content) throw new Error("Playbook sources are stale; run node scripts/generate-playbook-sources.mjs")
} else {
    await writeFile(output, content, "utf8")
}

console.log("Playbook sources: " + topicOrder.length + " topics")
