import test from "node:test"
import assert from "node:assert/strict"
import {fileURLToPath} from "node:url"
import {existsSync} from "node:fs"
import {resolve} from "node:path"
import {ProtocolAnalyzer} from "../../tools/kpa/engine/ProtocolAnalyzer.js"
import {briefKnowledge} from "../../tools/kpa/engine/ReportView.js"
import {KnowledgeCatalog} from "../../tools/kpa/engine/KnowledgeCatalog.js"

const academyModules = [
    "mentalModel",
    "participants",
    "protocol",
    "perspectives",
    "compositionCommunication",
    "resolution",
    "engineering",
    "visualDesign"
]

const academyArchitectureCases = [
    "delegatedOrchestration",
    "nestedComposition",
    "contextualSettings",
    "externalServiceBoundary",
    "agenticInteraction"
]
const academyAppliedCases = [
    "applicationMigration",
    "architecturalEvidence",
    "authorityBoundaries",
    "communicationDiagnostics",
    "knowledgeDiscrepancy",
    "externalApplicationEngineering",
    "autonomousApplicationEngineering"
]
const academyCases = [...academyArchitectureCases,...academyAppliedCases]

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

test("discovery is concise, classified and bounded; incoming edges preserve direction",()=>{
    const entry=(id,kind,description,relations={},properties={})=>({identity:{id,name:id,type:"Concept"},source:id,registrations:["test:"+id],semantics:{description},properties:{knowledgeKind:{value:kind},...properties},relations,evidence:{file:id+".json"}})
    const target=entry("subscription","concept","Subscription")
    const playbook=entry("diagnoseIntent","diagnosticPlaybook","x".repeat(500),{refersTo:["test:subscription"]},{symptoms:{value:["Intent not subscribed"]}})
    const catalog=new KnowledgeCatalog({knowledgeEntries:[target,playbook],contracts:[]})
    const found=catalog.discover("intent not subscribed",1,"diagnosticPlaybook")
    assert.equal(found.matches[0].identity.id,"diagnoseIntent")
    assert.equal(found.matches[0].summary.length,240)
    assert.equal(found.matches[0].semantics,undefined)
    assert.equal(catalog.describe("subscription").incomingRelationships[0].source.identity.id,"diagnoseIntent")
    assert.equal(catalog.describe("diagnoseIntent").relationships[0].target,"test:subscription")
    assert.throws(()=>catalog.discover("intent",0))
    assert.throws(()=>catalog.discover("intent",20,"unknown"))
})

test("engineering knowledge consolidation is discoverable without runtime startup",async()=>{
    const report=await new ProtocolAnalyzer().analyze({root:fileURLToPath(new URL("../../",import.meta.url)),knowledgeOnly:true})
    const catalog=new KnowledgeCatalog(report)
    const cases=[
        ["presentationResolution","capacity","parked"],
        ["workspaceRole","notification","best effort"],
        ["behavioralExecution","state machine","lifecycle hooks"],
        ["composition","cardinality","immediate creation"],
        ["contextualEvolution","baseline","observed knowledge"],
        ["intendedSubscription","provenance","framework policy"],
        ["dataResolution","nullable","omission"]
    ]
    for(const [identity,...terms] of cases){
        const result=catalog.describe(identity)
        assert.equal(result.status,"resolved",identity)
        const description=result.entry.semantics.description.toLowerCase()
        for(const term of terms) assert.ok(description.includes(term.toLowerCase()),identity+": "+term)
        assert.ok(result.relationships.every(r=>r.status==="resolved"),identity+": relationship resolution")
    }
})

test("engineering problem keywords discover relevant semantic knowledge",async()=>{
    const report=await new ProtocolAnalyzer().analyze({root:fileURLToPath(new URL("../../",import.meta.url)),knowledgeOnly:true})
    const catalog=new KnowledgeCatalog(report)
    const cases=[
        ["cardinality immediate creation","composition"],
        ["nullable omission defaultValue","dataResolution"],
        ["parked claims capacity","presentationResolution"],
        ["subscription provenance framework policy","intendedSubscription"]
    ]
    for(const [query,identity] of cases){
        const discovery=catalog.discover(query,20,"concept")
        assert.ok(discovery.matches.some(match=>match.identity.id===identity),query+": "+identity)
        assert.deepEqual(discovery,catalog.discover(query,20,"concept"))
    }
})

test("Academy curriculum resolves concepts and exposes architectural perspectives",async()=>{
    const report=await new ProtocolAnalyzer().analyze({root:fileURLToPath(new URL("../../",import.meta.url)),knowledgeOnly:true})
    const catalog=new KnowledgeCatalog(report)
    const lesson=catalog.describe("aiArchitectureLearningPath")
    assert.equal(lesson.status,"resolved")
    const properties=lesson.entry.properties
    assert.deepEqual(properties.modules.value.map(module=>module.id),academyModules)
    assert.deepEqual(properties.advancedCases.value.map(item=>item.id),academyCases)
    assert.equal(properties.perspectiveLesson.value.perspectives.length,5)
    assert.ok(lesson.relationships.every(r=>r.status==="resolved"))
    for(const module of [...properties.modules.value,...properties.advancedCases.value]){
        for(const identity of module.concepts) assert.equal(catalog.describe(identity).status,"resolved",identity)
    }
})

