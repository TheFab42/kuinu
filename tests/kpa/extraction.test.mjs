import test from "node:test"
import assert from "node:assert/strict"
import { SourceParser } from "../../tools/kpa/engine/SourceParser.js"
import { DeclarationExtractor } from "../../tools/kpa/engine/DeclarationExtractor.js"
import { readFileSync } from "node:fs"

const extract = source => new DeclarationExtractor().extract(new SourceParser().parse({source, file: "Example.js"}))
const property = (object, name) => object.entries.find(entry => entry.name === name).value

test("extracts real Collection declarations and component documentation", () => {
    const source = readFileSync(new URL("../../public/kuinuCore/Collection.js", import.meta.url), "utf8")
    const result = extract(source)
    const component = result.classes.find(item => item.name === "Collection")
    assert.equal(component.superclass, "InteractionComponent")
    assert.equal(property(property(component.declarations[0].value, "identity"), "id").value, "Collection")
    const layer = property(component.declarations[0].value, "layer")
    assert.equal(property(property(property(layer, "dataModel"), "items"), "dataType").value, "array")
    assert.equal(component.layerDefinitions[0].method, "defineInteractionComponent")
    assert.equal(result.componentDocumentation[0].sections.find(section => section.tag === "name").lines[0], "Collection")
    const definition = component.layerDefinitions[0].arguments[0]
    assert.equal(property(property(definition, "actions"), "render").kind, "callable")
    assert.equal(property(definition, "UIdefinition").returnExpression.source, "this.#UIdefinition")
})
test("preserves dynamic values, spread and duplicate keys without executing code", () => {
    const result = extract("export class Example { static declaration = {a: null, a: 1, b: unknown(), ...other, [key]: 2, c: () => 3}; } throw new Error('never execute')")
    const entries = result.classes[0].declarations[0].value.entries
    assert.equal(entries[0].value.value, null)
    assert.equal(entries[1].value.value, 1)
    assert.equal(entries[2].value.kind, "unresolved")
    assert.equal(entries[3].kind, "unresolved")
    assert.equal(entries[4].kind, "unresolved")
    assert.equal(entries[5].value.returnExpression.value, 3)
})
test("extracts import aliases and distinguishes absent initializer", () => {
    const result = extract("import Base, { Other as Alias } from './base.js'; export default class Example extends Base { #field; }")
    assert.deepEqual(result.imports[0].bindings, [{local: "Base", imported: "default"}, {local: "Alias", imported: "Other"}])
    assert.equal(result.classes[0].fields[0].value.kind, "unresolved")
})
test("does not treat arbitrary function bodies as resolved return values", () => {
    const result = extract("class Example { static declaration = {f: () => { sideEffect(); return 1 }, a: [1,, ...items]}; }")
    const declaration = result.classes[0].declarations[0].value
    assert.equal(property(declaration, "f").returnExpression, null)
    assert.equal(property(declaration, "a").items[1].kind, "unresolved")
    assert.equal(property(declaration, "a").items[2].kind, "unresolved")
})
