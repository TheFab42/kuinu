import {createRequire} from "node:module"
import {readFileSync, statSync} from "node:fs"
import {createHash} from "node:crypto"
import {basename} from "node:path"

const require = createRequire(import.meta.url)
const {PNG} = require("pngjs")
export const version = "0.1.0"
const maxPixels = 16_000_000
const maxFileBytes = 64 * 1024 * 1024
const round = value => Math.round(value * 10000) / 10000
const hex = rgb => "#" + rgb.map(value => value.toString(16).padStart(2, "0")).join("").toUpperCase()

export function loadPNG(path) {
    if (statSync(path).size > maxFileBytes) throw new Error("PNG exceeds 64 MiB input limit")
    const bytes = readFileSync(path)
    if (bytes.length < 33 || bytes.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a" || bytes.toString("ascii", 12, 16) !== "IHDR") {
        throw new Error("Expected a PNG with IHDR")
    }
    const width = bytes.readUInt32BE(16)
    const height = bytes.readUInt32BE(20)
    if (!width || !height || width * height > maxPixels) throw new Error("PNG exceeds 16 million pixel limit or has invalid dimensions")
    const decoded = PNG.sync.read(bytes, {checkCRC: true})
    const rgb = new Uint8Array(width * height * 3)
    // Compare visible appearance over white. Alpha differences are reported separately.
    for (let i = 0, j = 0; i < decoded.data.length; i += 4, j += 3) {
        const alpha = decoded.data[i + 3] / 255
        for (let c = 0; c < 3; c++) rgb[j + c] = Math.round(decoded.data[i + c] * alpha + 255 * (1 - alpha))
    }
    return {width, height, rgb, rgba: decoded.data, metadata: {
        file: basename(path), sha256: createHash("sha256").update(bytes).digest("hex"), width, height, bytes: bytes.length
    }}
}

export function readRegions(configuration, width, height) {
    const source = configuration?.properties?.regionMeasurements?.value ?? configuration?.regions ?? []
    if (!Array.isArray(source)) throw new Error("regions must be an array")
    if (source.length > 100) throw new Error("At most 100 regions")
    const seen = new Set(["full"])
    const validate = (entry, kind) => {
        if (!entry || typeof entry.id !== "string" || !entry.id.trim() || entry.id.length > 120 || seen.has(entry.id)) throw new Error("Invalid or duplicate " + kind + " id")
        seen.add(entry.id)
        const bounds = entry.bounds
        if (!Array.isArray(bounds) || bounds.length !== 4 || !bounds.every(Number.isSafeInteger)) throw new Error("Invalid bounds for " + entry.id)
        const [x, y, w, h] = bounds
        if (x < 0 || y < 0 || w <= 0 || h <= 0 || x + w > width || y + h > height) throw new Error("Out-of-bounds " + kind + ": " + entry.id)
        return {id: entry.id, bounds}
    }
    const regions = [{id: "full", bounds: [0, 0, width, height]}, ...source.map(entry => validate(entry, "region"))]
    const masksSource = configuration?.masks ?? []
    if (!Array.isArray(masksSource) || masksSource.length > 100) throw new Error("masks must be an array of up to 100 explicitly identified rectangles")
    return {regions, masks: masksSource.map(entry => validate(entry, "mask"))}
}

function maskBitmap(width, height, masks) {
    const bitmap = new Uint8Array(width * height)
    for (const {bounds: [x, y, w, h]} of masks) {
        for (let row = y; row < y + h; row++) bitmap.fill(1, row * width + x, row * width + x + w)
    }
    return bitmap
}

function histogramMedian(histogram, count) {
    const middle1 = Math.floor((count - 1) / 2)
    const middle2 = Math.floor(count / 2)
    let cumulative = 0, first = null
    for (let value = 0; value < 256; value++) {
        cumulative += histogram[value]
        if (first === null && cumulative > middle1) first = value
        if (cumulative > middle2) return Math.round((first + value) / 2)
    }
    return 0
}

function measure(image, region, masks) {
    const [x, y, w, h] = region.bounds
    const histogram = Array.from({length: 3}, () => new Uint32Array(256))
    const bins = new Uint32Array(4096)
    let count = 0, nearWhite = 0, notOpaque = 0
    for (let row = y; row < y + h; row++) {
        for (let col = x; col < x + w; col++) {
            const index = row * image.width + col
            if (masks[index]) continue
            const [r, g, b] = image.rgb.subarray(index * 3, index * 3 + 3)
            histogram[0][r]++; histogram[1][g]++; histogram[2][b]++
            bins[(r >> 4) * 256 + (g >> 4) * 16 + (b >> 4)]++
            if (Math.min(r, g, b) >= 245) nearWhite++
            if (image.rgba[index * 4 + 3] !== 255) notOpaque++
            count++
        }
    }
    const base = {...region, sampledPixels: count, maskedPixels: w * h - count}
    if (!count) return {...base, status: "unmeasured", reason: "All pixels masked"}
    const dominant = Array.from(bins, (pixels, index) => ({pixels, index}))
        .filter(bin => bin.pixels > 0).sort((a, b) => b.pixels - a.pixels || a.index - b.index).slice(0, 5)
        .map(({pixels, index}) => ({binLowerRGB: hex([(index >> 8) * 16, ((index >> 4) & 15) * 16, (index & 15) * 16]), pixels, fraction: round(pixels / count)}))
    return {...base, status: "measured", medianRGB: hex(histogram.map(h => histogramMedian(h, count))),
        dominant16LevelBins: dominant, nearWhiteFraction: round(nearWhite / count), nonOpaqueFraction: round(notOpaque / count)}
}

