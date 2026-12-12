// Analyze potential explicit class subscriptions; never execute lifecycle code.
export class IntentAnalyzer {
    analyze({graph,contracts,diagnostics}) {
        const nodes = new Map(graph.toJSON().nodes.map(node=>[node.id,node]))
        const byModule = new Map(contracts.map(contract=>[contract.moduleId,contract]))
        const decode = expression => {
            if (expression?.kind==="literal") return expression.value
            if (expression?.kind==="array") return expression.items.map(decode)
            if (expression?.kind==="object" && expression.entries.every(entry=>entry.kind==="property" && entry.name!=="__proto__") && new Set(expression.entries.map(entry=>entry.name)).size===expression.entries.length) return Object.fromEntries(expression.entries.map(entry=>[entry.name,decode(entry.value)]))
            throw new Error("Dynamic subscription expression")
        }
        const formatMatches = (provided,expected) => expected===undefined || (typeof expected==="string" ? provided===expected : provided && typeof provided==="object" && Object.entries(expected).every(([key,type])=>provided[key]===type))
        const ruleMatches = (provided,expected) => provided.dataType===expected.dataType && !(provided.defaultValue===null && expected.defaultValue!==null) && (!expected.enum || Array.isArray(provided.enum) && provided.enum.every(value=>expected.enum.includes(value))) && formatMatches(provided.format,expected.format)
        let intentChecks=0, classSubscriptionSites=0
        for (const owner of nodes.values()) {
            if (owner.type!=="registeredClass") continue
            const source=nodes.get(owner.classId)
            for (const site of source?.declaration.subscriptions ?? []) {
                if (!source.resolvedLayerDefinitions.some(layer=>layer.field===site.field)) continue
                classSubscriptionSites++
                const report=(status,message,details={})=>{
                    intentChecks++
                    diagnostics.add({code:"KPA-INTENT",status,message,provider:owner.id,evidence:site.location,...details})
                }
                let definition
                try {definition=decode(site.arguments[0])} catch {report("indeterminate","Subscription arguments unresolved");continue}
                const endpoint=value=>value?.domain && value?.className ? value.domain+"."+value.className : null
                const sender=endpoint(definition?.sender),recipient=endpoint(definition?.recipient)
                if (!sender || !recipient || !Array.isArray(definition.intents) || !definition.intents.length) {report("indeterminate","Not a statically resolved explicit class subscription");continue}
                const details={sender,consumer:recipient}
                const from=byModule.get(sender),to=byModule.get(recipient)
                if (!from || !to || from.status!=="resolved" || to.status!=="resolved") {report("indeterminate","Endpoint contract unresolved",details);continue}
                const id="subscription:"+JSON.stringify([owner.id,site.location])
                graph.addRelationship({id,type:"subscription",source:sender,target:recipient,declaredBy:owner.id,location:site.location,intents:definition.intents,scope:"potentialClassSubscription"})
                for (const intent of definition.intents) {
                    const spec=typeof intent==="string"?{intentType:intent}:intent
                    if (!spec?.intentType) {report("indeterminate","Intent selector unresolved",details);continue}
                    const matches=[]
                    for(const a of from.layers) for(const b of to.layers) {
                        const outbound=a.declaration.intentContract?.outbound??{},inbound=b.declaration.intentContract?.inbound??{}
                        if (Object.hasOwn(outbound,spec.intentType)&&Object.hasOwn(inbound,spec.intentType)&&(spec.sourceLayer===undefined||spec.sourceLayer===a.name)&&(spec.targetLayer===undefined||spec.targetLayer===b.name)) matches.push({a,b,outbound:outbound[spec.intentType],inbound:inbound[spec.intentType]})
                    }
                    if (!matches.length) {report("incompatible","No matching outbound/inbound intent",{...details,intentType:spec.intentType});continue}
                    for(const match of matches) {
                        const p=match.outbound?.parameters,q=match.inbound?.parameters,r=match.inbound?.result,e=match.outbound?.result
                        const context={...details,intentType:spec.intentType,sourceLayer:match.a.name,targetLayer:match.b.name}
                        const valid=rule=>rule && typeof rule.dataType==="string" && (rule.enum===undefined||Array.isArray(rule.enum))
                        if ([p,q].some(rules=>rules!==undefined&&(!rules||typeof rules!=="object"||Array.isArray(rules)||!Object.values(rules).every(valid))) || [r,e].some(rule=>rule!==undefined&&!valid(rule))) {report("indeterminate","Parameter or result declaration requires validation",context);continue}
                        const badParameters=p!==undefined&&q!==undefined&&(Object.entries(q).some(([name,rule])=>rule.optional!==true&&(!Object.hasOwn(p,name)||p[name].optional===true))||Object.entries(p).some(([name,rule])=>!Object.hasOwn(q,name)||!ruleMatches(rule,q[name])))
                        const badResult=r&&e&&(!ruleMatches(r,e)||(r.optional===true&&e.optional!==true))
                        report(badParameters||badResult?"incompatible":"compatible",badParameters?"Parameter contract mismatch":badResult?"Result contract mismatch":"Declared intent subscription matches",context)
                    }
                }
            }
        }
        return {intentChecks,classSubscriptionSites}
    }
}
