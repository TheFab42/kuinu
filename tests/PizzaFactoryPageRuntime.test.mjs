import test from "node:test"
import assert from "node:assert/strict"
import {readFileSync} from "node:fs"
import {resolve} from "node:path"
import {pathToFileURL} from "node:url"
import {createContext, SourceTextModule, SyntheticModule} from "node:vm"

test("pizza factory reactivation and agent discovery recover without exposing private tools", async () => {
    const messages = []
    const requests = []
    class MockInteractionComponent {
        id = "PizzaFactoryPage"
        defineInteractionComponent(definition) {
            this.definition = definition
            return {
                refreshInteractionComponent: async id => {
                    if (!Object.hasOwn(definition.UIdefinition().default, id)) throw new Error("Unknown child: " + id)
                },
                data: async () => null,
                getInteractionComponent: id => id,
                sendIntent: async ({intent}) => {messages.push(intent.message)}
            }
        }
    }
    const inbound = {
        getFactoryState: {semantics: "Read state", agent: {exposed: true, query: true}},
        privateAction: {semantics: "Internal action", agent: {exposed: false}}
    }
    class Main {}
    Main.declaration = {layer: {intentContract: {inbound}}}
    class Supplier {}
    Supplier.declaration = {layer: {intentContract: {inbound: {}}}}
    class Consumer {}
    Consumer.declaration = {layer: {intentContract: {inbound: {}}}}
    const context = createContext({
        URL,
        console,
        fetch: async (_url, options) => {
            requests.push(JSON.parse(options.body))
            return {ok: true, json: async () => ({status: "completed", output: [{type: "message", content: [{text: "Recovered"}]}]})}
        }
    })
    const stub = exports => new SyntheticModule(Object.keys(exports), function () {
        for (const [name, value] of Object.entries(exports)) this.setExport(name, value)
    }, {context})
    const modules = new Map([
        ["kuinu/InteractionComponent.js", stub({InteractionComponent: MockInteractionComponent})],
        ["../orchestrators/PizzaFactoryOrchestrator.js", stub({PizzaFactoryOrchestrator: Main})],
        ["../orchestrators/SupplierOrchestrator.js", stub({SupplierOrchestrator: Supplier})],
        ["../orchestrators/ConsumerOrchestrator.js", stub({ConsumerOrchestrator: Consumer})],
        ["../inspectProtocol.js", stub({inspectProtocol: () => {}})],
        ["../formatIntentFeedback.js", stub({formatIntentFeedback: () => ""})]
    ])
    const path = resolve("public/domains/demo/pizzaFactory/interactionComponents/PizzaFactoryPage.js")
    const module = new SourceTextModule(readFileSync(path, "utf8"), {
        context,
        identifier: path,
        initializeImportMeta: meta => {meta.url = pathToFileURL(path).href}
    })
    await module.link(specifier => {
        const dependency = modules.get(specifier)
        if (!dependency) throw new Error("Unexpected import: " + specifier)
        return dependency
    })
    await module.evaluate()
    const page = new module.namespace.PizzaFactoryPage()

    await page.definition.actions.setEmbedded({embedded: true})
    assert.equal(page.definition.UIdefinition().default.shell.style[0].style.padding, "0")
    await page.definition.actions.setEmbedded({embedded: false})
    assert.equal(page.definition.UIdefinition().default.shell.style[0].style.padding, "40px")

    const contract = Main.declaration.layer.intentContract
    Object.defineProperty(contract, "inbound", {configurable: true, get() {throw new Error("discovery failed")}})
    await page.definition.actions.promptSubmitted({prompt: "First prompt"})
    assert.equal(messages.at(-1), "Agent error: discovery failed")
    Object.defineProperty(contract, "inbound", {configurable: true, value: inbound})
    await page.definition.actions.promptSubmitted({prompt: "Retry"})
    assert.equal(messages.at(-1), "Recovered")
    assert.equal(requests.length, 1)
    assert.deepEqual(requests[0].tools.map(tool => tool.name), ["main_getFactoryState"])
    assert.equal(requests[0].input[0].content, "Retry")
})
