import test from "node:test"
import assert from "node:assert/strict"
import {fileURLToPath} from "node:url"
import {ProtocolAnalyzer} from "../../tools/kpa/engine/ProtocolAnalyzer.js"
import {KnowledgeCatalog} from "../../tools/kpa/engine/KnowledgeCatalog.js"
test("discovers registered knowledge and describes classes and playbooks",async()=>{
    const report=await new ProtocolAnalyzer().analyze({root:fileURLToPath(new URL("../../",import.meta.url))})
    const catalog=new KnowledgeCatalog(report)
    const discovery=catalog.discover("subscription")
    assert.ok(discovery.total>0)
    assert.deepEqual(discovery,catalog.discover("subscription"))
    const playbook=catalog.describe("diagnoseIntent")
    assert.equal(playbook.status,"resolved")
    assert.ok(playbook.entry.properties.investigationSteps.value.length)
    assert.ok(playbook.relationships.every(r=>r.status==="resolved"))
    const collection=catalog.describe("kuinu.Collection")
    assert.equal(collection.status,"resolved")
    assert.ok(collection.contracts.length)
    assert.equal(catalog.describe("notRegistered").status,"unresolved")
})
