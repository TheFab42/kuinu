import test from "node:test"
import assert from "node:assert/strict"
import {validateBlueprint} from "../../tools/blueprint/validate.mjs"

const fixture=()=>({
    schemaVersion:"1.0",
    assignment:{id:"pizza",revision:1,repository:"TheFab42/kuinu",baseline:"example",objective:"Select pizza",
        scope:{domains:["kuinu.pizza"],includeSubdomains:true,components:["kuinu.pizza.Selector"],files:["src/Selector.js"]}},
    requirements:[{id:"R1",status:"approved",description:"Select pizza"}],
    participants:[{id:"Selector",change:"new",status:"approved",responsibility:"Select pizza",declaration:{identity:{id:"Selector",type:"InteractionComponent"}}},{id:"Owner",change:"reuse",status:"approved",responsibility:"Own workflow",registration:"example.Owner"}],
    relationships:[{id:"L1",status:"approved",source:"Selector",target:"Owner",kind:"intent",description:"Select"}],
    workflows:[{id:"W1",status:"approved",trigger:"Click",steps:[{participant:"Selector",behavior:"Request selection"}],postconditions:["Selected"],requirements:["R1"]}],
    authority:{implementation:["Selector"],contractEvolution:[],protected:["Owner"],frameworkChanges:false,
        externalCorrection:{policy:"report-only"}},
    acceptance:[{id:"A1",requirements:["R1"],criterion:"Correct pizza selected",verification:"Runtime test"}]
})
test("valid partial Blueprint",()=>assert.deepEqual(validateBlueprint(fixture()),{valid:true,errors:[]}))
for(const [name,mutate] of [
    ["wrong version",b=>b.schemaVersion="2"],
    ["missing field",b=>delete b.authority],
    ["duplicate participant",b=>b.participants.push(b.participants[0])],
    ["unresolved relationship",b=>b.relationships[0].target="Missing"],
    ["unresolved workflow",b=>b.workflows[0].steps[0].participant="Missing"],
    ["missing acceptance coverage",b=>b.requirements.push({id:"R2",status:"approved",description:"Reset"})],
    ["protected write",b=>b.authority.implementation.push("Owner")],
    ["unauthorized evolution",b=>b.authority.contractEvolution.push({participant:"Owner",path:"/layer/intentContract",delta:"Change"})],
    ["copied existing declaration",b=>b.participants[1].declaration={}],
    ["identity mismatch",b=>b.participants[0].declaration.identity.id="Other"],
    ["empty authorized scope",b=>b.assignment.scope={domains:[],includeSubdomains:false,components:[],files:[]}],
    ["blocking corrections without delegated authority",b=>b.authority.externalCorrection.policy="blocking-corrections"],
    ["report only with correction grant",b=>{b.authority.externalCorrection.delegatedParticipants=["Owner"]}]
]){
    test("reject "+name,()=>{const b=fixture();mutate(b);assert.equal(validateBlueprint(b).valid,false)})
}
