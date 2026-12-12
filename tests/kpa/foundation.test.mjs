import test from "node:test"
import assert from "node:assert/strict"
import { SourceParser } from "../../tools/kpa/engine/SourceParser.js"
import { ProtocolGraph } from "../../tools/kpa/engine/ProtocolGraph.js"
import { DiagnosticReport } from "../../tools/kpa/engine/DiagnosticReport.js"

test("parser handles private fields and static declarations without execution", () => {
    const result = new SourceParser().parse({file: "Example.js", source: "class Example { static declaration = {layer: 'Example'}; #value = 1 }; throw new Error('never execute')"})
    assert.equal(result.ast.body[0].type, "ClassDeclaration")
    assert.equal(result.ast.body[0].loc.start.line, 1)
})
test("parser reports source file on syntax failure", () => {
    assert.throws(() => new SourceParser().parse({file: "Broken.js", source: "class {"}), /Broken.js/)
})
test("graph separates relationship types and protects stored data", () => {
    const graph = new ProtocolGraph()
    graph.addNode({id: "a", type: "class"})
    graph.addNode({id: "b", type: "class"})
    graph.addRelationship({id: "1", type: "ownership", source: "a", target: "b"})
    graph.addRelationship({id: "2", type: "subscription", source: "b", target: "a"})
    const snapshot = graph.toJSON()
    snapshot.nodes[0].id = "changed"
    assert.equal(graph.toJSON().nodes[0].id, "a")
    assert.equal(graph.toJSON().relationships.length, 2)
    assert.throws(() => graph.addRelationship({id: "3", type: "ownership", source: "a", target: "missing"}))
    assert.throws(() => graph.addNode({id: "a", type: "class"}))
})
test("diagnostics preserve unknown separately from incompatible", () => {
    const report = new DiagnosticReport()
    report.add({code: "TEST", message: "Dynamic expression", status: "indeterminate"})
    assert.deepEqual(report.toJSON().summary, {compatible: 0, incompatible: 0, indeterminate: 1})
    assert.throws(() => report.add({code: "TEST", message: "Invalid", status: "unknown"}))
})
