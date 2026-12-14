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
    assert.match(text, /instantiate:\s*\{interState:\s*null,\s*target:\s*"Instantiated",\s*action:\s*"Default_instantiate"\}/)
    assert.match(text, /Default_instantiate:\s*async\s*\(\)\s*=>\s*await this\.#initialize\(\)/)
})

test("Entry navigation declares authentic live PoC presentations", () => {
    const text = source("webPage/orchestrators/EntryOrchestrator.js")
    assert.match(text, /demosDerived:\s*\{component:\s*"DerivedComponent"/)
    assert.match(text, /demosNested:\s*\{component:\s*"NestedCollection"/)
    assert.match(text, /demosLayout:\s*\{component:\s*"LayoutComponent"/)
    assert.match(text, /if \(id === "dataBinding"\)/)
    assert.match(text, /if \(id === "nestedCollections"\)/)
    assert.match(text, /if \(id === "responsiveLayouts"\)/)
})

test("Settings PoC is unified and consumes its own effective Workspace settings", () => {
    const entry = source("webPage/orchestrators/EntryOrchestrator.js")
    const settings = source("demo/proofOfConcepts/settings/interactionComponents/SettingsDemo.js")
    const language = source("demo/proofOfConcepts/settings/interactionComponents/LanguageContent.js")
    assert.match(entry, /settingsDemo:\s*\{component:\s*"SettingsDemo",\s*workspace:\s*"EntryWorkspace",\s*target:\s*"main"/)
    assert.doesNotMatch(entry, /languageSelector:\s*\{component/)
    assert.match(settings, /Workspace settings/)
    assert.match(settings, /Localized component/)
    assert.match(settings, /Runtime enum resolution/)
    assert.match(settings, /availableBondTypes/)
    assert.match(language, /settingsContext\(\)/)
    assert.match(language, /Welcome to Kuinu!/)
    assert.match(language, /Kuinuへようこそ！/)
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

    test("Root presentation targets the bootstrap Workspace and never itself", () => {
        const text = source("webPage/orchestrators/EntryOrchestrator.js")
        assert.match(text, /entryWorkspace:\s*\{component:\s*"EntryWorkspace",\s*workspace:\s*"kuinuRootShell"/)
    })

    test("Runtime Explorer exposes capabilities generically without Pizza Factory intents", () => {
        const text = source("runtimeExplorer/orchestrators/ExplorerOrchestrator.js")
        assert.doesNotMatch(text, /createPizza|bakePizza|workflowAction|requestFood/)
        assert.match(text, /discoverAgenticCapabilities/)
        assert.match(text, /executeAgenticCapability/)
    })

    test("Subscription declarations use runtime identities and unsubscribe reconciles refresh", () => {
        const text = readFileSync(resolve("public/kuinuCore/Messenger.js"), "utf8")
        assert.match(text, /runtime:\"\s*\+\s*runtimeId/)
        assert.match(text, /application:\"\s*\+\s*runtimeId/)
        assert.match(text, /#reconcileUnifiedSubscriptions\(retained\)/)
    })
})
