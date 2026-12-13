import {test} from "node:test"
import assert from "node:assert/strict"
import {readFileSync} from "node:fs"
import {fileURLToPath} from "node:url"
import {dirname, join, resolve} from "node:path"
import {escapeDemo, demoButton, demoShell, requireExecuted} from "../public/domains/webPage/frameworkDocumentation/interactionComponents/OrchestratorDemoUI.js"
import {orchestratorDemoSources} from "../public/domains/webPage/frameworkDocumentation/interactionComponents/exampleSources.js"

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const folder = join(repositoryRoot, "public/domains/webPage/frameworkDocumentation/interactionComponents")
const classes = ["OrchestratorExampleIC", "BakeryWorkflowIC", "OrderProcessingIC", "OrdersAPIIC", "OrdersIC", "PizzaProductionIC", "PizzaConsumerIC"]

test("escape and disable educational UI controls without injecting markup", () => {
    assert.equal(escapeDemo('<img src="x">&'), '&lt;img src=&quot;x&quot;&gt;&amp;')
    const disabled = demoButton("selectOrder", '<script>alert(1)</script>', false, 'data-order="1"')
    assert.match(disabled, / disabled/)
    assert.match(disabled, /&lt;script&gt;/)
    assert.doesNotMatch(disabled, /<script>/)
    assert.match(demoButton("open", "Open"), /data-demo-action="open"/)
    assert.match(demoShell("api", "Mock API", "content"), /Mock API/)
})

test("check full protocol execution outcomes, including nested business rejections", () => {
    assert.deepEqual(requireExecuted({outcome: "executed", result: [1, 2]}, "getOrders"), [1, 2])
    assert.throws(() => requireExecuted({outcome: "ignored", context: {reason: "guardRejected"}}, "Bake"), /guardRejected/)
    assert.throws(() => requireExecuted({outcome: "executed", result: {outcome: "ignored", context: {reason: "invalidOrder"}}}, "Order"), /invalidOrder/)
    assert.throws(() => requireExecuted({outcome: "failed"}, "Reset"), /failed/)
})

test("all seven actual IC source examples match committed runtime files exactly", () => {
    for (const name of classes) {
        const actualSource = readFileSync(join(folder, name + ".js"), "utf8")
        assert.equal(orchestratorDemoSources[name], actualSource, "Stale example source: " + name)
        assert.match(actualSource, new RegExp("export class " + name + " extends InteractionComponent"))
        assert.match(actualSource, /static declaration\s*=/)
        assert.match(actualSource, /defineInteractionComponent/)
    }
})

test("all six new ICs are registered for real instantiation without broadening domain access", () => {
    const registry = JSON.parse(readFileSync(join(repositoryRoot, "public/config/domainModel.json"), "utf8"))
    for (const name of classes.slice(1)) {
        const entry = registry.webPage.domains.frameworkDocumentation.interactionComponents[name]
        assert.ok(entry, "Unregistered component: " + name)
        assert.equal(entry.path, "../domains/webPage/frameworkDocumentation/interactionComponents/" + name + ".js")
        assert.equal(entry.access, undefined)
    }
})

