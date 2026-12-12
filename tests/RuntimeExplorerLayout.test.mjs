import test from "node:test"
import assert from "node:assert/strict"
import {readFileSync} from "node:fs"
import {resolve} from "node:path"

const source = readFileSync(resolve("public/domains/demo/runtimeExplorer/interactionComponents/RuntimeGraphIC.js"), "utf8")

test("Runtime Explorer uses compact cards with readable, accessible labels", () => {
    assert.match(source, /const width = 178, height = 58/)
    assert.match(source, /#nodeLabel\(node\)/)
    assert.match(source, /aria-label=/)
    assert.match(source, /data-explorer-node=/)
    assert.doesNotMatch(source, /width="570"/)
})

test("Runtime Explorer keeps non-structural relationships out of the hierarchy", () => {
    assert.match(source, /new Set\(\["contains", "owns"\]\)/)
    assert.match(source, /this\.#selected && \(edge\.from === this\.#selected \|\| edge\.to === this\.#selected\)/)
    assert.match(source, /if \(edge\.from === edge\.to \|\| parents\.has\(edge\.to\)\) continue/)
})

test("Runtime Explorer assigns separate grid positions deterministically", () => {
    assert.match(source, /\.sort\(\(a, b\) => a\.id\.localeCompare\(b\.id\)\)/)
    assert.match(source, /for \(let depth = 0; depth < columns\.length; depth\+\+\)/)
    assert.match(source, /index \* \(width \+ gapX\)/)
    assert.match(source, /depth \* \(height \+ gapY\)/)
})

test("Runtime Explorer preserves authorized-data-only read-only boundary", () => {
    assert.doesNotMatch(source, /ModuleRegistry|new SemanticGraph|\.snapshot\(\)/)
    assert.match(source, /this\.#snapshot\.edges\.filter/)
    assert.match(source, /this\.#escape\(node\.id\)/)
})

test("Runtime Explorer discards stale collapsed identity and retains authoritative search", () => {
    assert.match(source, /if \(descendants\.has\(id\)\) traverse\(id\)/)
    assert.match(source, /else this\.#collapsed\.delete\(id\)/)
    assert.match(source, /search \|\| !hidden\.has\(node\.id\)/)
})

test("Explorer forwards fit and mode and keeps query beside inspector", () => {
    const page = readFileSync(resolve("public/domains/demo/runtimeExplorer/interactionComponents/ExplorerPageIC.js"), "utf8")
    assert.match(page, /setView", \{perspective, filter, zoom, fit, mode\}/)
    for (const name of ["NodeInspectorIC", "prompt", "response"]) {
        assert.ok(page.includes(name + ': {parent: "sidePanel"'))
    }
    assert.ok(source.includes('data-explorer-expand='))
    assert.ok(source.includes('this.#fit ? "100%"'))
})
