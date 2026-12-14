import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { SourceParser } from "../../tools/kpa/engine/SourceParser.js"
import { DeclarationExtractor } from "../../tools/kpa/engine/DeclarationExtractor.js"
import { StaticReferenceResolver } from "../../tools/kpa/engine/StaticReferenceResolver.js"

const extract = source => new DeclarationExtractor().extract(new SourceParser().parse({file: "Example.js", source}))
test("resolves real Collection layer and private definition structures", () => {
    const source = readFileSync(new URL("../../public/kuinuCore/Collection.js", import.meta.url), "utf8")
    const result = extract(source)
    const declaration = result.classes.find(item => item.name === "Collection")
    const layer = new StaticReferenceResolver().resolveLayerDefinitions({declaration, classes: result.classes})[0]
    const properties = new Map(layer.properties.map(item => [item.name, item]))
    assert.equal(properties.get("layer").value.value, "Collection")
    assert.equal(properties.get("UIdefinition").value.kind, "object")
    assert.equal(properties.get("UIdefinition").mode, "providerReturnStructure")
    assert.equal(properties.get("onRender").value.kind, "callable")
})
test("cycles and unknown references remain indeterminate", () => {
    const declaration = extract("class Example { #a = this.#b; #b = this.#a; #c = unknown(); }").classes[0]
    const resolver = new StaticReferenceResolver()
    assert.match(resolver.resolve({expression: declaration.fields[0].value, declaration}).reason, /Cyclic/)
    assert.equal(resolver.resolve({expression: declaration.fields[2].value, declaration}).status, "indeterminate")
})
test("does not infer properties through spreads or duplicate keys", () => {
    for (const object of ["{layer: 'A', ...other}", "{layer: 'A', layer: 'B'}"]) {
        const declaration = extract("class Example { static declaration = " + object + "; #layer = Example.declaration.layer; }").classes[0]
        assert.equal(new StaticReferenceResolver().resolve({expression: declaration.fields[1].value, declaration}).status, "indeterminate")
    }
})
