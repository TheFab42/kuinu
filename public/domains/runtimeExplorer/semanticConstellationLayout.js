// Presentation-only deterministic layout of authorized semantic identities.
export function buildSemanticConstellation(nodes, edges, domainOf, spacing = 1) {
    const ordered = [...nodes].sort((a,b)=>a.id.localeCompare(b.id))
    const domains = [...new Set(ordered.map(domainOf))].sort()
    const size = Math.max(900, Math.ceil(Math.sqrt(ordered.length))*125*spacing)
    const centers = new Map(domains.map((d,i)=>[d,{x:size/2+size*.34*Math.cos(i*2*Math.PI/domains.length),y:size/2+size*.34*Math.sin(i*2*Math.PI/domains.length)}]))
    const positions = new Map(ordered.map((n,i)=>{
        const c=centers.get(domainOf(n)), angle=i*2.399963229728653
        return [n.id,{x:c.x+Math.cos(angle)*((35+Math.sqrt(i)*17)*spacing),y:c.y+Math.sin(angle)*(35+Math.sqrt(i)*17)}]
    }))
    const links=edges.filter(e=>positions.has(e.from)&&positions.has(e.to)).sort((a,b)=>JSON.stringify([a.from,a.to,a.kind]).localeCompare(JSON.stringify([b.from,b.to,b.kind])))
    // Layout weights are presentation policy, never semantic importance or authorization.
    const degree = new Map(ordered.map(node => [node.id, 0]))
    for (const edge of links) {
        degree.set(edge.from, degree.get(edge.from) + 1)
        degree.set(edge.to, degree.get(edge.to) + 1)
    }
    const weightedLinks = links.map(edge => ({
        ...edge,
        attraction: semanticAttraction(edge.kind, degree.get(edge.from), degree.get(edge.to))
    }))
    for(let step=0;step<100;step++){
        const forces=new Map(ordered.map(n=>[n.id,{x:0,y:0}]))
        for(let i=0;i<ordered.length;i++)for(let j=i+1;j<ordered.length;j++){
            const a=positions.get(ordered[i].id),b=positions.get(ordered[j].id)
            const dx=b.x-a.x||.001,dy=b.y-a.y,dist=Math.max(1,Math.hypot(dx,dy))
            const f=4200/(dist*dist)+Math.max(0,62*spacing-dist)*.55
            const u=forces.get(ordered[i].id),v=forces.get(ordered[j].id)
            u.x-=dx/dist*f;u.y-=dy/dist*f;v.x+=dx/dist*f;v.y+=dy/dist*f
        }
        for(const e of weightedLinks){
            const a=positions.get(e.from),b=positions.get(e.to),dx=b.x-a.x,dy=b.y-a.y,d=Math.max(1,Math.hypot(dx,dy))
            const f=(d-125*spacing)*.065*e.attraction
            const u=forces.get(e.from),v=forces.get(e.to)
            u.x+=dx/d*f;u.y+=dy/d*f;v.x-=dx/d*f;v.y-=dy/d*f
        }
        for(const n of ordered){
            const p=positions.get(n.id),c=centers.get(domainOf(n)),f=forces.get(n.id),cool=1-step/110
            p.x=Math.max(40,Math.min(size-40,p.x+Math.max(-18,Math.min(18,f.x+(c.x-p.x)*.004))*cool))
            p.y=Math.max(40,Math.min(size-40,p.y+Math.max(-18,Math.min(18,f.y+(c.y-p.y)*.004))*cool))
        }
    }
    return {positions,size}
}

/** Symmetric hub normalization, with especially weak vocabulary links. */
export function semanticAttraction(kind, fromDegree, toDegree) {
    const weight = kind === "relationType" ? .05 :
        kind === "refersTo" || kind === "referredTo" ? .2 :
        kind === "contains" ? .06 :
        kind === "registeredAs" || kind === "represents" ? .8 : 1
    return weight / Math.sqrt(Math.max(1, fromDegree, toDegree))
}