function baseReport(kind, metadata) {
    return {tool: "KVA", version, kind, coordinateSystem: "top-left raster pixels; [x,y,width,height], right/bottom exclusive",
        pixelPolicy: "PNG decoded RGB channels composited over white; alpha reported separately; no ICC normalization. Near-white means all RGB channels >=245; not semantic whitespace.",
        evidence: metadata ?? {}, acceptance: "not-assessed"}
}

function verifyMasterReference(image, configuration) {
    const reference = configuration?.properties?.reference?.value
    if (!reference) return null
    if (reference.sha256 !== image.metadata.sha256 || reference.widthPx !== image.width || reference.heightPx !== image.height) {
        throw new Error("Visual Master does not match registered hash or dimensions")
    }
    return {version: reference.version ?? null, sha256: reference.sha256}
}

export function inspect(image, configuration = {}, evidence = {}) {
    const masterReference = verifyMasterReference(image, configuration)
    const {regions, masks} = readRegions(configuration, image.width, image.height)
    const bitmap = maskBitmap(image.width, image.height, masks)
    return {...baseReport("inspect", evidence), image: image.metadata, masterReference, masks,
        regions: regions.map(region => measure(image, region, bitmap))}
}

export function compare(master, actual, configuration = {}, threshold = 12, evidence = {}, makeDiff = false) {
    if (!Number.isInteger(threshold) || threshold < 0 || threshold > 255) throw new Error("Pixel threshold must be an integer from 0 to 255")
    const masterReference = verifyMasterReference(master, configuration)
    const base = {...baseReport("compare", evidence), master: master.metadata, actual: actual.metadata, masterReference,
        threshold: {maxChannelDelta: threshold, meaning: "diagnostic only; changed if max RGB channel difference > threshold"}}
    if (master.width !== actual.width || master.height !== actual.height) {
        return {report: {...base, status: "non-comparable", reason: "Different raster dimensions; no implicit resizing"}, diff: null}
    }
    const {regions, masks} = readRegions(configuration, master.width, master.height)
    const bitmap = maskBitmap(master.width, master.height, masks)
    const diff = makeDiff ? new PNG({width: master.width, height: master.height}) : null
    if (diff) {
        for (let i = 0; i < bitmap.length; i++) {
            const j = i * 3, k = i * 4
            const delta = Math.max(...[0,1,2].map(c => Math.abs(master.rgb[j+c] - actual.rgb[j+c])))
            const shade = Math.round((actual.rgb[j] + actual.rgb[j+1] + actual.rgb[j+2]) / 3 * 0.4 + 145)
            const color = bitmap[i] ? [110, 156, 200] : delta > threshold ? [255, 0, 90] : [shade, shade, shade]
            diff.data.set([...color, 255], k)
        }
    }
    const results = regions.map(region => {
        const [x, y, w, h] = region.bounds
        let count = 0, changed = 0, exact = 0, alphaChanged = 0, absSum = 0, squaredSum = 0
        let minX = master.width, minY = master.height, maxX = -1, maxY = -1
        for (let row = y; row < y + h; row++) for (let col = x; col < x + w; col++) {
            const i = row * master.width + col
            if (bitmap[i]) continue
            let largest = 0
            for (let c = 0; c < 3; c++) {
                const delta = Math.abs(master.rgb[i*3+c] - actual.rgb[i*3+c])
                largest = Math.max(largest, delta); absSum += delta; squaredSum += delta * delta
            }
            if (master.rgba[i*4+3] !== actual.rgba[i*4+3]) alphaChanged++
            if (largest !== 0) exact++
            if (largest > threshold) {
                changed++; minX = Math.min(minX, col); maxX = Math.max(maxX, col); minY = Math.min(minY, row); maxY = Math.max(maxY, row)
            }
            count++
        }
        const common = {...region, sampledPixels: count, maskedPixels: w*h-count}
        if (!count) return {...common, status: "unmeasured", reason: "All pixels masked"}
        return {...common, status: "measured", changedPixels: changed, exactRGBDifferencePixels: exact, alphaDifferencePixels: alphaChanged,
            changedFraction: round(changed/count), meanAbsoluteRGB: round(absSum/(count*3)), rootMeanSquaredRGB: round(Math.sqrt(squaredSum/(count*3))),
            changedBounds: changed ? [minX, minY, maxX-minX+1, maxY-minY+1] : null,
            master: measure(master, region, bitmap), actual: measure(actual, region, bitmap)}
    })
    return {report: {...base, status: "measured", masks, regions: results,
        diffLegend: makeDiff ? {changed: "#FF005A", masked: "#6E9CC8", unchanged: "light gray actual luminance"} : null}, diff: diff ? PNG.sync.write(diff) : null}
}
