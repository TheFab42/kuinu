import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";

const source = await readFile(new URL("../public/kuinuCore/InstanceLifecycle.js", import.meta.url), "utf8");
const {InstanceLifecycle} = await import("data:text/javascript;base64," + Buffer.from(source).toString("base64"));

function setup() {
    const lifecycle = new InstanceLifecycle();
    const owner = {id: "owner"}, root = {id: "root"}, first = {id: "first"}, second = {id: "second"};
    lifecycle.register(root, owner);
    lifecycle.register(first, root);
    lifecycle.register(second, root);
    const ownedInstances = entity => entity === root ? [first, second] : [];
    const events = [];
    const args = {entity: root, requestor: owner, ownedInstances,
        prepare: entity => events.push("prepare:" + entity.id),
        cleanup: entity => events.push("cleanup:" + entity.id)};
    return {lifecycle, owner, root, first, second, args, events};
}

test("only owner may destroy or inspect status", () => {
    const {lifecycle, root, first, args} = setup();
    assert.throws(() => lifecycle.requestDestruction({...args, requestor: first}), /unauthorized/);
    assert.throws(() => lifecycle.destructionStatus({entity: root, requestor: first}), /unauthorized/);
    assert.equal(lifecycle.state(root), "Alive");
});

test("acceptance closes subtree immediately without awaiting admitted execution", async () => {
    const {lifecycle, root, first, second, args, events} = setup();
    const finish = lifecycle.beginExecution([first]);
    try {
        assert.deepEqual(lifecycle.requestDestruction(args), {outcome: "accepted", state: "Destroying"});
        assert.equal(lifecycle.isAlive(second), false);
        assert.throws(() => lifecycle.beginExecution([second]), /not alive/);
        assert.throws(() => lifecycle.register({}, first), /not alive/);
        await new Promise(resolve => setImmediate(resolve));
        assert.deepEqual(events, []);
    } finally { finish(); }
    await lifecycle.destroyTree(args);
    assert.equal(lifecycle.state(root), "Destroyed");
    assert.equal(lifecycle.state(first), "Destroyed");
    assert.equal(lifecycle.state(second), "Destroyed");
});

test("all preparation precedes descendant-first cleanup", async () => {
    const {lifecycle, args, events} = setup();
    await lifecycle.destroyTree(args);
    assert.deepEqual(events, ["prepare:root", "prepare:first", "prepare:second",
        "cleanup:second", "cleanup:first", "cleanup:root"]);
});

test("duplicate destruction shares completion and does not repeat cleanup", async () => {
    const {lifecycle, args, events} = setup();
    const first = lifecycle.destroyTree(args);
    const second = lifecycle.destroyTree(args);
    assert.equal(first, second);
    await first;
    assert.equal(events.filter(event => event === "cleanup:root").length, 1);
});

test("preparation failure prevents physical cleanup and retains original error", async () => {
    const {lifecycle, root, owner, args, events} = setup();
    const error = new Error("preparation failed");
    await assert.rejects(lifecycle.destroyTree({...args, prepare: () => {throw error;}}), e => e === error);
    assert.deepEqual(events, []);
    assert.deepEqual(lifecycle.destructionStatus({entity: root, requestor: owner}), {state: "DestructionFailed", error});
});

test("descendant cleanup failure prevents owner cleanup", async () => {
    const {lifecycle, root, second, args, events} = setup();
    const error = new Error("cleanup failed");
    await assert.rejects(lifecycle.destroyTree({...args, cleanup: entity => {
        if (entity === second) throw error;
        events.push(entity.id);
    }}), e => e === error);
    assert.equal(lifecycle.state(root), "DestructionFailed");
    assert.equal(lifecycle.state(second), "DestructionFailed");
    assert.equal(lifecycle.isAlive(root), false);
    assert.ok(!events.includes("root"));
});

test("registration rollback closes admission", () => {
    const {lifecycle, root, first} = setup();
    lifecycle.failRegistration(root);
    assert.equal(lifecycle.state(root), "InitializationFailed");
    assert.throws(() => lifecycle.beginExecution([first]), /not alive/);
});

test("already admitted child destruction is not repeated by parent destruction", async () => {
    const {lifecycle, root, first, args, events} = setup();
    const childCompletion = lifecycle.destroyTree({...args, entity: first, requestor: root});
    await Promise.all([childCompletion, lifecycle.destroyTree(args)]);
    assert.equal(events.filter(event => event === "cleanup:first").length, 1);
    assert.equal(lifecycle.state(root), "Destroyed");
});
