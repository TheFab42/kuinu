/**
 * Pure, deterministic placement for the authorized Domain Model perspective.
 * Parent links must already be validated by the caller-bound DTO adapter.
 * The layout is a tree: authorization relationships never imply hierarchy.
 */
export function buildDomainTreeLayout(projection, {mode = "Declared", filter = "", collapsed = new Set(), expandedGroups = new Set()} = {}) {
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
    const labels = {orchestrator:"Orchestrators",interactionComponent:"ICs",api:"APIs",workspace:"Workspaces"}
    const groups = new Map()
    for (const node of [...nodes]) {
        if (node.kind === "domain") continue
        const domainId = parent.get(node.id)
        if (!domainId) continue
        const id = JSON.stringify(["componentGroup",node.domain,node.componentType])
        if (!groups.has(id)) {
            const group = {id,kind:"group",domain:node.domain,componentType:node.componentType,
                name:labels[node.componentType],count:0}
            groups.set(id,group)
            nodes.push(group)
            byId.set(id,group)
            parent.set(id,domainId)
        }
        groups.get(id).count++
        parent.set(node.id,id)
    }
    const matching = new Set()
    const query = String(filter).trim().toLocaleLowerCase()
    const display = node => node.kind === "domain" ? node.domain :
        node.kind === "group" ? node.name : node.kind === "class" ? node.classId : node.name + " " + node.classId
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
            if (!query && (collapsed.has(current) || (groups.has(current) && !expandedGroups.has(current)))) {hidden = true; break}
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
    const subtreeHeights = new Map()
    const measure = id => {
        const descendants = children.get(id) ?? []
        const nodeHeight = groups.has(id) ? height / 2 : height
        const childrenHeight = descendants.reduce((sum, child) => sum + measure(child), 0) +
            Math.max(0, descendants.length - 1) * gapY
        const footprint = Math.max(nodeHeight, childrenHeight)
        subtreeHeights.set(id, footprint)
        return footprint
    }
    for (const root of roots) measure(root)
    const visit = (id, depth, top = cursorY) => {
        maxDepth = Math.max(maxDepth, depth)
        const descendants = children.get(id) ?? []
        const nodeHeight = groups.has(id) ? height / 2 : height
        const footprint = subtreeHeights.get(id)
        const centerY = top + footprint / 2
        const childrenHeight = descendants.reduce((sum, child) => sum + subtreeHeights.get(child), 0) +
            Math.max(0, descendants.length - 1) * gapY
        let childTop = centerY - childrenHeight / 2
        for (const child of descendants) {
            visit(child, depth + 1, childTop)
            childTop += subtreeHeights.get(child) + gapY
        }
        positions.set(id, {x: padding + depth * (width + gapX), y: centerY - nodeHeight / 2, height: nodeHeight})
        if (depth === 0) cursorY += footprint + gapY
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
