import test from "node:test"
import assert from "node:assert/strict"
import { fileURLToPath } from "node:url"
import { ProtocolAnalyzer } from "../../tools/kpa/engine/ProtocolAnalyzer.js"

test("extracts PizzaSelector collection members with separate owner and fulfillment provider", async () => {
    const result = await new ProtocolAnalyzer().analyze({root: fileURLToPath(new URL("../../", import.meta.url))})
    const site = result.graph.nodes.find(node => node.type === "symbolicUISite" && node.owner === "kuinu.demo.agent.PizzaSelector" && node.name === "pizzaItems")
    assert.ok(site)
    const member = result.graph.nodes.find(node => node.type === "symbolicCollectionMember" && node.collectionSiteId === site.id)
    assert.ok(member)
    assert.equal(member.targetClassId, "kuinu.demo.agent.ActiveInactiveItem")
    assert.equal(member.owner, "kuinu.Collection")
    assert.equal(member.fulfillmentProvider, "kuinu.demo.agent.PizzaSelector")
    assert.equal(member.idField, "value")
    assert.equal(member.cardinality, "dynamic")
    const edge = result.graph.relationships.find(edge => edge.type === "fulfillment" && edge.target === member.id)
    assert.equal(edge.scope, "rawItemId")
    assert.equal(edge.source, member.fulfillmentProvider)
    assert.ok(result.graph.relationships.some(edge => edge.type === "ownership" && edge.source === site.id && edge.target === member.id))
    assert.ok(result.coverage.collectionMemberSites > 0)
})
