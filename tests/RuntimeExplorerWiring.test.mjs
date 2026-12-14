import test from "node:test"
import assert from "node:assert/strict"
import {readFileSync} from "node:fs"
import {dirname, resolve} from "node:path"
import {fileURLToPath} from "node:url"
import {createContext, SourceTextModule, SyntheticModule} from "node:vm"

// Exercises the real layer definitions with a deliberately small transport mock.
// This is NOT an end-to-end browser or Kuinu Gate integration test.
const root = resolve(dirname(fileURLToPath(import.meta.url)), "../public/domains/runtimeExplorer/interactionComponents")

test("composed explorer ICs exchange only declared intents and render sanitized authorized data", async () => {
    const traffic = []
    class MockInteractionComponent {
        children = new Map()
        refreshes = []
        outbound = []
        defineInteractionComponent(definition) {
            this.definition = definition
            return {
                refreshInteractionComponent: async id => {this.refreshes.push(id)},
                getInteractionComponent: id => {
                    const child = this.children.get(id)
                    assert.ok(child, "Missing explorer child: " + id)
                    return child
                },
                sendIntent: async ({recipient, intentType, intent}) => {
                    assert.ok(this.constructor.declaration.layer.intentContract.outbound[intentType],
                        "Undeclared outgoing intent " + intentType)
                    assert.ok(recipient.constructor.declaration.layer.intentContract.inbound[intentType],
                        "Undeclared incoming intent " + intentType)
                    const mapping = recipient.constructor.declaration.layer.intentMapping.inbound[intentType]?.[0]?.action
                    assert.ok(mapping, "Missing mapping for " + intentType)
                    traffic.push({from: this.constructor.name, to: recipient.constructor.name, intentType})
                    return await recipient.execute(mapping, intent)
                },
                intent2Owner: async args => {
                    assert.ok(this.constructor.declaration.layer.intentContract.outbound[args.type])
                    this.outbound.push(args)
                    return {outcome: "executed"}
                },
                stateChange: async ({action, args}) => this.execute(action, args)
            }
        }
        async execute(action, args = {}) {
            const state = this.constructor.declaration.layer.stateMachine
            const handler = state.rules[state.defaultState]?.actions?.[action]
            assert.ok(handler, this.constructor.name + " missing action " + action)
            const fulfillment = this.definition.actions[handler.action]
            assert.equal(typeof fulfillment, "function", "Missing named fulfillment: " + handler.action)
            return await fulfillment(args)
        }
    }

    const context = createContext({console, requestAnimationFrame: () => 0})
    const base = new SyntheticModule(["InteractionComponent"], function () {
        this.setExport("InteractionComponent", MockInteractionComponent)
    }, {context, identifier:"mock:kuinu/InteractionComponent"})
    const appearancePath = resolve(root, "../../webPage/frameworkDocumentation/interactionComponents/componentAppearance.js")
    const appearanceModule = new SourceTextModule(readFileSync(appearancePath, "utf8"), {
        context, identifier: appearancePath
    })
    await appearanceModule.link(() => {throw new Error("Unexpected Components appearance import")})
    await appearanceModule.evaluate()
    const layoutPath = resolve(root, "../declaredOwnershipLayout.js")
    const layoutModule = new SourceTextModule(readFileSync(layoutPath, "utf8"), {
        context, identifier:layoutPath
    })
    await layoutModule.link(() => {throw new Error("Unexpected declared ownership import")})
    await layoutModule.evaluate()
    const domainLayoutPath = resolve(root, "../domainModelLayout.js")
    const domainLayoutModule = new SourceTextModule(readFileSync(domainLayoutPath, "utf8"), {
        context, identifier:domainLayoutPath
    })
    await domainLayoutModule.link(() => {throw new Error("Unexpected domain layout import")})
    await domainLayoutModule.evaluate()
    const additionalModules = new Map()
    for (const name of ["ownershipTreeLayout", "semanticConstellationLayout"]) {
        const path = resolve(root, "../" + name + ".js")
        const module = new SourceTextModule(readFileSync(path, "utf8"), {context, identifier:path})
        await module.link(specifier => {throw new Error("Unexpected layout import: " + specifier)})
        await module.evaluate()
        additionalModules.set("../" + name + ".js", module)
    }
    const constructors = {}
    for (const name of ["GraphControlsIC", "RuntimeGraphIC", "NodeInspectorIC", "ExplorerPageIC"]) {
        const path = resolve(root, name + ".js")
        const module = new SourceTextModule(readFileSync(path, "utf8"), {context, identifier:path})
        await module.link(async specifier => {
            if (specifier === "kuinu/InteractionComponent.js") return base
            if (specifier === "../../webPage/frameworkDocumentation/interactionComponents/componentAppearance.js") return appearanceModule
            if (specifier === "../declaredOwnershipLayout.js") return layoutModule
            if (specifier === "../domainModelLayout.js") return domainLayoutModule
            if (additionalModules.has(specifier)) return additionalModules.get(specifier)
            throw new Error("Unexpected Explorer import: " + specifier)
        })
        await module.evaluate()
        constructors[name] = module.namespace[name]
    }

    const page = new constructors.ExplorerPageIC()
    const graph = new constructors.RuntimeGraphIC()
    const inspector = new constructors.NodeInspectorIC()
    const controls = new constructors.GraphControlsIC()
    page.children.set("RuntimeGraphIC", graph)
    page.children.set("NodeInspectorIC", inspector)
    page.children.set("controls", controls)
    const response = new class extends MockInteractionComponent {
        static declaration = {layer: {intentContract: {inbound: {showAgentResponse: {}}}, intentMapping: {inbound: {showAgentResponse: [{action: "showAgentResponse"}]}}, stateMachine: {defaultState: "Available", rules: {Available: {actions: {showAgentResponse: {action: "Available_showAgentResponse"}}}}}}}
        message = ""
        definition = {actions: {Available_showAgentResponse: async ({message}) => {this.message = message}}}
    }()
    page.children.set("response", response)

    const composition = page.definition.UIdefinition().default
    assert.equal(composition.controls.className, "GraphControlsIC")
    assert.equal(composition.prompt.className, "PromptComponent")
    assert.deepEqual([...composition.RuntimeGraphIC.subscriptions.outbound],
        ["applyProjection", "setView", "highlightReferences"])
    assert.deepEqual([...composition.NodeInspectorIC.subscriptions.outbound], ["showDetails"])

    const authorizedId = 'class:visible"><script>alert(1)</script>'
    const hiddenId = "class:hidden"
    const snapshot = {
        revision: null,
        nodes: [{id:authorizedId, kind:"class", classId:"kuinu.demo.Visible", componentType:"interactionComponent", provenance:"authorized resolver"}],
        edges: [{id:"hidden-link", from:authorizedId, to:hiddenId, kind:"contains"}],
        limitations: ["instance evidence unavailable"]
    }
    await page.execute("applyView", {snapshot, status:"ready"})
    await page.execute("changeView", {perspective:"Semantics", mode:"Declared"})
    const markup = graph.definition.UIdefinition().default.graph.parameters.innerHTML()
    assert.match(markup, /class:visible/)
    assert.match(markup, /&lt;script&gt;/)
    assert.doesNotMatch(markup, /<script>/)
    assert.doesNotMatch(markup, /class:hidden/)

    await page.execute("changeView", {perspective:"Semantics", filter:"visible", zoom:1.5})
    assert.match(graph.definition.UIdefinition().default.graph.parameters.innerHTML(), /Declared · Semantics · 1 of 1 authorized semantic nodes · 0 relationships/)
    await page.execute("applyDetails", {details: {id:authorizedId, kind:"class", edges:[], provenance:"authorized resolver"}})
    assert.match(inspector.definition.UIdefinition().default.panel.parameters.innerHTML(), /KNOWLEDGE INSPECTOR/)
    assert.match(inspector.definition.UIdefinition().default.panel.parameters.innerHTML(), /instance evidence unavailable/)

    await graph.execute("selectNode", {nodeId:authorizedId})
    assert.equal(graph.outbound.at(-1).intent.nodeId, authorizedId)
    assert.equal(graph.outbound.at(-1).intent.revision, null)
    await page.execute("selectionChanged", {nodeId:authorizedId, revision:null})
    assert.equal(page.outbound.at(-1).type, "inspectRequested")
    await page.execute("applyAgentResult", {
        message: "Read-only match", references: [{nodeId:authorizedId}],
        trace: [{operation:"discoverSemantics", outcome:"resolved"}]
    })
    assert.equal(response.message, "Read-only match")
    assert.ok(traffic.some(item => item.intentType === "applyProjection"))
    assert.ok(traffic.some(item => item.intentType === "showDetails"))
    assert.ok(traffic.some(item => item.intentType === "setView"))

    await controls.execute("changeView", {perspective:"Semantics", filter:"visible"})
    assert.equal(controls.outbound.at(-1).type, "changeView")
    await controls.execute("refreshRequested")
    assert.equal(controls.outbound.at(-1).type, "refreshRequested")

    // Exercise actual shared Ownership Tree rendering with only caller-authorized DTO evidence.
    const ownerClass = '["class","kuinu.demo.Factory"]'
    const childClass = '["class","kuinu.demo.Bakery"]'
    const workspaceClass = '["class","kuinu.Workspace"]'
    const ownerId = '["instance","owner"]'
    const bakeryId = '["instance","bakery"]'
    const workspaceId = '["instance","workspace"]'
    const secondRootId = '["instance","second"]'
    const ownershipSnapshot = {
        revision: null, limitations: [], nodes: [
            {id:ownerClass,kind:"class",classId:"kuinu.demo.Factory",componentType:"orchestrator"},
            {id:childClass,kind:"class",classId:"kuinu.demo.Bakery",componentType:"interactionComponent"},
            {id:workspaceClass,kind:"class",classId:"kuinu.Workspace",componentType:"workspace"},
            {id:ownerId,kind:"instance",name:"Factory one"},
            {id:bakeryId,kind:"instance",name:"Bakery one"},
            {id:workspaceId,kind:"instance",name:"Main workspace"},
            {id:secondRootId,kind:"instance",name:"Factory two"}
        ], edges: [
            {kind:"instanceOf",from:ownerId,to:ownerClass},
            {kind:"instanceOf",from:secondRootId,to:ownerClass},
            {kind:"instanceOf",from:bakeryId,to:childClass},
            {kind:"instanceOf",from:workspaceId,to:workspaceClass},
            {kind:"owns",from:ownerId,to:bakeryId},
            {kind:"owns",from:ownerId,to:workspaceId},
            {kind:"contains",from:ownerClass,to:childClass},
            {kind:"declaredOwns",from:ownerClass,to:childClass},
            {kind:"owns",from:ownerId,to:'["instance","not-authorized"]'}
        ]
    }
    await page.execute("applyView", {snapshot:ownershipSnapshot, status:"ready"})
    await page.execute("changeView", {perspective:"Ownership Tree",mode:"Live",filter:""})
    const expandOwnershipGroups = async () => {
        for (let depth = 0; depth < 100; depth++) {
            const markup = graph.definition.UIdefinition().default.graph.parameters.innerHTML()
            const groups = [...markup.matchAll(/data-explorer-expand="([^"]+)"[^>]*aria-expanded="false"/g)]
            if (!groups.length) return
            for (const group of groups) {
                const nodeId = group[1].replaceAll("&quot;", '"').replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&")
                await graph.execute("toggleBranch", {nodeId})
            }
        }
        assert.fail("Ownership group expansion did not converge")
    }
    const collapsedMarkup = graph.definition.UIdefinition().default.graph.parameters.innerHTML()
    assert.match(collapsedMarkup, /ICs \(1\)/)
    assert.match(collapsedMarkup, /Workspaces \(1\)/)
    assert.doesNotMatch(collapsedMarkup, /Bakery one/)
    await expandOwnershipGroups()
    const treeMarkup = graph.definition.UIdefinition().default.graph.parameters.innerHTML()
    assert.match(treeMarkup, /Live · Ownership Tree · 4 components · 2 ownership relationships/)
    assert.match(treeMarkup, /Factory one/)
    assert.match(treeMarkup, /Bakery one/)
    assert.match(treeMarkup, /Main workspace/)
    assert.match(treeMarkup, /Factory two/)
    assert.match(treeMarkup, /kuinu.demo/)
    assert.doesNotMatch(treeMarkup, /not-authorized/)
    assert.match(treeMarkup, /aria-expanded="true"/)
    const positions = [...treeMarkup.matchAll(/data-explorer-node="[^"]+"[^>]+transform="translate\((\d+),(\d+(?:\.\d+)?)\)"/g)]
    assert.equal(positions.length, 4, "all authorized live component cards must have positions")
    const coordinates = new Map(positions.map(match => [match[0].match(/data-explorer-node="([^"]+)"/)[1], {x:Number(match[1]),y:Number(match[2])}]))
    assert.ok(coordinates.get(ownerId.replaceAll('"', "&quot;")).x < coordinates.get(bakeryId.replaceAll('"', "&quot;")).x)
    assert.ok(coordinates.get(secondRootId.replaceAll('"', "&quot;")).y > coordinates.get(ownerId.replaceAll('"', "&quot;")).y)
    await graph.execute("selectNode", {nodeId:bakeryId})
    assert.equal(graph.outbound.at(-1).intent.nodeId, bakeryId)
    await page.execute("changeView", {mode:"Declared"})
    await expandOwnershipGroups()
    const declaredMarkup = graph.definition.UIdefinition().default.graph.parameters.innerHTML()
    assert.match(declaredMarkup, /Declared · Ownership Tree · 3 components · 1 ownership relationships/)
    assert.match(declaredMarkup, /Factory/)
    assert.match(declaredMarkup, /Bakery/)
    assert.doesNotMatch(declaredMarkup, /Factory one/)

    // Broad and deep authorized ownership is a true forest: deterministic,
    // no rectangle overlap, depth grows right, breadth grows down.
    const children = Array.from({length:38}, (_,index) => "sibling-" + String(index).padStart(2,"0"))
    const chain = Array.from({length:8}, (_,index) => "chain-" + index)
    const instanceId = name => JSON.stringify(["instance",name])
    const allNames = ["root",...children,...chain]
    const largeSnapshot = {
        revision:null, limitations:[],
        nodes:ownershipSnapshot.nodes.filter(node => node.kind === "class").concat(
            allNames.map(name => ({id:instanceId(name),kind:"instance",name}))),
        edges:allNames.map(name => ({
            kind:"instanceOf",from:instanceId(name),to: name === "root" ? ownerClass : childClass
        })).concat(
            [...children,chain[0]].map(name => ({kind:"owns",from:instanceId("root"),to:instanceId(name)})),
            chain.slice(1).map((name,index) => ({
                kind:"owns",from:instanceId(chain[index]),to:instanceId(name)
            }))
        )
    }
    await page.execute("applyView", {snapshot:largeSnapshot,status:"ready"})
    await page.execute("changeView", {mode:"Live",filter:""})
    await expandOwnershipGroups()
    const largeMarkup = graph.definition.UIdefinition().default.graph.parameters.innerHTML()
    assert.equal(largeMarkup, graph.definition.UIdefinition().default.graph.parameters.innerHTML())
    assert.match(largeMarkup, /47 components · 46 ownership relationships/)
    const placed = [...largeMarkup.matchAll(/data-explorer-node="[^"]+"[^>]+transform="translate\((\d+),(\d+(?:\.\d+)?)\)"/g)]
        .map(match => ({x:Number(match[1]),y:Number(match[2])}))
    assert.equal(placed.length,47)
    assert.match(largeMarkup, /<rect width="192" height="48"/)
    for (let left=0;left<placed.length;left++) {
        for (let right=left+1;right<placed.length;right++) {
            assert.ok(Math.abs(placed[left].x-placed[right].x)>=192 ||
                Math.abs(placed[left].y-placed[right].y)>=48,
            "Ownership cards must not overlap")
        }
    }
    assert.ok(Math.max(...placed.map(item=>item.x))>1500, "deep ownership grows rightward")
    assert.ok(Math.max(...placed.map(item=>item.y))>1800, "broad ownership grows downward")

    // Domain Model uses the same graph IC, but only caller-authorized domain
    // membership and directional permission metadata, never ownership as authority.
    const domainId = domain => JSON.stringify(["domain",domain])
    const domainRoot = domainId("kuinu")
    const domainDemo = domainId("kuinu.demo")
    const domainNested = domainId("kuinu.demo.nested")
    const declaredA = ownerClass, declaredB = childClass
    const domainNodes = [
        {id:domainRoot,kind:"domain",domain:"kuinu",parentId:null,counts:{classes:0,instances:0}},
        {id:domainDemo,kind:"domain",domain:"kuinu.demo",parentId:domainRoot,counts:{classes:2,instances:2}},
        {id:domainNested,kind:"domain",domain:"kuinu.demo.nested",parentId:domainDemo,counts:{classes:0,instances:0}},
        {id:declaredA,kind:"class",domain:"kuinu.demo",classId:"kuinu.demo.Factory",componentType:"orchestrator"},
        {id:declaredB,kind:"class",domain:"kuinu.demo",classId:"kuinu.demo.Bakery",componentType:"interactionComponent"},
        {id:ownerId,kind:"instance",name:"Factory one",domain:"kuinu.demo",classId:"kuinu.demo.Factory",componentType:"orchestrator"},
        {id:bakeryId,kind:"instance",name:"Bakery one",domain:"kuinu.demo",classId:"kuinu.demo.Bakery",componentType:"interactionComponent"}
    ]
    const domainEdges = [
        {from:domainRoot,to:domainDemo,kind:"domainContains"},
        {from:domainDemo,to:domainNested,kind:"domainContains"},
        ...[declaredA,declaredB,ownerId,bakeryId].map(to=>({from:domainDemo,to,kind:"domainMember"}))
    ]
    const permission = (from,to,operation="receiveIntents")=>({from,to,operation})
    const domainSnapshot = {
        nodes:domainNodes,edges:domainEdges,authorization:[
            permission(declaredA,declaredB),permission(declaredB,declaredA),
            permission(ownerId,bakeryId),permission(bakeryId,ownerId),
            permission(declaredA,declaredB,"instantiate")
        ],truncated:false,authorizationTruncated:false
    }
    await page.execute("applyView",{snapshot:{
        revision:null,nodes:domainNodes,edges:[],domainModel:domainSnapshot,limitations:[]
    },status:"ready"})
    await page.execute("changeView",{perspective:"Domain Model",mode:"Declared",
        filter:"",fit:true,allAuthorization:false,authorizationOperation:"receiveIntents"})
    const domainDeclared=graph.definition.UIdefinition().default.graph.parameters.innerHTML()
    assert.match(domainDeclared,/Declared · Domain Model · 3 domains · 2 classes/)
    assert.match(domainDeclared,/nested/)
    assert.match(domainDeclared,/0 classes/)
    assert.doesNotMatch(domainDeclared,/Factory/)
    assert.match(domainDeclared,/Orchestrators/)
    for (const type of ["orchestrator","interactionComponent"]) await graph.execute("toggleBranch",{nodeId:JSON.stringify(["componentGroup","kuinu.demo",type])})
    assert.match(domainDeclared,/0 permission links/)
    await graph.execute("selectNode",{nodeId:declaredA})
    const domainFocused=graph.definition.UIdefinition().default.graph.parameters.innerHTML()
    assert.match(domainFocused,/#31C979/)
    assert.match(domainFocused,/#67B6FF/)
    assert.match(domainFocused,/Outgoing receiveIntents permission/)
    assert.match(domainFocused,/Incoming receiveIntents permission/)
    await page.execute("changeView",{mode:"Live"})
    const domainLive=graph.definition.UIdefinition().default.graph.parameters.innerHTML()
    assert.match(domainLive,/Live · Domain Model · 3 domains · 2 live instances/)
    assert.match(domainLive,/Factory one/)
    assert.doesNotMatch(domainLive,/Declared class/)
    await page.execute("changeView",{mode:"Declared",allAuthorization:true})
    assert.match(graph.definition.UIdefinition().default.graph.parameters.innerHTML(),
        /All permission pairs grouped by domains/)
    await page.execute("changeView",{allAuthorization:false,authorizationOperation:"instantiate"})
    await graph.execute("selectNode",{nodeId:declaredA})
    assert.match(graph.definition.UIdefinition().default.graph.parameters.innerHTML(),
        /Outgoing instantiate permission/)
    await graph.execute("toggleBranch",{nodeId:domainDemo})
    assert.doesNotMatch(graph.definition.UIdefinition().default.graph.parameters.innerHTML(),/nested/)
    await graph.execute("toggleBranch",{nodeId:domainDemo})
    assert.match(graph.definition.UIdefinition().default.graph.parameters.innerHTML(),/nested/)

    // A caller may have structural discovery but no semantic discovery.
    // Only Ownership Tree is allowed to visualize those additional identities.
    const structuralIds = new Set([ownerClass, childClass, ownerId, bakeryId])
    const structuralNodes = ownershipSnapshot.nodes.filter(node => structuralIds.has(node.id))
    const structuralEdges = ownershipSnapshot.edges.filter(edge =>
        structuralIds.has(edge.from) && structuralIds.has(edge.to)).map(edge => ({
            ...edge, id: JSON.stringify([edge.from,edge.kind,edge.to]),
            provenance: "authorized structure"
        }))
    const structuralSnapshot = {
        revision: 3, truncated: false, structuralTruncated: false, semanticTruncated: false,
        limitations: ["Structural identity does not authorize semantic inspection."],
        nodes: structuralNodes, edges: structuralEdges,
        structuralNodeIds: structuralNodes.map(node => node.id), semanticNodeIds: [],
        structuralEdgeIds: structuralEdges.map(edge => edge.id), semanticEdgeIds: []
    }
    await page.execute("applyView", {snapshot:structuralSnapshot,status:"ready"})
    await page.execute("changeView", {perspective:"Ownership Tree",mode:"Live",filter:""})
    await expandOwnershipGroups()
    const structureOnlyMarkup = graph.definition.UIdefinition().default.graph.parameters.innerHTML()
    assert.match(structureOnlyMarkup,/Bakery one/)
    assert.match(structureOnlyMarkup,/Factory one/)
    assert.match(structureOnlyMarkup,/2 components · 1 ownership relationships/)
    await page.execute("changeView", {perspective:"Semantics",mode:"Live"})
    const semanticOnlyMarkup = graph.definition.UIdefinition().default.graph.parameters.innerHTML()
    assert.doesNotMatch(semanticOnlyMarkup,/Bakery one/)
    assert.doesNotMatch(semanticOnlyMarkup,/Factory one/)
    assert.match(semanticOnlyMarkup,/Semantics · 0 of 0 authorized semantic nodes · 0 relationships/)
    await page.execute("changeView", {perspective:"Ownership Tree",mode:"Declared"})
    assert.match(graph.definition.UIdefinition().default.graph.parameters.innerHTML(),/2 components · 1 ownership relationships/)
    await page.execute("applyView", {snapshot:{...structuralSnapshot,
        truncated:true,structuralTruncated:true},status:"ready"})
    assert.match(graph.definition.UIdefinition().default.graph.parameters.innerHTML(),/Structural discovery limit reached/)
    await inspector.execute("showDetails", {details: {
        id:bakeryId,kind:"instance",name:"Bakery one",classId:"kuinu.demo.Bakery",
        domain:"kuinu.demo",componentType:"interactionComponent",
        provenance:"authorized structure; semantics unavailable",edges:[]
    },limitations:structuralSnapshot.limitations})
    const inspectorMarkup = inspector.definition.UIdefinition().default.panel.parameters.innerHTML()
    assert.match(inspectorMarkup,/Bakery one/)
    assert.match(inspectorMarkup,/Technical identity<\/summary>\[&quot;instance&quot;,&quot;bakery&quot;\]/)
    assert.match(inspectorMarkup,/Structural identity does not authorize semantic inspection/)
})
