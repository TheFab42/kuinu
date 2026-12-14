import {readFile, writeFile} from "node:fs/promises"

const root = new URL("../", import.meta.url)
const examplesRoot = new URL("public/domains/webPage/frameworkDocumentation/interactionComponents/", root)
const output = new URL("public/domains/webPage/frameworkDocumentation/interactionComponents/exampleSources.js", root)
const exampleFiles = {
    Orchestrator: "OrchestratorExampleIC.js",
    InteractionComponent: "InteractionComponentExampleIC.js",
    Workspace: "WorkspaceExampleIC.js",
    API: "APIExampleIC.js",
    AIAgent: "AIAgentExampleIC.js",
    Collection: "CollectionExampleIC.js",
    FabElement: "FabElementExampleIC.js",
    Widgets: "WidgetsExampleIC.js",
    DomainModel: "DomainModelExampleIC.js",
    KuinuProtocol: "KuinuProtocolExampleIC.js"
}
const demoFiles = Object.fromEntries([
    "OrchestratorExampleIC", "BakeryWorkflowIC", "OrderProcessingIC", "OrdersAPIIC",
    "OrdersIC", "PizzaProductionIC", "PizzaConsumerIC", "OrchestratorDemoUI"
].map(name => [name, name + ".js"]))

async function loadSources(files) {
    return Object.fromEntries(await Promise.all(Object.entries(files).map(async ([name, file]) => [
        name,
        await readFile(new URL(file, examplesRoot), "utf8")
    ])))
}

const examples = await loadSources(exampleFiles)
const demos = await loadSources(demoFiles)
const content = [
    "// Generated from the executable documentation examples. Regenerate with scripts/generate-example-sources.mjs.",
    "export const exampleSources = " + JSON.stringify(examples, null, 2),
    "",
    "export const orchestratorDemoSources = " + JSON.stringify(demos, null, 2),
    ""
].join("\n")

if (process.argv.includes("--check")) {
    const current = await readFile(output, "utf8")
    if (current !== content) throw new Error("Runtime example sources are stale; run node scripts/generate-example-sources.mjs")
} else {
    await writeFile(output, content, "utf8")
}

console.log("Runtime example sources: " + Object.keys(examples).length + " topics, " + Object.keys(demos).length + " simulation files")
