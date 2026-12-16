import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
const moduleUrl = code => "data:text/javascript;base64," + Buffer.from(code).toString("base64");
const base = moduleUrl(`
export class InteractionComponent {
    defineInteractionComponent(definition) {
        this.definition = definition;
        this.items = [];
        this.created = [];
        this.removed = [];
        this.order = [];
        this.status = new Map();
        this.current = "Default";
        return {
            data: name => ({items: this.items, idField: "id", className: "Item", contractFulfillment: {binding: {identity: id => id}}})[name],
            registerUIcomponent: async ({id, definition}) => {
                const entity = {id, definition};
                this.created.push(entity);
                return entity;
            },
            removeUIcomponent: async ({id}) => {
                const entity = this.created.findLast(entity => entity.id === id);
                this.removed.push(entity);
                this.status.set(entity, "Destroying");
                return {outcome: "accepted"};
            },
            destructionStatus: entity => ({state: this.status.get(entity)}),
            reorderOwnedChildren: async ({children}) => {this.order = [...children];},
            stateChange: async ({action}) => {
                const rule = this.constructor.declaration.layer.stateMachine.rules[this.current].actions[action];
                await definition.actions[rule.action]();
                this.current = rule.target;
            }
        };
    }
}
`);
const source = await readFile(new URL("../public/kuinuCore/Collection.js", import.meta.url), "utf8");
const {Collection} = await import(moduleUrl(source.replace("./InteractionComponent.js", base)));
const render = async (collection, ids) => {
    collection.items = ids.map(id => ({id}));
    await collection.definition.onRender();
    return await collection.definition.outputFulfillment().binding.collectionItems();
};

test("Collection preserves retained identities and reconciles order", async () => {
    const collection = new Collection();
    const [a,b,c] = await render(collection, ["a","b","c"]);
    const [nextC,nextA,d] = await render(collection, ["c","a","d"]);
    assert.equal(nextC,c);
    assert.equal(nextA,a);
    assert.deepEqual(collection.removed,[b]);
    assert.deepEqual(collection.order,[c,a,d]);
    assert.equal(collection.created.length,4);
});

test("Collection validates duplicate and invalid IDs before mutation", async () => {
    const collection = new Collection();
    const [a] = await render(collection, ["a"]);
    for (const ids of [["b","b"],[1,"1"],[null],["innerShell"]]) {
        await assert.rejects(render(collection,ids), /Collection/);
    }
    assert.deepEqual(collection.created,[a]);
    assert.deepEqual(collection.removed,[]);
});

test("Collection scopes numeric bindings to original ID", async () => {
    const collection = new Collection();
    const [item] = await render(collection,[42]);
    assert.equal(item.id,"42");
    assert.equal(item.definition.contractFulfillment.binding.identity(),42);
});

test("Collection waits for terminal removal before reusing ID", async () => {
    const collection = new Collection();
    const [old] = await render(collection,["a"]);
    await render(collection,[]);
    await assert.rejects(render(collection,["a"]), /still pending/);
    collection.status.set(old,"Destroyed");
    const [replacement] = await render(collection,["a"]);
    assert.notEqual(replacement,old);
});

test("unchanged Collection does not recreate items", async () => {
    const collection = new Collection();
    const first = await render(collection,["a","b"]);
    const second = await render(collection,["a","b"]);
    assert.equal(first[0],second[0]);
    assert.equal(first[1],second[1]);
    assert.equal(collection.created.length,2);
});
