import {createRequire} from "node:module"
import {createHash} from "node:crypto"
import {mkdir, writeFile} from "node:fs/promises"
import {join} from "node:path"
import {version} from "./visual.mjs"

const require = createRequire(import.meta.url)

function localURL(url) {
    const parsed = new URL(url)
    if (!["http:", "https:"].includes(parsed.protocol) || !["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname) || parsed.username || parsed.password) {
        throw new Error("Capture is limited to explicit loopback HTTP(S) URLs without credentials")
    }
    return parsed
}

export async function capture(url, config, outputDirectory) {
    const target = localURL(url)
    const viewport = config?.viewport
    const deviceScaleFactor = config?.deviceScaleFactor ?? 1
    const timeoutMs = config?.timeoutMs ?? 15000
    if (!viewport || !Number.isInteger(viewport.width) || !Number.isInteger(viewport.height) ||
        viewport.width < 1 || viewport.height < 1 || viewport.width * viewport.height * deviceScaleFactor ** 2 > 16_000_000 ||
        !Number.isInteger(deviceScaleFactor) || deviceScaleFactor < 1 || deviceScaleFactor > 3) throw new Error("Invalid or oversized viewport/deviceScaleFactor")
    if (!Number.isInteger(timeoutMs) || timeoutMs < 100 || timeoutMs > 60000) throw new Error("Invalid timeoutMs")
    if (typeof config.readySelector !== "string" || !config.readySelector.trim()) throw new Error("Explicit readySelector is required")
    if (typeof config.scenario !== "string" || !config.scenario.trim()) throw new Error("Explicit synthetic/authorized scenario is required")
    const selectors = config.selectors ?? []
    if (!Array.isArray(selectors) || selectors.length > 100 || selectors.some(s => !s || typeof s.id !== "string" || !s.id.trim() || typeof s.selector !== "string" || !s.selector.trim()) ||
        new Set(selectors.map(s => s.id)).size !== selectors.length) throw new Error("Invalid or duplicate selectors")
    const allowedOrigins = new Set([target.origin])
    if (!Array.isArray(config.allowedAssetOrigins ?? [])) throw new Error("allowedAssetOrigins must be an array")
    for (const origin of config.allowedAssetOrigins ?? []) {
        const parsed = new URL(origin)
        if (parsed.origin !== origin || !["http:", "https:"].includes(parsed.protocol) || parsed.username || parsed.password) throw new Error("Invalid asset origin")
        allowedOrigins.add(origin)
    }
    const {chromium} = require("playwright")
    const browser = await chromium.launch({headless: true, ...(process.env.KVA_CHROMIUM_PATH ? {executablePath: process.env.KVA_CHROMIUM_PATH} : {})})
    try {
        const context = await browser.newContext({viewport, deviceScaleFactor, locale: config.locale ?? "de-CH", colorScheme: config.colorScheme ?? "light", reducedMotion: "reduce", serviceWorkers: "block"})
        const page = await context.newPage()
        const blockedOrigins = new Set()
        const failedResources = new Set()
        await context.route("**/*", route => {
            const request = route.request()
            const destination = new URL(request.url())
            const local = destination.origin === target.origin
            const allowedAsset = allowedOrigins.has(destination.origin) && request.method() === "GET" &&
                ["script", "stylesheet", "image", "font", "media"].includes(request.resourceType()) && !request.isNavigationRequest()
            if (["data:", "blob:"].includes(destination.protocol) || local || allowedAsset) return route.continue()
            blockedOrigins.add(destination.origin)
            return route.abort()
        })
        // No remote WebSocket connection; fixture servers must expose an explicit HTTP readiness state.
        await context.routeWebSocket("**/*", websocket => websocket.close())
        page.on("requestfailed", request => failedResources.add(request.resourceType()))
        page.on("response", response => {if (response.status() >= 400) failedResources.add(response.request().resourceType())})
        const navigation = await page.goto(target.href, {waitUntil: "load", timeout: timeoutMs})
        if (!navigation || !navigation.ok()) throw new Error("Page navigation failed")
        await page.locator(config.readySelector).waitFor({state: "visible", timeout: timeoutMs})
        await page.waitForFunction(() => document.fonts.status === "loaded" && [...document.images].every(image => image.complete), null, {timeout: timeoutMs})
        const failedImages = await page.evaluate(() => [...document.images].filter(image => image.complete && image.naturalWidth === 0).length)
        const screenshot = await page.screenshot({animations: "disabled", caret: "hide", scale: "device", timeout: timeoutMs})
        const dom = []
        for (const entry of selectors) {
            const locator = page.locator(entry.selector)
            const count = await locator.count()
            if (count !== 1) {dom.push({id: entry.id, status: count ? "ambiguous" : "missing", matches: count}); continue}
            const observed = await locator.evaluate(element => {
                const rect = element.getBoundingClientRect()
                const computed = getComputedStyle(element)
                const properties = ["display", "position", "gap", "rowGap", "columnGap", "gridTemplateColumns", "padding", "margin", "borderRadius", "borderColor", "color", "backgroundColor", "fontFamily", "fontSize", "fontWeight", "lineHeight", "opacity", "visibility", "overflow"]
                return {boundsCssPx: [rect.x, rect.y, rect.width, rect.height], styles: Object.fromEntries(properties.map(key => [key, computed[key]])),
                    visible: rect.width > 0 && rect.height > 0 && computed.visibility === "visible" && computed.display !== "none"}
            })
            dom.push({id: entry.id, status: "observed", ...observed, boundsRasterPx: observed.boundsCssPx.map(value => value * deviceScaleFactor)})
        }
        const limitations = ["Capture is not proof of application functionality or accessibility", "DOM observations occur immediately after screenshot; readiness must define a stable state", "Cross-browser/font rendering and assets require a controlled environment"]
        const report = {tool: "KVA", version, kind: "capture", acceptance: "not-assessed", status: blockedOrigins.size || failedResources.size || failedImages ? "incomplete-resources" : "captured",
            scenario: config.scenario, applicationRevision: config.applicationRevision ?? null, origin: target.origin,
            viewportCssPx: [viewport.width, viewport.height], deviceScaleFactor, locale: config.locale ?? "de-CH", colorScheme: config.colorScheme ?? "light", browser: browser.version(),
            readySelector: config.readySelector, screenshot: {file: "capture.png", sha256: createHash("sha256").update(screenshot).digest("hex")},
            blockedOrigins: [...blockedOrigins].sort(), failedResourceTypes: [...failedResources].sort(), failedImages, dom, limitations}
        await mkdir(outputDirectory)
        // Refuse overwriting an earlier evidence run.
        await writeFile(join(outputDirectory, "capture.png"), screenshot, {flag: "wx"})
        await writeFile(join(outputDirectory, "capture.json"), JSON.stringify(report, null, 2) + "\n", {flag: "wx"})
        return report
    } finally {await browser.close()}
}
