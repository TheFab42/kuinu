// Mirror ModuleRegistry domain policy direction; authorization is not compatibility.
export class DomainAuthorizationAnalyzer {
    allows({domains,sourceDomain,targetDomain,policy}) {
        const byId=new Map(domains.map(domain=>[domain.id,domain]))
        if (!byId.has(sourceDomain)||!byId.has(targetDomain)) return false
        const ancestorOrSelf=(ancestor,domain)=>{
            const seen=new Set()
            while(domain && !seen.has(domain)){
                if(domain===ancestor) return true
                seen.add(domain)
                domain=byId.get(domain)?.parent
            }
            return false
        }
        switch(policy){
            case "self": return sourceDomain===targetDomain
            case "descendants": return ancestorOrSelf(targetDomain,sourceDomain)
            case "ancestors": return ancestorOrSelf(sourceDomain,targetDomain)
            case "branch": return ancestorOrSelf(byId.get(targetDomain).parent??targetDomain,sourceDomain)
            case "global": return true
            default: return policy?.scope==="explicit" && Array.isArray(policy.domains) && policy.domains.includes(sourceDomain)
        }
    }
    analyze({graph,catalog,diagnostics}){
        const snapshot=graph.toJSON()
        const modules=new Map(catalog.modules.map(module=>[module.id,module]))
        let authorizationChecks=0
        const check=({id,source,target,operation,location,declaredBy})=>{
            const from=modules.get(source),to=modules.get(target)
            const policy=to?.access?.[operation]
            const status=!from||!to||policy===undefined?"indeterminate":this.allows({domains:catalog.domains,sourceDomain:from.domain,targetDomain:to.domain,policy})?"compatible":"incompatible"
            authorizationChecks++
            diagnostics.add({code:"KPA-AUTHORIZATION",status,message:operation+" domain access: "+source+" -> "+(target??"unresolved"),provider:declaredBy??source,consumer:target,sender:source,operation,policy:policy??null,sourceDomain:from?.domain??null,targetDomain:to?.domain??null,evidence:location})
            if(from&&to) graph.addRelationship({id:"authorization:"+id,type:"authorization",source,target,operation,policy:policy??null,status,location})
        }
        for(const site of snapshot.nodes){
            if(site.type==="symbolicUISite"||site.type==="symbolicCollectionMember") check({id:site.id,source:site.owner,target:site.targetClassId,operation:"instantiate",location:site.location,declaredBy:site.fulfillmentProvider??site.owner})
        }
        for(const edge of snapshot.relationships){
            if(edge.type==="subscription"&&edge.scope==="potentialClassSubscription") check({id:edge.id,source:edge.source,target:edge.target,operation:"receiveIntents",location:edge.location,declaredBy:edge.declaredBy})
        }
        return {authorizationChecks}
    }
}
