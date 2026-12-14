import test from "node:test"
import assert from "node:assert/strict"
import {readFileSync} from "node:fs"
import {resolve} from "node:path"
import {playbookSources} from "../public/domains/webPage/frameworkDocumentation/interactionComponents/playbookSources.js"

const root = process.cwd()
const read = path => readFileSync(resolve(root, path), "utf8")
const model = JSON.parse(read("public/config/domainModel.json"))
const playbooks = model.webPage.domains.frameworkDocumentation.domains.playbooks
const sourcePath = file => "public/domains/webPage/frameworkDocumentation/playbooks/" + file

test("the playbook source map stays tied to commented authoritative source files", () => {
    const expected = {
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

    assert.deepEqual(Object.keys(playbookSources), [
        "Orchestrator", "InteractionComponent", "Workspace", "API", "AIAgent",
        "Collection", "FabElement", "Widgets", "DomainModel", "Concept", "KuinuProtocol"
    ])
    for (const [topic, file] of Object.entries(expected)) {
        assert.equal(playbookSources[topic].file, file)
        assert.equal(playbookSources[topic].source, read(sourcePath(file)))
        assert.match(playbookSources[topic].source, /^\s*\/\//m, topic + " should explain its declarations")
    }

    assert.equal(playbookSources.Concept.file, "concepts/authenticPlaybooks.json")
    assert.equal(playbookSources.Concept.source, read(sourcePath(playbookSources.Concept.file)))
    assert.equal(JSON.parse(playbookSources.Concept.source).identity.type, "Concept")
    assert.equal(playbookSources.KuinuProtocol.source, playbookSources.InteractionComponent.source)
    assert.equal(playbookSources.DomainModel.file, "domainModel.json")
    assert.match(playbookSources.DomainModel.source, /Generated from public\/config\/domainModel\.json/)
    assert.match(playbookSources.DomainModel.source, /PizzaBakeryOrchestrator/)
})

test("the registered playbook subdomain declares only supported runtime roles", () => {
    assert.equal(playbooks.orchestrators.PizzaBakeryOrchestrator.path,
        "../domains/webPage/frameworkDocumentation/playbooks/PizzaBakeryOrchestrator.js")
    assert.equal(playbooks.interactionComponents.PizzaOrderInteractionComponent.path,
        "../domains/webPage/frameworkDocumentation/playbooks/PizzaOrderInteractionComponent.js")
    assert.equal(playbooks.interactionComponents.PizzaToppingWidget.path,
        "../domains/webPage/frameworkDocumentation/playbooks/PizzaToppingWidget.js")
    assert.equal(playbooks.apis.PizzaOrderAPI.path,
        "../domains/webPage/frameworkDocumentation/playbooks/PizzaOrderAPI.js")
    assert.equal(playbooks.knowledge.concepts.authenticPlaybooks.path,
        "../domains/webPage/frameworkDocumentation/playbooks/concepts/authenticPlaybooks.json")

    assert.deepEqual(Object.keys(playbooks), [
        "infrastructure", "orchestrators", "interactionComponents",
        "apis", "domains", "knowledge"
    ])
    assert.match(read(sourcePath("PizzaBakeryOrchestrator.js")),
        /ownership: \{\s*children: \["kuinu\.webPage\.frameworkDocumentation\.playbooks\.PizzaOrderInteractionComponent"\]/)
    assert.match(read(sourcePath("PizzaToppingWidget.js")),
        /type: "InteractionComponent"/)
})

test("the documentation page uses source text and preserves downstream inspection", () => {
    const page = read("public/domains/webPage/frameworkDocumentation/interactionComponents/DocumentationPageIC.js")
    assert.match(page, /minmax\(0,45fr\) minmax\(0,55fr\)/)
    assert.match(page, /position: "absolute"/)
    assert.match(page, /height: "360px"/)
    assert.match(page, /overflow: "auto"/)
    assert.match(page, /playbookSources\[topic\]/)
    assert.doesNotMatch(page, /JSON\.stringify\(/)
    assert.match(page, /sourceBody:/)
    assert.match(page, /simulationSection:/)
    assert.match(page, /details:/)
})

test("the protocol page presents the approved architecture and an independent playbook reader", () => {
    const page = read("public/domains/webPage/frameworkDocumentation/interactionComponents/ProtocolPage.js")
    assert.match(page, /The kuinu<span[^>]*>\.<\/span> Protocol/)
    assert.match(page, /Different actors\. One shared language\./)
    assert.match(page, /Explicit declarations describe identity, knowledge, capabilities, relationships and behavior/)
    assert.match(page, /One protocol\. Two complementary aspects\./)
    assert.match(page, /Discoverable before instantiation\. Fulfilled at runtime\./)
    assert.match(page, /What the protocol guarantees/)
    assert.match(page, /kuinuProtocol_Boxes\.png/)
    assert.match(page, /kuinuProtocolNew2\.png/)
    assert.match(page, /minmax\(0,1fr\) fit-content\(60%\)/)
    assert.match(page, /gridTemplateColumns: "minmax\(0,1fr\)"/)
    assert.match(page, /position: "sticky"/)
    assert.match(page, /overflow: "auto"/)
    assert.match(page, /playbookSources\[this\.#selectedTopic\]/)
    assert.doesNotMatch(page, /kuinuProtocol\.png/)
    assert.doesNotMatch(page, /PizzaOven\.js/)
})
