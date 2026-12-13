import test from "node:test"
import assert from "node:assert/strict"
import {readFileSync} from "node:fs"
import {resolve} from "node:path"

const source = name => readFileSync(resolve("public/domains", name), "utf8")

test("active/inactive items restore all declarative binding data models", () => {
    for (const name of [
        "demo/agent/interactionComponents/ActiveInactiveItem.js",
        "demo/pizzaFactory/interactionComponents/ActiveInactiveItem2.js"
    ]) {
        const text = source(name)
        assert.match(text, /dataModel:\s*\{/)
        for (const attribute of [
            "label", "backgroundColorActive", "backgroundColorInactive",
            "initiallyActive", "clickRecipient"
        ]) {
            assert.match(text, new RegExp(
                attribute + ":\\s*\\{[^}]*resolve:\\s*\\[\\{method:\\s*\"binding\",\\s*source:\\s*\"" +
                attribute + "\"\\}\\]"
            ))
        }
    }
})

test("ActiveInactiveItem2 preserves the null clickRecipient default", () => {
    const text = source("demo/pizzaFactory/interactionComponents/ActiveInactiveItem2.js")
    assert.match(text, /clickRecipient:\s*\{default:\s*null,\s*resolve:/)
})

test("ArchitecturePillar restores all bound internal data attributes", () => {
    const text = source("webPage/landingPage/interactionComponents/ArchitecturePillar.js")
    assert.match(text, /dataModel:\s*\{/)
    for (const attribute of ["title", "illustration", "annotation", "clickRecipient"]) {
        assert.match(text, new RegExp(
            attribute + ":\\s*\\{resolve:\\s*\\[\\{method:\\s*\"binding\",\\s*source:\\s*\"" +
            attribute + "\"\\}\\]"
        ))
    }
})

test("EntryInteractionComponent2 restores its initial state transition", () => {
    const text = source("webPage/interactionComponents/EntryInteractionComponent2.js")
    assert.match(text, /initialAction:\s*"instantiate"/)
    assert.match(text, /instantiate:\s*\{target:\s*"Instantiated",\s*action:\s*"Default_instantiate"\}/)
    assert.match(text, /Default_instantiate:\s*async\s*\(\)\s*=>\s*await this\.#initialize\(\)/)
})

test("LayoutComponent grants only the explicit requesting domain", () => {
    const model = JSON.parse(readFileSync(resolve("public/config/domainModel.json"), "utf8"))
    const entry = model.demo.domains.proofOfConcepts.domains.layouts.interactionComponents.LayoutComponent
    assert.deepEqual(entry.access.instantiate, {
        scope: "explicit",
        domains: [
            "kuinu.demo.proofOfConcepts.layouts",
            "kuinu.webPage"
        ]
    })
})
