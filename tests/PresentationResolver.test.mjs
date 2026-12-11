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
