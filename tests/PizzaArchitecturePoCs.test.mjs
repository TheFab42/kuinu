import {test} from "node:test"
import assert from "node:assert/strict"
import {readFileSync} from "node:fs"
import {fileURLToPath} from "node:url"
import {dirname, join, resolve} from "node:path"

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const read = path => readFileSync(join(repositoryRoot, path), "utf8")

test("pizza architecture PoCs replace the two navigation entries", () => {
    const page = read("public/domains/webPage/interactionComponents/DemosPageIC.js")
    assert.match(page, /label: "Inheritance & Derivation"/)
    assert.match(page, /label: "Composition & Collections"/)
    assert.match(page, /title: "Inheritance & Derivation"/)
    assert.match(page, /title: "Composition & Collections"/)
    assert.doesNotMatch(page, /label: "Data & Binding"|label: "Nested Collections"/)
})

test("pizza menu uses a genuine Collection and independent child contracts", () => {
    const menu = read("public/domains/demo/proofOfConcepts/collections/interactionComponents/PizzaMenuIC.js")
    const list = read("public/domains/demo/proofOfConcepts/collections/interactionComponents/PizzaListIC.js")
    assert.match(menu, /className: "PizzaListIC"/)
    assert.match(menu, /className: "PizzaDetailIC"/)
    assert.match(menu, /callback: \{pizzaSelected:/)
    assert.match(list, /className: "Collection"/)
    assert.match(list, /idField: "id"/)
    assert.match(list, /value:\s*\{className: "PizzaItemIC", idField: "id"\}/)
    assert.match(list, /target:\s*\{entity: "PizzaItemIC"\}, scope: "descendants"/)
})

test("premium pizza card genuinely derives from the base card", () => {
    const base = read("public/domains/demo/proofOfConcepts/collections/interactionComponents/PizzaCardIC.js")
    const premium = read("public/domains/demo/proofOfConcepts/collections/interactionComponents/PremiumPizzaCardIC.js")
    assert.match(base, /export class PizzaCardIC extends InteractionComponent/)
    assert.match(premium, /export class PremiumPizzaCardIC extends PizzaCardIC/)
    assert.match(premium, /layer: "PizzaCardIC"/)
    assert.match(premium, /extraCheese/)
    assert.match(premium, /2 \* this\.#quantity/)
})

test("seven pizza components are explicitly registered in the collections domain", () => {
    const registry = JSON.parse(read("public/config/domainModel.json"))
    const collectionComponents = registry.demo.domains.proofOfConcepts.domains.collections.interactionComponents
    for (const name of [
        "PizzaMenuIC", "PizzaListIC", "PizzaItemIC", "PizzaDetailIC",
        "PizzaCardComparisonIC", "PizzaCardIC", "PremiumPizzaCardIC"
    ]) {
        assert.ok(collectionComponents[name], "Unregistered component: " + name)
        assert.equal(collectionComponents[name].access.instantiate.scope, "explicit")
    }
})

test("demos orchestrator presents the new roots in the embedded workspace main slot", () => {
    const orchestrator = read("public/domains/webPage/orchestrators/DemosOrchestrator.js")
    assert.match(orchestrator, /entity: "PizzaCardComparisonIC"/)
    assert.match(orchestrator, /entity: "PizzaMenuIC"/)
    assert.match(orchestrator, /id: "DemosPizzaCardComparison"/)
    assert.match(orchestrator, /id: "DemosPizzaMenu"/)
    assert.match(orchestrator, /workspace: "DemosEmbeddedWorkspace", target: "main"/)
})