test("timer owners cancel timers and reject callbacks from previous reset epochs", () => {
    for (const name of ["PizzaProductionIC", "PizzaConsumerIC"]) {
        const source = orchestratorDemoSources[name]
        assert.match(source, /clearTimeout\(this\.#timer\)/)
        assert.match(source, /this\.#generation\+\+/)
        assert.match(source, /generation !== this\.#generation/)
        assert.match(source, /stateChange\(\{action(?:: "finishEating")?, response: true\}\)/)
    }
})

test("orders are fulfilled through an input contract and resolved internal model", () => {
    assert.match(orchestratorDemoSources.OrdersIC, /orders: \{dataType: "array"\}/)
    assert.match(orchestratorDemoSources.OrdersIC, /method: "value", source: "orders"/)
    assert.match(orchestratorDemoSources.OrderProcessingIC, /contractFulfillment: \{value: \{orders: this\.#orders\}/)
    assert.match(orchestratorDemoSources.OrderProcessingIC, /this\.#orders\.splice\(/)
})


test("bakery and order processing retain structural enclosing panels", () => {
    const bakery = orchestratorDemoSources.BakeryWorkflowIC
    const processing = orchestratorDemoSources.OrderProcessingIC
    assert.match(bakery, /panel: \{parent: this, className: "BasicInteractionComponent"/)
    assert.match(bakery, /heading: \{parent: "panel"/)
    assert.match(bakery, /workflow: \{parent: "panel", className: "OrderProcessingIC"/)
    assert.match(bakery, /feedback: \{parent: "panel"/)
    assert.match(processing, /panel: \{parent: this, className: "BasicInteractionComponent"/)
    assert.match(processing, /heading: \{parent: "panel"/)
    assert.match(processing, /stages: \{parent: "panel"/)
    assert.match(processing, /activity: \{parent: "panel"/)
    for (const source of [bakery, processing]) {
        assert.match(source, /background: "#F4EFE4"/)
        assert.match(source, /border: "1px solid #b7b7b7"/)
    }
})

test("order retrieval, compact controls and three production stage boxes are declared", () => {
    const api = orchestratorDemoSources.OrdersAPIIC
    const production = orchestratorDemoSources.PizzaProductionIC
    const processing = orchestratorDemoSources.OrderProcessingIC
    const orders = orchestratorDemoSources.OrdersIC
    assert.ok(api.includes("numberOfOrders = 1 + Math.floor(Math.random() * 4)"))
    assert.ok(api.includes("this.#nextOrderId++"))
    assert.ok(api.includes("JSON.stringify(this.#latestOrders, null, 2)"))
    assert.ok(production.includes("grid-template-columns:repeat(3,minmax(0,1fr))"))
    assert.ok(production.includes("#444;color:#fff;font-weight:700"))
    assert.ok(production.includes("#e3e3e3;color:#111;font-weight:400"))
    assert.doesNotMatch(production, /○/)
    assert.doesNotMatch(orders, /○/)
    assert.ok(processing.includes("this.#pendingDisplay"))
    assert.ok(processing.includes("this.#orders.push("))
    assert.ok(processing.includes('demoButton("checkOrders", "Check orders")'))
})

test("all four workflow components remain mounted, visible, and in responsive reading order", () => {
    const source = orchestratorDemoSources.OrderProcessingIC
    const childDefinitions = [...source.matchAll(/(?:api|orders|production|consumer): \{parent: "stages", className: "([^"]+)"/g)]
    assert.deepEqual(childDefinitions.map(match => match[1]), [
        "OrdersAPIIC", "OrdersIC", "PizzaProductionIC", "PizzaConsumerIC"
    ])
    assert.equal((source.match(/style: \[\{when: \{\}, style: \{display: "grid", minWidth: "0"\}\}\]/g) ?? []).length, 4)
    assert.doesNotMatch(source, /#consumerVisible|#productionVisible/)
    assert.doesNotMatch(source, /display: \(\) =>|display: "none"/)
    assert.ok(source.includes('gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr) minmax(0,2fr) minmax(0,2fr)"'))
    assert.match(source, /gridTemplateColumns: "repeat\(2,minmax\(0,1fr\)\)"/)
    assert.match(source, /gridTemplateColumns: "minmax\(0,1fr\)"/)
})


test("demo shell emphasizes current state at action font size", () => {
    assert.ok(orchestratorDemoSources.OrchestratorDemoUI.includes("font-size:12px;background:#444;color:#fff;font-weight:700"))
})


test("action availability is visually distinct and consumer assets are module relative", () => {
    assert.match(demoButton("open", "Open"), /background:#718900;color:#fff;font-weight:700/)
    assert.match(demoButton("close", "Close", false), /background:#e5e5e5;color:#555;font-weight:400/)
    assert.match(demoButton("close", "Close", false), / disabled/)
    assert.match(orchestratorDemoSources.PizzaConsumerIC, /import\.meta\.url/)
    for (const filename of ["kuinuBlack.gif", "kuinuBlackMunching.gif"]) {
        assert.ok(readFileSync(join(folder, "../../../../kuinuCore/resources", filename)).length > 0)
    }
})


test("QA is a timed production stage and API JSON uses 12px text", () => {
    assert.ok(orchestratorDemoSources.PizzaProductionIC.includes('["Create", "Bake", "QA check"]'))
    assert.ok(orchestratorDemoSources.OrdersAPIIC.includes("font-size:12px;max-height"))
})
