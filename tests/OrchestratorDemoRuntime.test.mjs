import {test} from "node:test"
import assert from "node:assert/strict"
import {readFileSync} from "node:fs"
import {resolve, dirname} from "node:path"
import {fileURLToPath, pathToFileURL} from "node:url"
import {createContext, SourceTextModule, SyntheticModule} from "node:vm"
import {LayerDeclaration} from "../public/kuinuCore/LayerDeclaration.js"

// This harness executes the real IC action definitions with mocked Kuinu transport
// and a deterministic timer. It does not claim browser rendering or runtime parity.
const root = resolve(dirname(fileURLToPath(import.meta.url)), "../public/domains/webPage/frameworkDocumentation/interactionComponents")
const classNames = ["OrchestratorExampleIC", "BakeryWorkflowIC", "OrderProcessingIC", "OrdersAPIIC", "OrdersIC", "PizzaProductionIC", "PizzaConsumerIC"]

class FakeClock {
    now = 0
    sequence = 0
    pending = new Map()
    setTimeout = (callback, delay) => {
        const id = ++this.sequence
        this.pending.set(id, {at: this.now + delay, callback})
        return id
    }
    clearTimeout = id => this.pending.delete(id)
    async tick(duration) {
        const limit = this.now + duration
        while (true) {
            const ordered = [...this.pending].sort((a, b) => a[1].at - b[1].at || a[0] - b[0])
            if (!ordered.length || ordered[0][1].at > limit) break
            const [id, item] = ordered[0]
            this.pending.delete(id)
            this.now = item.at
            item.callback()
            // Async intent chains and independent timers resolve through microtasks.
            for (let i = 0; i < 350; i++) await Promise.resolve()
        }
        this.now = limit
        for (let i = 0; i < 350; i++) await Promise.resolve()
    }
}

