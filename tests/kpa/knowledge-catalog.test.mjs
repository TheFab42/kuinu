import test from "node:test"
import assert from "node:assert/strict"
import {fileURLToPath} from "node:url"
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

const academyAdvancedCases = [
    "delegatedOrchestration",
    "nestedComposition",
    "contextualSettings",
    "externalServiceBoundary",
    "agenticInteraction",
    "collectionItemExposureAndRefresh"
]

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
    assert.deepEqual(properties.advancedCases.value.map(lesson=>lesson.id),academyAdvancedCases)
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
    assert.deepEqual(brief.advancedCases.map(lesson=>lesson.id),academyAdvancedCases)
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
    const engineering=academy.modules.find(m=>m.id==="engineering")
    for(const identity of ["creativeEvolution","developmentEnvironmentOperations","agentPermissionReview"]){
        assert.ok(engineering.concepts.includes(identity),identity+": engineering curriculum")
        const result=catalog.describe(identity)
        assert.equal(result.status,"resolved",identity)
        assert.ok(result.relationships.every(r=>r.status==="resolved"),identity+": relationship resolution")
    }
})

test("visual design engineering connects shared tokens, patterns and approved specimens",async()=>{
    const report=await new ProtocolAnalyzer().analyze({root:fileURLToPath(new URL("../../",import.meta.url)),knowledgeOnly:true})
    const catalog=new KnowledgeCatalog(report)
    const design=catalog.describe("visualDesignEngineering")
    assert.equal(design.status,"resolved")
    assert.deepEqual(design.entry.properties.designKnowledgeLayers.value.map(layer=>layer.id),[
        "visualLanguage","designTokens","presentationPatterns","visualReference"
    ])
    assert.ok(design.relationships.every(r=>r.status==="resolved"))
    const curriculum=briefKnowledge(catalog.describe("aiArchitectureLearningPath")).modules.find(module=>module.id==="visualDesign")
    const fullCurriculum=catalog.describe("aiArchitectureLearningPath").entry.properties.modules.value.find(module=>module.id==="visualDesign")
    assert.equal(fullCurriculum.visualReviewExercise.kind,"designReasoningExercise")
    assert.ok(catalog.describe("visualPresentationPattern").entry.properties.illustrativePattern.value.parts.length>=4)
    for(const identity of ["visualDesignTokens","visualPresentationPattern","visualDesignSpecimen"]){
        assert.ok(curriculum.concepts.includes(identity),identity+": visual curriculum")
        assert.ok(design.entry.properties.designKnowledgeLayers.value.some(layer=>layer.concept===identity),identity+": design layer")
        const lesson=catalog.describe(identity)
        assert.equal(lesson.status,"resolved",identity)
        assert.ok(lesson.relationships.every(r=>r.status==="resolved"),identity+": related knowledge")
    }
})

test("visual contract engineering is discoverable through the Academy and links to evidence",async()=>{
    const report=await new ProtocolAnalyzer().analyze({root:fileURLToPath(new URL("../../",import.meta.url)),knowledgeOnly:true})
    const catalog=new KnowledgeCatalog(report)
    const curriculum=catalog.describe("aiArchitectureLearningPath").entry.properties.modules.value.find(module=>module.id==="visualDesign")
    const identities=["visualContractEngineering","visualMaster","visualSemanticExtraction","visualMaterialization","visualVerification","visualAcceptance","kuinuVisualAnalyzer"]
    for(const identity of identities){
        assert.ok(curriculum.concepts.includes(identity),identity+": visual curriculum")
        const lesson=catalog.describe(identity)
        assert.equal(lesson.status,"resolved",identity)
        assert.ok(lesson.relationships.every(r=>r.status==="resolved"),identity+": related knowledge")
    }
    assert.equal(curriculum.visualContractExercise.kind,"designReasoningExercise")
    assert.ok(catalog.describe("visualMaster").entry.properties.requiredContractEvidence.value.length>=7)
    assert.ok(catalog.describe("visualVerification").entry.properties.evidenceFields.value.includes("applicationRevision"))
    assert.match(catalog.describe("kuinuVisualAnalyzer").entry.properties.status.value,/Prototype 0\.1\.0/)
})

test("cumulative semantic visual engineering resolves contextual rules and component reconciliation",async()=>{
    const report=await new ProtocolAnalyzer().analyze({root:fileURLToPath(new URL("../../",import.meta.url)),knowledgeOnly:true})
    const catalog=new KnowledgeCatalog(report)
    const module=catalog.describe("aiArchitectureLearningPath").entry.properties.modules.value.find(entry=>entry.id==="visualDesign")
    const identities=["visualLookAlike","visualDesignGuideline","visualDesignInstruction","visualDesignContext","visualDesignReconciliation","visualComponentReconciliation"]
    for(const identity of identities){
        assert.ok(module.concepts.includes(identity),identity+": visual curriculum")
        const lesson=catalog.describe(identity)
        assert.equal(lesson.status,"resolved",identity)
        assert.ok(lesson.relationships.every(r=>r.status==="resolved"),identity+": related knowledge")
    }
    assert.equal(module.semanticVisualExercise.kind,"designReasoningExercise")
    assert.ok(catalog.describe("visualDesignEngineering").entry.properties.inputModel.value.context)
    assert.ok(catalog.describe("visualDesignReconciliation").entry.properties.decisionOutcomes.value.some(outcome=>outcome.includes("contextual exception")))
    assert.ok(catalog.describe("visualComponentReconciliation").entry.properties.workflow.value.some(step=>step.includes("integrated")))
    assert.ok(catalog.describe("visualMaster").entry.semantics.description.includes("explicitly approved"))
})
