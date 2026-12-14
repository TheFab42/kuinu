import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";

async function moduleUrl(name) {
    const source = await readFile(new URL("../public/kuinuCore/" + name, import.meta.url), "utf8");
    return "data:text/javascript;base64," + Buffer.from(source).toString("base64");
}
const gateUrl = await moduleUrl("Gate.js");
const machineUrl = await moduleUrl("StateMachine.js");
const source = (await readFile(new URL("../public/kuinuCore/FabElement.js", import.meta.url), "utf8"))
    .replace("./Gate.js", gateUrl).replace("./StateMachine.js", machineUrl);
const {FabElement} = await import("data:text/javascript;base64," + Buffer.from(source).toString("base64"));
const {Gate} = await import(gateUrl);

function setup(style, parameters = {}) {
    const properties = new Map();
    const shell = {
        style: {
            setProperty: (key, value) => properties.set(key, value),
            removeProperty: key => properties.delete(key)
        },
        addEventListener() {}
    };
    globalThis.HTMLDialogElement = class {};
    globalThis.window = {innerWidth: 1400};
    let created = 0;
    globalThis.document = {body: {appendChild() {}}, createElement: () => {created++; return shell}};
    const token = {};
    const kuinu = {id: "test-runtime", accept: connection => gate.accept({accessToken: token, connection})};
    const gate = new Gate({parent: kuinu, accessToken: token,
        accept: {connectFabelement2Kuinu: {localId: "element", return: "connectFabelement2Kuinu"}},
        expose: {connectFabelement2Kuinu: {
            getRuntimeContext: () => ({layout: () => [{breakpoint: 0, layout: "mobile"}]}),
            registerResponsive: () => {}
        }}
    });
    const element = new FabElement({id: "test-element", kuinu, style, parameters});
    const transition = action => gate.invoke({entity: element, service: "element", functionname: "stateTransition", args: {action}});
    const setPending = pending => gate.invoke({entity: element, service: "element", functionname: "setPresentationPending", args: {pending}});
    return {element, transition, properties, shell, setPending, created: () => created};
}

test("refresh serializes transitions and preserves the shell", async () => {
    let calls = 0;
    let release;
    let entered;
    const started = new Promise(resolve => {entered = resolve});
    const blocked = new Promise(resolve => {release = resolve});
    const {element, transition, created} = setup([{when: {}, style: {color: async () => {
        calls++;
        if (calls === 2) {entered(); await blocked;}
        return "red";
    }}}]);
    await transition("materialize");
    const first = transition("refresh");
    await started;
    assert.equal(element.state, "Refreshing");
    const second = transition("refresh");
    release();
    await Promise.all([first, second]);
    assert.equal(element.state, "Materialized");
    assert.equal(calls, 3);
    assert.equal(created(), 1);
});

test("failed refresh preserves original error and permits queued refresh", async () => {
    const original = new Error("style resolution failed");
    let calls = 0;
    const {element, transition, created} = setup([{when: {}, style: {color: () => {
        if (++calls === 2) throw original;
        return "red";
    }}}]);
    await transition("materialize");
    const failed = transition("refresh");
    const next = transition("refresh");
    await assert.rejects(failed, error => error === original);
    await next;
    assert.equal(element.state, "Materialized");
    assert.equal(calls, 3);
    assert.equal(created(), 1);
});

test("stylesets reconcile without retaining obsolete properties", async () => {
    let selected = true;
    const {transition, properties} = setup([
        {when: () => selected, style: {color: "red", padding: "4px"}},
        {when: () => !selected, style: {color: "blue"}}
    ]);
    await transition("materialize");
    selected = false;
    await transition("refresh");
    assert.equal(properties.get("color"), "blue");
    assert.equal(properties.has("padding"), false);
});

test("dynamic HTML renders in semantic native elements", async () => {
    const markup = "<h1>AI &amp; Kuinu</h1>";
    const {transition, shell} = setup([], {tag: "article", innerHTML: async () => markup});
    await transition("materialize");
    assert.equal(shell.innerHTML, markup);
});

test("selection prevention restores declared styles when disabled", async () => {
    let disabled = true;
    const {transition, properties} = setup(
        [{when: {}, style: {userSelect: "text"}}],
        {disableSelect: async () => disabled}
    );
    await transition("materialize");
    assert.equal(properties.get("user-select"), "none");
    assert.equal(properties.get("-webkit-user-select"), "none");
    disabled = false;
    await transition("refresh");
    assert.equal(properties.get("user-select"), "text");
    assert.equal(properties.has("-webkit-user-select"), false);
    assert.equal(properties.has("-webkit-touch-callout"), false);
});

test("selection prevention removes all overrides without a declared selection style", async () => {
    let disabled = true;
    const {transition, properties} = setup([], {disableSelect: () => disabled});
    await transition("materialize");
    disabled = false;
    await transition("refresh");
    assert.equal(properties.size, 0);
});

test("presentation remains inert and transparent during asynchronous reveal resolution", async () => {
    let calls = 0;
    let release;
    let entered;
    const started = new Promise(resolve => {entered = resolve});
    const blocked = new Promise(resolve => {release = resolve});
    const {transition, properties, shell, setPending} = setup([{when: {}, style: {opacity: async () => {
        if (++calls === 2) {entered(); await blocked;}
        return "0.7";
    }}}]);
    await setPending(true);
    await transition("materialize");
    const reveal = setPending(false);
    await started;
    assert.equal(shell.inert, true);
    assert.equal(properties.get("opacity"), "0");
    release();
    await reveal;
    assert.equal(shell.inert, false);
    assert.equal(properties.get("opacity"), "0.7");
});

test("failed reveal retains protection and permits retry", async () => {
    const original = new Error("reveal style resolution failed");
    let calls = 0;
    const {transition, properties, shell, setPending} = setup([{when: {}, style: {opacity: () => {
        if (++calls === 2) throw original;
        return "0.8";
    }}}]);
    await setPending(true);
    await transition("materialize");
    await assert.rejects(setPending(false), error => error === original);
    assert.equal(shell.inert, true);
    assert.equal(properties.get("opacity"), "0");
    await setPending(false);
    assert.equal(shell.inert, false);
    assert.equal(properties.get("opacity"), "0.8");
});