test("Academy brief projection preserves essential learning without duplicating exercises",async()=>{
    const report=await new ProtocolAnalyzer().analyze({root:fileURLToPath(new URL("../../",import.meta.url)),knowledgeOnly:true})
    const full=new KnowledgeCatalog(report).describe("aiArchitectureLearningPath")
    const brief=briefKnowledge(full)
    assert.deepEqual(brief.modules.map(module=>module.id),academyModules)
    assert.equal(brief.perspectives.length,5)
    assert.equal(brief.resolutionOrder.length,3)
    assert.deepEqual(brief.advancedCases.map(item=>item.id),academyCases)
    assert.deepEqual(brief.advancedCases.filter(item=>item.track==="appliedEngineering").map(item=>item.id),academyAppliedCases)
    assert.equal(brief.acceptance,full.entry.properties.perspectiveLesson.value.exercise.acceptance)
    assert.ok(brief.modules.every(m=>m.example===undefined && m.concepts.length))
    assert.ok(JSON.stringify(brief).length<JSON.stringify(full).length)
    assert.deepEqual(brief,briefKnowledge(full))
})

test("evolutionary engineering governance is discoverable with resolved relationships",async()=>{
    const report=await new ProtocolAnalyzer().analyze({root:fileURLToPath(new URL("../../",import.meta.url)),knowledgeOnly:true})
    const catalog=new KnowledgeCatalog(report)
    for(const identity of ["engineeringCycle","creativeEvolution","executionAuthorization","diagnosticWorkflow","developmentApproach"]){
        const result=catalog.describe(identity)
        assert.equal(result.status,"resolved",identity)
        assert.ok(result.relationships.every(r=>r.status==="resolved"),identity)
    }
    const academy=briefKnowledge(catalog.describe("aiArchitectureLearningPath"))
    assert.ok(academy.modules.find(m=>m.id==="engineering").concepts.includes("creativeEvolution"))
})


test("Academy advanced cases resolve individually with source and acceptance evidence",async()=>{
    const root=fileURLToPath(new URL("../../",import.meta.url))
    const report=await new ProtocolAnalyzer().analyze({root,knowledgeOnly:true})
    const catalog=new KnowledgeCatalog(report)
    const lesson=catalog.describe("aiArchitectureLearningPath")
    for(const item of lesson.entry.properties.advancedCases.value){
        const result=catalog.describe(item.id)
        assert.equal(result.status,"resolved",item.id)
        assert.equal(result.entry.identity.id,item.id)
        assert.equal(result.entry.properties.knowledgeKind.value,"learningCase")
        assert.equal(result.entry.properties.track.value,item.track)
        assert.ok(result.relationships.length && result.relationships.every(r=>r.status==="resolved"),item.id)
        assert.ok(lesson.relationships.some(r=>r.target===item.id && r.status==="resolved"),item.id)
        const exercise=result.entry.properties.exercise.value
        assert.equal(exercise.question,item.question)
        assert.ok(exercise.expected.length,item.id)
        for(const source of exercise.sources??[]) assert.ok(existsSync(resolve(root,source)),item.id+": "+source)
        if(item.track==="appliedEngineering"){
            assert.ok(exercise.scenario && exercise.acceptanceEvidence.length && exercise.misconceptions.length,item.id)
        }else{
            assert.ok(exercise.sources.length && exercise.trace.length,item.id)
        }
    }
    const capstone=catalog.describe("autonomousApplicationEngineering")
    for(const identity of academyAppliedCases.slice(0,-1)){
        assert.ok(capstone.relationships.some(r=>r.target===identity && r.status==="resolved"),identity)
    }
    const maturity=catalog.describe("knowledgeMaturity")
    assert.equal(maturity.status,"resolved")
    assert.deepEqual(maturity.entry.properties.dimensions.value.map(item=>item.id),["authority","implementation","evidence"])
    assert.ok(catalog.describe("knowledgeDiscrepancy").relationships.some(r=>r.target==="knowledgeMaturity" && r.status==="resolved"))
})

test("Applied Academy cases can be discovered by engineering problem",async()=>{
    const report=await new ProtocolAnalyzer().analyze({root:fileURLToPath(new URL("../../",import.meta.url)),knowledgeOnly:true})
    const catalog=new KnowledgeCatalog(report)
    const cases=[
        ["application migration legacy declarations","applicationMigration"],
        ["architectural evidence zero incompatible KPA","architecturalEvidence"],
        ["authority boundaries ambiguous registration","authorityBoundaries"],
        ["communication diagnostics missing navigation event","communicationDiagnostics"],
        ["knowledge discrepancy callback function","knowledgeDiscrepancy"],
        ["external application engineering separate CDN roots","externalApplicationEngineering"]
    ]
    for(const [query,identity] of cases){
        const discovery=catalog.discover(query,3,"learningCase")
        assert.ok(discovery.matches.some(match=>match.identity.id===identity),query+": "+identity)
    }
})
