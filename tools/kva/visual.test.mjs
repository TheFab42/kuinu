import test from "node:test"
import assert from "node:assert/strict"
import {mkdtempSync, writeFileSync, rmSync} from "node:fs"
import {tmpdir} from "node:os"
import {join} from "node:path"
import {createRequire} from "node:module"
import {loadPNG, inspect, compare, readRegions} from "./visual.mjs"

const {PNG} = createRequire(import.meta.url)("pngjs")
const directory = mkdtempSync(join(tmpdir(), "kva-test-"))
test.after(() => rmSync(directory, {recursive: true, force: true}))
function png(name, width, height, pixels) {
    const image = new PNG({width, height})
    image.data.set(pixels.flat())
    const path = join(directory, name)
    writeFileSync(path, PNG.sync.write(image))
    return loadPNG(path)
}
const white = [255,255,255,255]
const dark = [0,0,0,255]
const red = [255,0,0,255]
const transparent = [0,0,0,0]

test("inspection is deterministic and measures visible RGB and alpha separately", () => {
    const image = png("sample.png", 2, 2, [white,dark,red,transparent])
    const configuration = {regions: [{id:"upper",bounds:[0,0,2,1]},{id:"transparent",bounds:[1,1,1,1]}]}
    const result = inspect(image, configuration)
    assert.deepEqual(result, inspect(image, configuration))
    assert.equal(result.regions[0].nearWhiteFraction, 0.5)
    assert.equal(result.regions[0].nonOpaqueFraction, 0.25)
    assert.equal(result.regions[1].medianRGB, "#808080")
    assert.equal(result.regions[2].medianRGB, "#FFFFFF")
    assert.equal(result.acceptance, "not-assessed")
})
test("exact region deltas, mask exclusion and generated difference PNG", () => {
    const master = png("master.png", 2, 2, [white,white,white,white])
    const actual = png("actual.png", 2, 2, [red,white,dark,transparent])
    const configuration = {regions:[{id:"first",bounds:[0,0,1,1]},{id:"fullyMasked",bounds:[0,1,1,1]}],masks:[{id:"dynamic",bounds:[0,1,1,1]}]}
    const {report,diff} = compare(master, actual, configuration, 0, {}, true)
    assert.equal(report.regions[0].sampledPixels, 3)
    assert.equal(report.regions[0].changedPixels, 1)
    assert.equal(report.regions[0].alphaDifferencePixels, 1)
    assert.deepEqual(report.regions[0].changedBounds, [0,0,1,1])
    assert.equal(report.regions[1].meanAbsoluteRGB, 170)
    assert.equal(report.regions[2].status, "unmeasured")
    assert.deepEqual([...PNG.sync.read(diff).data.subarray(0,4)], [255,0,90,255])
    assert.deepEqual([...PNG.sync.read(diff).data.subarray(8,12)], [110,156,200,255])
})
test("comparison refuses dimension mismatch and distinguishes threshold from exact delta", () => {
    const master = png("small.png", 1, 1, [white])
    const different = png("different.png", 2, 1, [white,white])
    const similar = png("similar.png", 1, 1, [[250,255,255,255]])
    assert.equal(compare(master, different).report.status, "non-comparable")
    assert.equal(compare(master, different, {}, 12, {}, true).diff, null)
    const region = compare(master, similar, {}, 5).report.regions[0]
    assert.equal(region.changedPixels, 0)
    assert.equal(region.exactRGBDifferencePixels, 1)
    assert.throws(() => compare(master, similar, {}, -1))
})
test("accepts application concept region syntax; rejects invalid or duplicate regions and invalid PNG", () => {
    const config = {properties:{regionMeasurements:{value:[{id:"tile",bounds:[0,0,1,1]}]}}}
    assert.equal(readRegions(config, 2, 2).regions[1].id,"tile")
    assert.throws(() => readRegions({regions:[{id:"full",bounds:[0,0,1,1]}]},2,2))
    assert.throws(() => readRegions({regions:[{id:"outside",bounds:[1,1,2,2]}]},2,2))
    assert.throws(() => readRegions({regions:[{id:"fraction",bounds:[0.5,0,1,1]}]},2,2))
    const invalid = join(directory, "bad.png")
    writeFileSync(invalid, "not a PNG")
    assert.throws(() => loadPNG(invalid), /Expected a PNG/)
})

test("registered master hash and raster dimensions must match", () => {
    const master = png("registered.png", 1, 1, [white])
    const configuration = {properties:{reference:{value:{version:1,sha256:master.metadata.sha256,widthPx:1,heightPx:1}}}}
    assert.equal(inspect(master,configuration).masterReference.version,1)
    assert.equal(compare(master,master,configuration).report.masterReference.sha256,master.metadata.sha256)
    configuration.properties.reference.value.sha256 = "wrong"
    assert.throws(() => inspect(master,configuration), /registered hash/)
    assert.throws(() => compare(master,master,configuration), /registered hash/)
})
