import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";

const source = name => readFile(new URL("../public/kuinuCore/" + name, import.meta.url), "utf8");
const moduleUrl = code => "data:text/javascript;base64," + Buffer.from(code).toString("base64");
const gateUrl = moduleUrl(await source("Gate.js"));
const {Gate} = await import(gateUrl);
// Use the real Workspace, Gate and resolver; substitute only the DOM base and runtime services.
const baseUrl = moduleUrl("export class FabElement { constructor({id, owner, parent}) { Object.assign(this, {id, owner, parent}); } }");
const resolverUrl = moduleUrl(await source("PresentationResolver.js"));
const constraintsUrl = moduleUrl(await source("RuntimeConstraints.js"));
const workspaceSource = (await source("Workspace.js"))
    .replace("./FabElement.js", baseUrl).replace("./Gate.js", gateUrl)
    .replace("./PresentationResolver.js", resolverUrl).replace("./RuntimeConstraints.js", constraintsUrl)
    .replace("./ValueDeclaration.js", "data:text/javascript," + encodeURIComponent("export class ValueDeclaration { static validateValue(){return true} }"))
    .replace("./LayerDeclaration.js", "data:text/javascript," + encodeURIComponent("export class LayerDeclaration { static normalize(layer){return {...layer, stateMachine(){return {defaultState:\"Default\",rules:{}}}, intentMapping(){return {inbound:{}}}, dataModel(){return {}}, composition:{}, subscriptions:{}}} static fulfill(declaration, definition){return definition.services && typeof definition.services !== \"function\" ? {...definition, services:()=>definition.services} : definition} }"));
const {Workspace} = await import(moduleUrl(workspaceSource));

async function setup(slots = {main: {gridArea: "main"}}) {
    const events = [];
    const token = {};
    const runtime = {id: "runtime", accept: connection => runtimeGate.accept({accessToken: token, connection})};
    const runtimeGate = new Gate({parent: runtime, accessToken: token,
        accept: {connectWorkspace2Kuinu: {localId: "workspace", return: "connectKuinu2Workspace"}},
        expose: {connectKuinu2Workspace: {
            isPresentationAlive: () => true,
        trackPresentation: () => {},
            createElement: args => {
                events.push(["createElement", args.className, args.domain]);
                return {id: args.id};
            },
            materializeElement: entity => {
                entity.state = "Materialized";
                events.push(["materializeElement", entity.id]);
            },
            setParent: ({entity, parent}) => {entity.parent = parent;},
            setPresentationPending: async ({entity, pending}) => {
                events.push(["pending", entity.id, pending]);
                if (!pending && entity.reveal) await entity.reveal();
                entity.pending = pending;
            },
            movePresentation: ({entity, parked}) => {
                if (entity.move) entity.move(parked);
                entity.parked = parked;
                events.push(["move", entity.id, parked]);
            },
            setModalActive: ({entity, active}) => events.push(["modal", entity.id, active])
        }}
    });
    const ownerToken = {};
    const owner = {id: "owner", accept: connection => ownerGate.accept({accessToken: ownerToken, connection})};
    const ownerGate = new Gate({parent: owner, accessToken: ownerToken,
        accept: {connectOrchestrator2Workspace: {localId: "workspace"}}
    });
    const workspace = new Workspace({id: "workspace", owner, kuinu: runtime, parameters: {slots}});
    const invokeRuntime = (functionname, args) => runtimeGate.invoke({entity: workspace, service: "workspace", functionname, args});
    await invokeRuntime("materializeSlots");
    await invokeRuntime("registerOrchestrator", owner);
    const invoke = (functionname, args) => ownerGate.invoke({entity: workspace, service: "workspace", functionname, args});
    const entity = id => ({id, owner, state: "Created"});
    const present = (entity, slot = "main", policy = "coexist") => ({id: entity.id, entity, slot, policy});
    const request = (claims, resolvePriority = () => 10) => invoke("requestPresentation", {
        id: "claim", ownerOrchestrator: owner, claims, resolvePriority, createdAt: Date.now()
    });
    return {events, entity, present, request, refresh: () => invoke("refreshPresentations", {})};
}

test("Workspace slots are created and materialized as FabElements", async () => {
    const {events} = await setup();
    assert.deepEqual(events.filter(([type]) => type === "createElement"), [["createElement", "FabElement", "kuinu"]]);
    assert.deepEqual(events.filter(([type]) => type === "materializeElement"), [["materializeElement", "workspace-main"]]);
});

test("presentation claims with a creation timestamp pass the Workspace service contract", async () => {
    const {entity, present, request} = await setup();
    const item = entity("item");
    await request([present(item)]);
    assert.equal(item.state, "Materialized");
    assert.equal(item.parked, false);
});

test("failed replacement reveal restores previous presentation and preserves error", async () => {
    const {entity, present, request} = await setup();
    const old = entity("old"), incoming = entity("incoming");
    await request([present(old)]);
    const error = new Error("reveal failed");
    incoming.reveal = () => {throw error;};
    await assert.rejects(request([present(incoming, "main", "replace")]), e => e === error);
    assert.equal(old.parked, false);
    assert.equal(incoming.parked, true);
    assert.equal(incoming.pending, true);
});

test("sequential claims retain successful prefix and skip suffix after failure", async () => {
    const {entity, present, request} = await setup();
    const first = entity("first"), last = entity("last");
    await assert.rejects(request([present(first), present(entity("invalid"), "missing"), present(last)]), /Invalid presentation slot/);
    assert.equal(first.parked, false);
    assert.equal(last.state, "Created");
});

test("failed hide and withdraw restore the prior presentation", async () => {
    const {entity, present, request} = await setup();
    const item = entity("item");
    await request([present(item)]);
    for (const action of ["hide", "withdraw"]) {
        const error = new Error("parking failed");
        item.move = parked => {if (parked) throw error;};
        await assert.rejects(request([{entity: item, action}]), e => e === error);
        assert.equal(item.parked, false);
    }
    delete item.move;
    await request([{entity: item, action: "withdraw"}]);
    assert.equal(item.parked, true);
});

test("modal reveal precedes activation and default capacity admits one", async () => {
    const {events, entity, present, request} = await setup({modal: {gridArea: "modal"}});
    const first = entity("first"), second = entity("second");
    await request([present(first, "modal")]);
    assert.ok(events.findIndex(e => e[0] === "pending" && e[1] === "first" && !e[2]) < events.findIndex(e => e[0] === "modal" && e[2]));
    await request([present(second, "modal")]);
    assert.equal(first.parked, true);
    assert.equal(second.parked, false);
    await request([{entity: second, action: "withdraw"}]);
    assert.equal(first.parked, false);
    await request([{entity: first, action: "withdraw"}]);
    assert.equal(events.at(-1)[2], false);
});

test("queued refresh reevaluates live priorities", async () => {
    const {entity, present, request, refresh} = await setup({main: {gridArea: "main", capacity: 1}});
    const first = entity("first"), second = entity("second");
    let priority = 20;
    await request([present(first)], () => priority);
    await request([present(second)], () => 10);
    assert.equal(second.parked, true);
    priority = 0;
    await refresh();
    assert.equal(first.parked, true);
    assert.equal(second.parked, false);
});
