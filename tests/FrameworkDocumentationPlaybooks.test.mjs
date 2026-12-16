import test from "node:test"
import assert from "node:assert/strict"
import {readFileSync} from "node:fs"
import {resolve} from "node:path"
import {playbookSources} from "../public/domains/webPage/frameworkDocumentation/interactionComponents/playbookSources.js"
import {protocolSourceSections} from "../public/domains/webPage/frameworkDocumentation/interactionComponents/protocolSourceSections.js"

const root = process.cwd()
const read = path => readFileSync(resolve(root, path), "utf8")
const model = JSON.parse(read("public/config/domainModel.json"))
const playbooks = model.webPage.domains.frameworkDocumentation.domains.playbooks
const frameworkDocumentation = model.webPage.domains.frameworkDocumentation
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

test("the engineering approach and pizza demo participants are registered", () => {
    const participants = {
        "orchestrators/PizzaOrderingOrchestrator.js": ["orchestrators", "PizzaOrderingOrchestrator"],
        "interactionComponents/EngineeringApproachIC.js": ["interactionComponents", "EngineeringApproachIC"],
        "interactionComponents/BlueprintProjectionIC.js": ["interactionComponents", "BlueprintProjectionIC"],
        "interactionComponents/PizzaOrderingLayoutIC.js": ["interactionComponents", "PizzaOrderingLayoutIC"],
        "interactionComponents/WorkflowNavigationIC.js": ["interactionComponents", "WorkflowNavigationIC"],
        "interactionComponents/StoreSelectionIC.js": ["interactionComponents", "StoreSelectionIC"],
        "interactionComponents/PizzaSelectionIC.js": ["interactionComponents", "PizzaSelectionIC"],
        "interactionComponents/CheckoutIC.js": ["interactionComponents", "CheckoutIC"],
        "interactionComponents/DeliveryTrackingIC.js": ["interactionComponents", "DeliveryTrackingIC"]
    }

    for (const [file, [category, name]] of Object.entries(participants)) {
        assert.equal(
            frameworkDocumentation[category][name].path,
            "../domains/webPage/frameworkDocumentation/" + file
        )
    }
})

test("the canonical Blueprint matches its browser resource and approved composition", () => {
    const canonical = read("blueprints/engineering-approach.blueprint.json")
    const resource = read("public/domains/webPage/frameworkDocumentation/resources/engineering-approach.blueprint.json")
    const blueprint = JSON.parse(canonical)
    const participants = new Set(blueprint.participants.map(participant => participant.id))

    assert.equal(resource, canonical)
    for (const id of ["WorkflowNavigationIC", "StoreSelectionIC", "PizzaSelectionIC", "CheckoutIC", "DeliveryTrackingIC"]) {
        assert.ok(participants.has(id), `${id} must be present in the approved composition`)
    }
    assert.equal(participants.has("PizzaOrderingHostIC"), false)
    assert.equal(participants.has("StoreSelectionOrchestrator"), false)
    assert.ok(blueprint.relationships.some(({source, target, kind}) =>
        source === "PizzaOrderingOrchestrator" && target === "PizzaOrderingLayoutIC" && kind === "ownership"))
    assert.ok(blueprint.relationships.some(({source, target, kind}) =>
        source === "PizzaOrderingLayoutIC" && target === "PizzaSelectionIC" && kind === "ownership"))
    assert.ok(blueprint.relationships.some(({source, target, kind}) =>
        source === "PizzaOrderingListIC" && target === "Collection" && kind === "composition"))
    assert.ok(blueprint.relationships.some(({source, target, kind}) =>
        source === "Collection" && target === "PizzaOrderingItemIC" && kind === "composition"))
    assert.equal(blueprint.relationships.some(({source, target}) =>
        source === "PizzaOrderingItemIC" && ["PizzaOrderingOrchestrator", "StoreSelectionIC", "PizzaSelectionIC", "CheckoutIC"].includes(target)), false)
    assert.ok(blueprint.workflows.some(({id, requirements}) => id === "W4" && requirements.includes("R4")))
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

test("the protocol page presents the approved architecture with the shared playbook reader", () => {
    const page = read("public/domains/webPage/frameworkDocumentation/interactionComponents/ProtocolPage.js")
    const reader = read("public/domains/webPage/frameworkDocumentation/interactionComponents/ProtocolReaderIC.js")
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
    assert.match(page, /className: "ProtocolReaderIC"/)
    assert.match(page, /className: "ProtocolReaderIC", contractFulfillment: \{value: \{expandable: false\}/)
    assert.match(reader, /playbookSources\[this\.#selectedTopic\]/)
    assert.match(reader, /overflow: "auto"/)
    assert.doesNotMatch(page, /kuinuProtocol\.png/)
    assert.doesNotMatch(page, /PizzaOven\.js/)
})

test("the Components Protocol entry uses the shared overview and expandable reader", () => {
    const page = read("public/domains/webPage/frameworkDocumentation/interactionComponents/DocumentationPageIC.js")
    const components = read("public/domains/webPage/frameworkDocumentation/interactionComponents/ComponentsPageIC.js")
    const reader = read("public/domains/webPage/frameworkDocumentation/interactionComponents/ProtocolReaderIC.js")
    const sourceSections = read("public/domains/webPage/frameworkDocumentation/interactionComponents/protocolSourceSections.js")

    assert.match(page, /Different actors\. One shared language\./)
    assert.match(page, /kuinuProtocol_Boxes\.png/)
    assert.match(page, /kuinuProtocolNew2\.png/)
    assert.match(page, /Common declarative language/)
    assert.match(page, /Declarative knowledge/)
    assert.match(page, /Executable fulfillment/)
    assert.match(page, /Deterministic interpretation/)
    assert.match(page, /condition: async \(\) => await this\.#isKuinuProtocol\(\), contractFulfillment: \{value: \{expandable: true\}/)
    assert.match(page, /documentationNavigate/)
    assert.match(components, /Available_navigateDocumentation/)
    assert.match(reader, /<details/)
    assert.match(sourceSections, /Declarative Knowledge/)
    assert.match(sourceSections, /Executable Fulfillment/)
    assert.match(reader, /max-height:35vh/)
    assert.match(reader, /#highlightSource\(source\)/)
})

test("the shared reader separates authentic protocol knowledge from its fulfillment", () => {
    const [declarations, fulfillment] = protocolSourceSections("Orchestrator", playbookSources.Orchestrator.source)
    assert.equal(declarations.title, "Declarative Knowledge")
    assert.match(declarations.source, /static declaration = \{/)
    assert.match(declarations.source, /Semantics describe intent to developers/)
    assert.equal(fulfillment.title, "Executable Fulfillment")
    assert.match(fulfillment.source, /#lastSubmittedPizza/)
    assert.match(fulfillment.source, /requestPresentation/)

    const [workspaceKnowledge, workspaceFulfillment] = protocolSourceSections("Workspace", playbookSources.Workspace.source)
    assert.equal(workspaceKnowledge.source, playbookSources.Workspace.source)
    assert.equal(workspaceFulfillment.source, "")

    const [agentKnowledge, agentFulfillment] = protocolSourceSections("AIAgent", playbookSources.AIAgent.source)
    assert.equal(agentKnowledge.source, "")
    assert.equal(agentFulfillment.source, playbookSources.AIAgent.source)
})
