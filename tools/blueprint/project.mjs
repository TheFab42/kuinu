import {validateBlueprint} from "./validate.mjs"

export function projectBlueprint(b){
    const validation=validateBlueprint(b)
    if(!validation.valid) throw Error(JSON.stringify(validation.errors))
    return {
        assignment:b.assignment,
        requirements:b.requirements,
        architecture:{
            nodes:b.participants.map(p=>({id:p.id,label:p.declaration?.identity?.name??p.id,type:p.declaration?.identity?.type??null,change:p.change,status:p.status,responsibility:p.responsibility,registration:p.registration??null,declaration:p.declaration??null,deltas:p.deltas??[],elementStatus:p.elementStatus??{},writable:b.authority.implementation.includes(p.id),protected:b.authority.protected.includes(p.id)})),
            edges:b.relationships
        },
        workflows:b.workflows,
        authority:b.authority,
        decisions:b.decisions??[],
        acceptance:b.acceptance.map(a=>({...a,requirementDetails:a.requirements.map(id=>b.requirements.find(r=>r.id===id))}))
    }
}