test("simulated bakery, production and autonomous FIFO consumer cooperate by real IC action definitions", async () => {
    const clock = new FakeClock()
    const traffic = []
    const generatedBatches = []
    const randomValues = [0.99, 0, 0.25, 0.5, 0.75]
    let randomIndex = 0
    class MockInteractionComponent {
        constructor() {
            this.children = {}
            this.owner = null
            this.inputs = {}
        }
        defineInteractionComponent(definition) {
            const declaration = this.constructor.declaration
            const layer = declaration.layer
            if (layer && typeof layer === "object") {
                const {stateMachine, intentMapping, dataModel, composition, subscriptions, ...contracts} = layer
                definition = LayerDeclaration.fulfill({
                    ...contracts,
                    targetBehavior: {stateMachine, intentMapping, dataModel, composition, subscriptions}
                }, definition)
            }
            this.definition = definition
            this.currentState = definition.stateMachine().defaultState
            return {
                stateChange: async ({action, args = {}}) => this.execute(action, args),
                getInteractionComponent: id => {
                    if (!this.children[id]) throw new Error("Missing child: " + id)
                    return this.children[id]
                },
                sendIntent: async ({recipient, targetLayer, intentType, intent = {}}) => {
                    const declaration = recipient.constructor.declaration
                    assert.equal(typeof declaration.layer === "object" ? declaration.identity.id : declaration.layer, targetLayer)
                    return await dispatch(this, recipient, intentType, intent)
                },
                intent2Owner: async ({type, intent = {}}) => await dispatch(this, this.owner, type, intent),
                data: async name => this.inputs[name],
                refreshInteractionComponent: async id => {}
            }
        }
        async execute(action, args = {}) {
            const rules = this.definition.stateMachine().rules[this.currentState]?.actions ?? {}
            const rule = rules[action]
            if (!rule) return {outcome: "ignored", context: {reason: "actionNotAvailable", action}}
            if (rule.guard && !await rule.guard(args)) return {outcome: "ignored", context: {reason: "guardRejected", action}}
            const original = this.currentState
            if (rule.interState) this.currentState = rule.interState
            try {
                const result = await rule.action?.(args)
                if (rule.target) this.currentState = rule.target
                return {outcome: "executed", result, context: {previousState: original, currentState: this.currentState}}
            } catch (error) {
                return {outcome: "failed", context: {reason: error.message, action}}
            }
        }
    }
    async function dispatch(sender, recipient, intentType, payload) {
        assert.ok(recipient, "Missing recipient " + intentType)
        const senderLayer = sender.constructor.declaration.layer
        const recipientLayer = recipient.constructor.declaration.layer
        const outbound = (typeof senderLayer === "object" ? senderLayer : sender.constructor.declaration).intentContract.outbound[intentType]
        const inbound = (typeof recipientLayer === "object" ? recipientLayer : recipient.constructor.declaration).intentContract.inbound[intentType]
        assert.ok(outbound, sender.constructor.name + " did not declare " + intentType)
        assert.ok(inbound, recipient.constructor.name + " did not accept " + intentType)
        for (const declaration of [outbound, inbound]) {
            if (!declaration.parameters) continue
            for (const [name, rule] of Object.entries(declaration.parameters)) {
                assert.equal(typeof payload[name], rule.dataType, intentType + "." + name)
            }
        }
        const action = recipient.definition.intentMapping().inbound[intentType]?.[0]?.action
        assert.ok(action, "Unmapped intent: " + intentType)
        const response = await recipient.execute(action, payload)
        traffic.push({from: sender.constructor.name, to: recipient.constructor.name, intentType, outcome: response.outcome})
        if (intentType === "getOrders" && response.outcome === "executed") generatedBatches.push(response.result.map(order => ({...order})))
        return response
    }
    const context = createContext({
        console,
        URL,
        setTimeout: clock.setTimeout,
        clearTimeout: clock.clearTimeout,
        Math: Object.assign(Object.create(Math), {random: () => randomValues[randomIndex++ % randomValues.length]})
    })
    const cache = new Map()
    const fakeBase = new SyntheticModule(["InteractionComponent"], function () {
        this.setExport("InteractionComponent", MockInteractionComponent)
    }, {context, identifier: "fake:InteractionComponent"})
    function resolveModule(path) {
        if (!cache.has(path)) {
            cache.set(path, new SourceTextModule(readFileSync(path, "utf8"), {context, identifier: path, initializeImportMeta: meta => {meta.url = pathToFileURL(path).href}}))
        }
        return cache.get(path)
    }
    async function linker(specifier, referencingModule) {
        if (specifier === "kuinu/InteractionComponent.js") return fakeBase
        return resolveModule(resolve(dirname(referencingModule.identifier), specifier))
    }
    const constructors = {}
    for (const name of classNames) {
        const sourceModule = resolveModule(resolve(root, name + ".js"))
        if (sourceModule.status === "unlinked") await sourceModule.link(linker)
        if (sourceModule.status === "linked") await sourceModule.evaluate()
        constructors[name] = sourceModule.namespace[name]
    }
    function instantiate(name, owner = null) {
        const component = new constructors[name]()
        component.owner = owner
        for (const [id, spec] of Object.entries(component.definition.UIdefinition().default)) {
            if (!constructors[spec.className]) continue
            const child = instantiate(spec.className, component)
            child.inputs = spec.contractFulfillment?.value ?? {}
            component.children[id] = child
        }
        return component
    }
    const wrapper = instantiate("OrchestratorExampleIC")
    // The real host is DocumentationPageIC; model its declared observer here.
    const observations = []
    wrapper.owner = {
        constructor: {declaration: {layer: "DocumentationPageIC", intentContract: {inbound: {exampleObserved: {}}}}},
        definition: {intentMapping: () => ({inbound: {exampleObserved: [{action: "observe"}]}})},
        execute: async (action, args) => {observations.push(args); return {outcome: "executed"}}
    }
    const bakery = wrapper.children.bakery
    const processing = bakery.children.workflow
    const api = processing.children.api
    const orders = processing.children.orders
    const production = processing.children.production
    const consumer = processing.children.consumer
    const html = (component, id) => component.definition.UIdefinition().default[id].parameters.innerHTML()
    const succeeds = async (component, action, args) => {
        const result = await component.execute(action, args)
        assert.equal(result.outcome, "executed", action + " " + JSON.stringify(result.context))
    }

    // The integrated demo now starts Open; exercise the closed-to-open boundary explicitly.
    assert.equal(bakery.currentState, "Open")
    await succeeds(bakery, "closeBakery")
    assert.equal(processing.currentState, "Closed")
    await succeeds(processing, "checkOrders") // fetch while closed
    assert.equal(generatedBatches.length, 1)
    assert.match(html(api, "status"), /&quot;pizza&quot;: &quot;Margherita&quot;/)
    await succeeds(processing, "displayOrders")
    assert.equal((await orders.execute("selectOrder", {id: 0})).outcome, "ignored")
    await succeeds(bakery, "openBakery")
    assert.equal(bakery.currentState, "Open")
    await succeeds(processing, "checkOrders")
    assert.match(html(api, "status"), /Latest getOrders\(\) response \(4 orders/)
    await succeeds(processing, "displayOrders")
    assert.match(html(orders, "orders"), /Margherita/)
    await succeeds(orders, "selectOrder", {id: 0})
    await succeeds(processing, "bakePizza")
    assert.equal(production.currentState, "Creating")
    assert.equal((await processing.execute("bakePizza")).outcome, "ignored")
    assert.match(html(production, "status"), /#444;color:#fff;font-weight:700/)
    await succeeds(processing, "checkOrders") // repeated fetch during production
    await succeeds(processing, "displayOrders") // do not enable selection mid-production
    assert.equal((await orders.execute("selectOrder", {id: 8})).outcome, "ignored")
    await clock.tick(2000)
    assert.equal(production.currentState, "Baking")
    await clock.tick(1333)
    assert.equal(production.currentState, "CheckingQA")
    assert.match(html(production, "status"), /QA check/)
    assert.match(html(consumer, "status"), /Queued: 0 · Eaten: 0/)
    await clock.tick(1999)
    assert.equal(production.currentState, "CheckingQA")
    await clock.tick(1)
    assert.equal(production.currentState, "Idle")
    assert.match(html(orders, "orders"), /✓ Margherita/)
    assert.match(html(orders, "orders"), /data-order="8"/)
    assert.match(html(orders, "orders"), /data-status="completed"/)
    assert.match(html(consumer, "status"), /Queued: 1 · Eaten: 0/)
    await succeeds(orders, "selectOrder", {id: 1})
    await succeeds(processing, "bakePizza")
    await clock.tick(5333)
    assert.match(html(consumer, "status"), /Queued: 2 · Eaten: 0/)
    await succeeds(bakery, "closeBakery")
    assert.equal(processing.currentState, "Closed")
    await succeeds(processing, "checkOrders") // fetch again while closed, after completed orders
    await succeeds(processing, "displayOrders")
    assert.match(html(orders, "orders"), /✓ Margherita/)
    assert.equal((await orders.execute("selectOrder", {id: 12})).outcome, "ignored")
    assert.equal((await processing.execute("bakePizza")).outcome, "ignored")
    await clock.tick(4667)
    assert.match(html(consumer, "status"), /Queued: 1 · Eaten: 1/)
    await clock.tick(10000)
    assert.match(html(consumer, "status"), /Queued: 0 · Eaten: 2/)
    assert.equal(consumer.currentState, "Idle")
    assert.equal((await orders.execute("selectOrder", {id: 0})).outcome, "ignored")

    assert.equal(generatedBatches.length, 4)
    assert.ok(generatedBatches.every(batch => batch.length >= 1 && batch.length <= 4))
    const fetchedOrders = generatedBatches.flat()
    assert.equal(new Set(fetchedOrders.map(order => order.id)).size, fetchedOrders.length)
    assert.ok(fetchedOrders.every(order => ["Margherita", "Diavola", "Hawaii", "Prosciutto"].includes(order.pizza)))
    await succeeds(bakery, "openBakery")
    await succeeds(bakery, "resetBakery")
    assert.equal(bakery.currentState, "Closed")
    assert.match(html(consumer, "status"), /Queued: 0 · Eaten: 0/)
    await succeeds(bakery, "openBakery")
    await succeeds(processing, "checkOrders")
    assert.equal(generatedBatches.at(-1)[0].id, 0) // reset also resets API IDs
    await succeeds(processing, "displayOrders")
    await succeeds(orders, "selectOrder", {id: 2})
    await succeeds(processing, "bakePizza")
    await clock.tick(3333)
    assert.equal(production.currentState, "CheckingQA")
    await succeeds(bakery, "resetBakery")
    await clock.tick(30000)
    assert.equal(production.currentState, "Idle")
    assert.match(html(consumer, "status"), /Queued: 0 · Eaten: 0/)
    assert.ok(traffic.some(item => item.intentType === "getOrders" && item.outcome === "executed"))
    assert.ok(traffic.some(item => item.intentType === "pizzaProduced" && item.outcome === "executed"))
    assert.ok(traffic.some(item => item.intentType === "receivePizza" && item.outcome === "executed"))
    assert.ok(traffic.some(item => item.intentType === "pizzaEaten" && item.outcome === "executed"))
    assert.ok(traffic.some(item => item.intentType === "exampleObserved" && item.outcome === "executed"))
    assert.ok(observations.length > 0)

    // Exercise each possible random batch size and preserve a selection across redisplay.
    const typeDraws = [0, 0.25, 0.5, 0.75]
    const randomQueue = []
    for (const numberOfOrders of [1, 2, 3, 4]) {
        randomQueue.push((numberOfOrders - 0.5) / 4)
        randomQueue.push(...typeDraws.slice(0, numberOfOrders))
    }
    randomValues.splice(0, randomValues.length, ...randomQueue)
    randomIndex = 0
    const batchCountBeforeVariants = generatedBatches.length
    await succeeds(processing, "checkOrders") // one order, bakery closed
    await succeeds(processing, "displayOrders")
    await succeeds(bakery, "openBakery")
    await succeeds(orders, "selectOrder", {id: 0})
    assert.match(html(orders, "orders"), /data-status="selected"/)
    await succeeds(processing, "checkOrders") // two orders, selected item survives
    await succeeds(processing, "displayOrders")
    assert.match(html(orders, "orders"), /data-order="0" data-status="selected"/)
    await succeeds(bakery, "closeBakery")
    await succeeds(processing, "checkOrders") // three orders, bakery closed
    await succeeds(processing, "displayOrders")
    assert.equal((await orders.execute("selectOrder", {id: 3})).outcome, "ignored")
    await succeeds(processing, "checkOrders") // four orders, bakery closed
    await succeeds(processing, "displayOrders")
    const varied = generatedBatches.slice(batchCountBeforeVariants)
    assert.deepEqual(varied.map(batch => batch.length), [1, 2, 3, 4])
    assert.equal(new Set(varied.flat().map(order => order.id)).size, 10)
    assert.ok(varied.flat().every(order => typeDraws.some((_, index) => ["Margherita", "Diavola", "Hawaii", "Prosciutto"][index] === order.pizza)))
    await succeeds(bakery, "resetBakery")
    assert.match(html(api, "status"), /No response yet/)
    assert.doesNotMatch(html(orders, "orders"), /data-order=/)
})
