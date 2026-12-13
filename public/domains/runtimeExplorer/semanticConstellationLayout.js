// Presentation-only deterministic layout of authorized semantic identities.
export function buildSemanticConstellation(nodes, edges, domainOf) {
    const ordered = [...nodes].sort((a,b)=>a.id.localeCompare(b.id))
    const domains = [...new Set(ordered.map(domainOf))].sort()
    const size = Math.max(900, Math.ceil(Math.sqrt(ordered.length))*100)
    const centers = new Map(domains.map((d,i)=>[d,{x:size/2+size*.27*Math.cos(i*2*Math.PI/domains.length),y:size/2+size*.27*Math.sin(i*2*Math.PI/domains.length)}]))
    const positions = new Map(ordered.map((n,i)=>{
        const c=centers.get(domainOf(n)), angle=i*2.399963229728653
        return [n.id,{x:c.x+Math.cos(angle)*(25+Math.sqrt(i)*13),y:c.y+Math.sin(angle)*(25+Math.sqrt(i)*13)}]
    }))
    const links=edges.filter(e=>positions.has(e.from)&&positions.has(e.to)).sort((a,b)=>JSON.stringify([a.from,a.to,a.kind]).localeCompare(JSON.stringify([b.from,b.to,b.kind])))
    for(let step=0;step<100;step++){
        const forces=new Map(ordered.map(n=>[n.id,{x:0,y:0}]))
        for(let i=0;i<ordered.length;i++)for(let j=i+1;j<ordered.length;j++){
            const a=positions.get(ordered[i].id),b=positions.get(ordered[j].id)
            const dx=b.x-a.x||.001,dy=b.y-a.y,dist=Math.max(1,Math.hypot(dx,dy))
            const f=2400/(dist*dist)+Math.max(0,42-dist)*.35
            const u=forces.get(ordered[i].id),v=forces.get(ordered[j].id)
            u.x-=dx/dist*f;u.y-=dy/dist*f;v.x+=dx/dist*f;v.y+=dy/dist*f
        }
        for(const e of links){
            const a=positions.get(e.from),b=positions.get(e.to),dx=b.x-a.x,dy=b.y-a.y,d=Math.max(1,Math.hypot(dx,dy))
            const f=(d-85)*(e.kind==="contains"?.004:.065)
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
