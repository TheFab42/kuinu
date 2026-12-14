import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
const source = await readFile(new URL("../public/kuinuCore/StateMachine.js", import.meta.url), "utf8");
const {StateMachine} = await import("data:text/javascript;base64," + Buffer.from(source).toString("base64"));
const deferred = () => { let resolve; const promise = new Promise(r => {resolve = r}); return {promise, resolve}; };
function setup(actions, extra = {}, observer) {
    const token = {};
    const parent = {id:"test"};
    const machine = new StateMachine({parent, token, lifecycleDefinition:{defaultState:"Idle",rules:{Idle:{actions},Busy:{},Done:{},...extra}},onStateChanged:observer});
    return {machine, run:(action, options={}) => machine.transition({requestor:parent,token,action,response:true,...options})};
}
test("invalid construction and transition declarations reject", () => {
    assert.throws(() => new StateMachine({}));
    assert.throws(() => setup({go:{interState:"Busy",target:"Missing"}}));
    assert.throws(() => setup({go:{guard:true}}));
    assert.throws(() => new StateMachine({parent:{},token:{},lifecycleDefinition:{defaultState:"Missing",rules:{Idle:{}}}}));
});
test("invalid token rejects; unavailable action is ignored", async () => {
    const {run} = setup({});
    await assert.rejects(run("go",{token:undefined}));
    assert.equal((await run("go")).outcome,"ignored");
});
test("guard rejection leaves state unchanged", async () => {
    const {machine,run} = setup({go:{guard:()=>false,interState:"Busy",target:"Done"}});
    assert.equal((await run("go")).context.reason,"guardRejected");
    assert.equal(machine.current,"Idle");
});
test("stale guard cannot execute after another transition", async () => {
    const gate=deferred(); let executed=false;
    const {machine,run}=setup({slow:{guard:()=>gate.promise,action:()=>{executed=true}},fast:{interState:"Busy",target:"Done"}});
    const pending=run("slow"); await run("fast"); gate.resolve(true);
    assert.equal((await pending).context.reason,"stateChangedDuringGuard");
    assert.equal(executed,false); assert.equal(machine.current,"Done");
});
test("older action cannot overwrite newer transition", async () => {
    const gate=deferred();
    const {machine,run}=setup({slow:{interState:"Busy",target:"Idle",action:()=>gate.promise}},{Busy:{actions:{fast:{interState:"Busy",target:"Done"}}}});
    const pending=run("slow"); await run("fast"); gate.resolve(); await pending;
    assert.equal(machine.current,"Done");
});
test("duplicate lock and async false still await completion", async () => {
    const gate=deferred();
    const {machine,run}=setup({go:{interState:"Idle",target:"Done",action:()=>gate.promise}});
    const pending=run("go",{async:false});
    assert.equal(machine.current,"Idle");
    assert.equal((await run("go")).context.reason,"actionAlreadyRunning");
    gate.resolve(false); const response=await pending;
    assert.equal(response.outcome,"executed"); assert.equal(response.result,false); assert.equal(machine.current,"Done");
});
test("independent actions can overlap", async () => {
    const gate=deferred();
    const {run}=setup({slow:{action:()=>gate.promise},fast:{action:()=>42}});
    const pending=run("slow"); assert.equal((await run("fast")).result,42); gate.resolve(); await pending;
});
test("notify intermediate and target states", async () => {
    const states=[];
    const {run}=setup({go:{interState:"Busy",target:"Done"}},{},event=>states.push(event.currentState));
    await run("go"); assert.deepEqual(states,["Busy","Done"]);
});
test("observer failure cannot override action failure", async () => {
    const original=new Error("original");
    const {machine,run}=setup({go:{interState:"Busy",target:"Done",action:()=>{throw original}}},{},()=>{throw new Error("observer")});
    await assert.rejects(run("go",{strict:true}),error=>error===original);
    assert.equal(machine.current,"Busy");
});
test("observer rejection does not change successful result", async () => {
    const {run}=setup({go:{interState:"Busy",target:"Done",action:()=>0}},{},async()=>{throw new Error("observer")});
    const result=await run("go"); assert.equal(result.outcome,"executed"); assert.equal(result.result,0);
});
test("validated declarations cannot be mutated externally", async () => {
    const actions={go:{action:()=>1}};
    const {run}=setup(actions); actions.go.action=()=>2;
    assert.equal((await run("go")).result,1);
});

 test("direct transitions support null or omitted intermediate state", async () => {
    for (const interState of [null, undefined]) {
        const states = [];
        const {machine, run} = setup({go:{interState,target:"Done",action:()=>42}}, {}, event=>states.push(event.currentState));
        assert.equal((await run("go")).result,42);
        assert.equal(machine.current,"Done");
        assert.deepEqual(states,["Done"]);
    }
});
test("failed direct transition retains original state", async () => {
    const {machine,run} = setup({go:{target:"Done",action:()=>{throw new Error("failure")}}});
    assert.equal((await run("go")).outcome,"failed");
    assert.equal(machine.current,"Idle");
});
