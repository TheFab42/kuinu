import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";

const source = await readFile(new URL("../public/kuinuCore/PresentationResolver.js", import.meta.url), "utf8");
const {resolvePresentations} = await import("data:text/javascript;base64," + Buffer.from(source).toString("base64"));

function claim(priority, sequence, policy = "coexist", visible = true) {
    return {resolvePriority: () => priority, sequence, policy, visible};
}

test("coexist admits all visible claims in original order", () => {
    const claims = [claim(10, 1), claim(100, 2), claim(50, 3)];
    assert.deepEqual(resolvePresentations(claims), {visible: claims, parked: []});
});

test("replace suppresses only lower-precedence claims", () => {
    const low = claim(10, 1);
    const barrier = claim(50, 2, "replace");
    const high = claim(100, 3);
    assert.deepEqual(resolvePresentations([low, barrier, high]), {visible: [barrier, high], parked: [low]});
});

test("equal priority favors newest presentation", () => {
    const older = claim(50, 1);
    const newer = claim(50, 2, "replace");
    assert.deepEqual(resolvePresentations([older, newer]), {visible: [newer], parked: [older]});
});

test("hidden claims do not evaluate priority or block visible claims", () => {
    const hidden = {...claim(100, 2, "replace", false), resolvePriority: () => {throw new Error("Hidden priority evaluated")}};
    const shown = claim(10, 1);
    assert.deepEqual(resolvePresentations([hidden, shown]), {visible: [shown], parked: [hidden]});
});

test("invalid visible priorities and policies reject", () => {
    for (const priority of [NaN, Infinity, "50", undefined]) {
        assert.throws(() => resolvePresentations([claim(priority, 1)]), /Invalid presentation priority/);
    }
    assert.throws(() => resolvePresentations([claim(50, 1, "unknown")]), /Invalid presentation policy/);
});

test("priority is evaluated again on each resolution", () => {
    let priority = 10;
    const dynamic = {...claim(10, 1, "replace"), resolvePriority: () => priority};
    const other = claim(50, 2, "replace");
    assert.deepEqual(resolvePresentations([dynamic, other]).visible, [other]);
    priority = 100;
    assert.deepEqual(resolvePresentations([dynamic, other]).visible, [dynamic]);
});

test("empty and all-hidden inputs admit nothing", () => {
    const hidden = [claim(10, 1, "replace", false)];
    assert.deepEqual(resolvePresentations([]), {visible: [], parked: []});
    assert.deepEqual(resolvePresentations(hidden), {visible: [], parked: hidden});
});

test("capacity limits admission by precedence without changing structural order", () => {
    const low = claim(10, 1);
    const high = claim(100, 2);
    const newest = claim(100, 3);
    assert.deepEqual(resolvePresentations([low, high, newest], 1), {visible: [newest], parked: [low, high]});
    assert.deepEqual(resolvePresentations([low, high, newest], 2), {visible: [high, newest], parked: [low]});
});

test("replace remains a barrier even with spare capacity", () => {
    const high = claim(100, 1);
    const barrier = claim(50, 2, "replace");
    const low = claim(10, 3);
    assert.deepEqual(resolvePresentations([high, barrier, low], 3), {visible: [high, barrier], parked: [low]});
});

test("capacity excludes hidden claims and admits parked claims when space becomes available", () => {
    const high = claim(100, 1);
    const low = claim(10, 2);
    assert.deepEqual(resolvePresentations([high, low], 1).visible, [high]);
    high.visible = false;
    assert.deepEqual(resolvePresentations([high, low], 1).visible, [low]);
});

test("capacity rejects invalid values and supports explicit unlimited capacity", () => {
    for (const capacity of [0, -1, 1.5, NaN, "2", null, Number.MAX_SAFE_INTEGER + 1]) {
        assert.throws(() => resolvePresentations([], capacity), /Invalid presentation capacity/);
    }
    const claims = [claim(1, 1), claim(2, 2)];
    assert.deepEqual(resolvePresentations(claims, Infinity).visible, claims);
});
