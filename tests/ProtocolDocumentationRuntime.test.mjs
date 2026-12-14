import {test} from "node:test"
import assert from "node:assert/strict"
import {readFileSync} from "node:fs"
import {createContext, SourceTextModule, SyntheticModule} from "node:vm"

test("protocol and other documentation topics render only children of present parents", async () => {
    class MockInteractionComponent {
        defineInteractionComponent(definition) {
            this.definition = definition
            return {
                data: async name => this.inputs[name],
                intent2Owner: async request => {
                    this.navigation = request
                    return {outcome: "executed"}
                }
            }
        }
    }

    const context = createContext({URL})
    const filename = new URL("../public/domains/webPage/frameworkDocumentation/interactionComponents/DocumentationPageIC.js", import.meta.url)
    const module = new SourceTextModule(readFileSync(filename, "utf8"), {
        context,
        initializeImportMeta: meta => {meta.url = filename.href}
    })
    await module.link(specifier => {
        const name = specifier.split("/").pop().replace(".js", "")
        const exports = name === "InteractionComponent"
            ? {InteractionComponent: MockInteractionComponent}
            : ["componentDetails", "exampleSources", "playbookSources"].includes(name)
                ? name === "exampleSources" ? {exampleSources: {}, orchestratorDemoSources: {}} : {[name]: {}}
                : {[name]: class {}}
        return new SyntheticModule(Object.keys(exports), function () {
            for (const [key, value] of Object.entries(exports)) this.setExport(key, value)
        }, {context})
    })
    await module.evaluate()

    for (const topic of ["Kuinu Protocol", "Orchestrator", "Workspace", "Domain Model"]) {
        const page = new module.namespace.DocumentationPageIC()
        page.inputs = {topic}
        const definition = page.definition.UIdefinition().default
        const rendered = new Set()
        for (const [id, element] of Object.entries(definition)) {
            if (element.condition && !await element.condition()) continue
            if (typeof element.parent === "string") {
                assert.ok(rendered.has(element.parent), `${topic}: ${id} requires missing parent ${element.parent}`)
            }
            rendered.add(id)
        }

        if (topic === "Kuinu Protocol") {
            assert.ok(rendered.has("protocolReader"))
            assert.equal(definition.protocolReader.contractFulfillment.value.expandable, true)
            for (const id of ["responsibilities", "protocolPanel", "simulationSection", "source"]) {
                assert.equal(rendered.has(id), false, id)
            }
            let prevented = false
            await definition.protocolLink.events[0].function({preventDefault: () => {prevented = true}})
            assert.equal(prevented, true)
            assert.equal(page.navigation.type, "documentationNavigate")
            assert.equal(page.navigation.intent.id, "protocol")
        } else {
            assert.ok(rendered.has("responsibilities"))
            assert.ok(rendered.has("protocolPanel"))
            assert.equal(rendered.has("protocolReader"), false)
        }
    }
})
