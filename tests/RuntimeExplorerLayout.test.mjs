import test from "node:test"
import assert from "node:assert/strict"
import {readFileSync} from "node:fs"
import {resolve} from "node:path"
import {buildWorkspaceSlotRelations} from "../public/domains/runtimeExplorer/ownershipTreeLayout.js"

const source = readFileSync(resolve("public/domains/runtimeExplorer/interactionComponents/RuntimeGraphIC.js"), "utf8")
const expansion = readFileSync(resolve("public/domains/runtimeExplorer/declaredOwnershipLayout.js"), "utf8")

test("Ownership Tree retains compact 48px cards and accessible authorized identities", () => {
    assert.match(source, /const width = 192, height = 48/)
    assert.match(source, /data-explorer-node=/)
    assert.match(source, /this\.#escape\(item\.id\)/)
    assert.match(source, /aria-label=/)
    assert.match(source, /componentAppearance\[item\.type\]/)
})

test("declared and live ownership remain distinct in the shared renderer", () => {
    assert.match(source, /this\.#mode === "Declared" \? "declaredOwns" : "owns"/)
    assert.match(source, /expandDeclaredOwnership\(components, ownershipEdges\)/)
    assert.match(source, /parent\.has\(edge\.to\)/)
    assert.match(source, /const sourceEdges = this\.#snapshot\.edges\.filter/)
    assert.match(source, /buildWorkspaceSlotRelations\(components, sourceEdges\)/)
    assert.match(source, /workspaceSlotParents\.has\(id\)/)
})

test("live workspace slot shells use authorized parentage and shared ownership", () => {
    const components = new Map([
        ["orchestrator", {type:"orchestrator"}],
        ["workspace", {type:"workspace"}],
        ["header", {type:"workspace"}],
        ["main", {type:"workspace"}],
        ["root", {type:"workspace"}],
        ["root-child", {type:"workspace"}],
        ["other-orchestrator", {type:"orchestrator"}]
    ])
    const relationships = [
        {kind:"owns",from:"orchestrator",to:"workspace"},
        {kind:"owns",from:"orchestrator",to:"header"},
        {kind:"owns",from:"orchestrator",to:"main"},
        {kind:"parentOf",from:"workspace",to:"header"},
        {kind:"parentOf",from:"workspace",to:"main"},
        {kind:"owns",from:"other-orchestrator",to:"root"},
        {kind:"owns",from:"orchestrator",to:"root-child"},
        {kind:"parentOf",from:"root",to:"root-child"}
    ]
    assert.deepEqual([...buildWorkspaceSlotRelations(components, relationships)],
        [["header","workspace"],["main","workspace"]])
})

test("recursion and excessive declared paths are explicitly bounded", () => {
    assert.match(expansion, /ancestors\.includes\(sourceId\)/)
    assert.match(expansion, /if \(recursive\)/)
    assert.match(expansion, /result\.size >= limit|occurrences\.size >= limit/)
    assert.match(source, /Declared ownership path expansion reached the 1000-occurrence limit/)
})

test("left-to-right forest layout preserves centered parents and shared branch connectors", () => {
    assert.match(source, /padding \+ depth \* \(width \+ gapX\)/)
    assert.match(source, /centers\[0\] \+ centers\.at\(-1\)/)
    assert.match(source, /const branchX = p\.x \+ width \+ gapX \/ 2/)
    assert.match(source, /for \(const root of roots\)/)
})

test("read-only UI never queries private runtime authority and preserves selection, search and fit", () => {
    assert.doesNotMatch(source, /new SemanticGraph|\.semanticSnapshot\(\)/)
    assert.match(source, /this\.#selected = this\.#perspective === "Semantics" && this\.#selected === nodeId \? null : nodeId/)
    assert.match(source, /this\.#filter\.trim\(\)\.toLocaleLowerCase\(\)/)
    assert.match(source, /this\.#ownershipFit = \["Ownership Tree", "Domain Model"\]\.includes\(this\.#perspective\)/)
    assert.match(source, /this\.#offsetX = this\.#offsetY = 0/)
})

test("temporary full-width Explorer layout preserves hidden side-panel components", () => {
    const page = readFileSync(resolve("public/domains/runtimeExplorer/interactionComponents/ExplorerPageIC.js"), "utf8")
    assert.match(page, /gridTemplateColumns: "minmax\(0, 1fr\)"/)
    assert.match(page, /sidePanel: \{parent: "content"/)
    assert.match(page, /display: "none"/)
    assert.match(page, /height: "calc\(100dvh - 65px\)"/)
})
