/**
 * Pure, deterministic placement for the authorized Domain Model perspective.
 * Parent links must already be validated by the caller-bound DTO adapter.
 * The layout is a tree: authorization relationships never imply hierarchy.
 */
export function buildDomainTreeLayout(projection, {mode = "Declared", filter = "", collapsed = new Set()} = {}) {
    if (!projection || !Array.isArray(projection.nodes) || !Array.isArray(projection.edges)) {
        throw new Error("Domain tree requires a normalized projection")
    }
    const kind = mode === "Declared" ? "class" : "instance"
    const nodes = projection.nodes.filter(node => node.kind === "domain" || node.kind === kind)
    const byId = new Map(nodes.map(node => [node.id,node]))
    const parent = new Map()
    for (const edge of projection.edges) {
        if (!["domainContains","domainMember"].includes(edge.kind) ||
            !byId.has(edge.from) || !byId.has(edge.to) || edge.from === edge.to ||
            parent.has(edge.to)) continue
        parent.set(edge.to, edge.from)
    }
    const matching = new Set()
    const query = String(filter).trim().toLocaleLowerCase()
    const display = node => node.kind === "domain" ? node.domain :
        node.kind === "class" ? node.classId : node.name + " " + node.classId
    for (const node of nodes) {
        if (!query || display(node).toLocaleLowerCase().includes(query)) {
            let current = node.id, seen = new Set()
            while (byId.has(current) && !seen.has(current)) {
                matching.add(current)
                seen.add(current)
                current = parent.get(current)
            }
        }
    }
    const included = new Set()
    for (const id of matching) {
        let current = id, hidden = false, seen = new Set()
        while (parent.has(current) && !seen.has(current)) {
            seen.add(current)
            current = parent.get(current)
            if (collapsed.has(current)) {hidden = true; break}
        }
        if (!hidden) included.add(id)
    }
    const children = new Map([...included].map(id=>[id,[]]))
    const roots = []
    for (const id of included) {
        const enclosing = parent.get(id)
        if (enclosing && included.has(enclosing)) children.get(enclosing).push(id)
        else roots.push(id)
    }
    const order = (a,b) => {
        const x=byId.get(a),y=byId.get(b)
        if (x.kind !== y.kind) return x.kind === "domain" ? -1 : 1
        return display(x).localeCompare(display(y)) || a.localeCompare(b)
    }
    for (const group of children.values()) group.sort(order)
    roots.sort(order)
    const width=192,height=48,gapX=80,gapY=12,padding=30,rootGap=27
    const positions = new Map()
    let cursorY=padding,maxDepth=0
    const placed = new Set()
    const visit = (id, depth) => {
        if (placed.has(id)) throw new Error("Invalid cyclic domain tree")
        placed.add(id)
        maxDepth=Math.max(maxDepth,depth)
        const descendants=children.get(id) ?? []
        let centerY
        if (!descendants.length) {
            centerY=cursorY+height/2
            cursorY+=height+gapY
        } else {
            const centers=descendants.map(child=>visit(child,depth+1))
            centerY=(centers[0]+centers.at(-1))/2
        }
        positions.set(id,{x:padding+depth*(width+gapX),y:centerY-height/2})
        return centerY
    }
    for (const id of roots) {
        visit(id,0)
        cursorY+=rootGap
    }
    return {
        nodes: [...included].sort(order).map(id=>byId.get(id)),
        byId,positions,parent,children,roots,
        width,height,gapX,gapY,padding,
        canvasWidth:Math.max(760,padding*2+(maxDepth+1)*width+maxDepth*gapX),
        canvasHeight:Math.max(420,cursorY-(roots.length?rootGap+gapY:0)+padding)
    }
}
