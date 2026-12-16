import test from "node:test"
import assert from "node:assert/strict"
import { fileURLToPath } from "node:url"
import { SourceLoader } from "../../tools/kpa/engine/SourceLoader.js"
import { DomainModelResolver } from "../../tools/kpa/engine/DomainModelResolver.js"

const root = fileURLToPath(new URL("../../", import.meta.url))
test("resolves real domain models without merging registered identities", async () => {
    const loader = new SourceLoader({root})
    const result = await new DomainModelResolver({loader}).resolve()
    const modules = new Map(result.modules.map(module => [module.id, module]))
    assert.ok(modules.get("kuinu.demo.proofOfConcepts.authentication.AuthOrchestrator").file)
    assert.equal(modules.get("kuinu.widgets.TextElement").file, modules.get("kuinu.widgets.PicElement").file)
    assert.equal(modules.get("kuinu.Collection").access.receiveIntents, "descendants")
    assert.deepEqual(modules.get("kuinu.demo.agent.PizzaSelector").access.instantiate, {scope: "explicit", domains: ["kuinu.demo.agent", "kuinu.demo.pizzaFactory"]})
    assert.equal(result.domains.find(domain => domain.id === "kuinu.widgets.navigation").parent, "kuinu.widgets")
    const loaded = await loader.load(modules.get("kuinu.Collection").file)
    assert.match(loaded.source, /class Collection/)
})
test("source loader rejects external and escaping references", async () => {
    const loader = new SourceLoader({root})
    assert.throws(() => loader.resolveReference({file: "public/config/domainModel.json", reference: "https://example.org/a.js"}))
    assert.throws(() => loader.resolveReference({file: "public/config/domainModel.json", reference: "../../../outside.js"}))
    await assert.rejects(loader.load("../outside.js"))
})
test("rejects duplicate domains and contains components with unknown explicit domains", async () => {
    const resolve = async (framework, application) => new DomainModelResolver({loader: {
        loadJSON: async file => ({file, model: file === "framework" ? framework : application}),
        resolveReference: ({reference}) => reference
    }}).resolve({frameworkFile: "framework", applicationFile: "application"})
    await assert.rejects(resolve({domains: {demo: {}}}, {demo: {}}), /duplicate domain/)
    const result = await resolve({interactionComponents: {
        Example: {path: "Example.js", access: {instantiate: {scope: "explicit", domains: ["kuinu.missing"]}}},
        Healthy: {path: "Healthy.js"}
    }}, {})
    assert.deepEqual(result.modules.map(module=>module.id),["kuinu.Healthy"])
    assert.equal(result.unavailableModules[0].id,"kuinu.Example")
    assert.match(result.unavailableModules[0].reason,/unknown explicit access domain/)
})

test("recognizes the runtime registry's domain semantics, knowledge and discovery metadata", async () => {
    const loader = new SourceLoader({root})
    const resolved = await new DomainModelResolver({loader}).resolve()
    assert.ok(resolved.domains.some(domain => domain.id === "kuinu.demo"))
    assert.ok(resolved.modules.some(module => module.id === "kuinu.runtimeExplorer.ExplorerOrchestrator"))
    assert.ok(resolved.modules.some(module => module.id === "kuinu.runtimeExplorer.RuntimeGraphIC"))
})
