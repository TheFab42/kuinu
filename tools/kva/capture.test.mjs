import test from "node:test"
import assert from "node:assert/strict"
import {createServer} from "node:http"
import {mkdtemp, readFile, rm} from "node:fs/promises"
import {tmpdir} from "node:os"
import {join} from "node:path"
import {createHash} from "node:crypto"
import {capture} from "./capture.mjs"
import {loadPNG, compare} from "./visual.mjs"

test("actual isolated Chromium capture has deterministic screenshot and selector evidence", async () => {
    const server = createServer((_request, response) => {
        response.setHeader("content-type", "text/html")
        response.end('<!doctype html><meta charset="utf-8"><style>body{margin:0;background:white}#ready{margin:20px;width:160px;height:80px;background:#facade;display:grid;grid-template-columns:1fr 1fr;gap:8px}.tile{background:#ccc}</style><div id="ready"><div class="tile"></div><div class="tile"></div></div>')
    })
    await new Promise(resolve => server.listen(0, "127.0.0.1", resolve))
    const directory = await mkdtemp(join(tmpdir(), "kva-browser-"))
    try {
        const address = "http://127.0.0.1:" + server.address().port
        const settings = {viewport:{width:320,height:200},deviceScaleFactor:1,scenario:"synthetic visual fixture",applicationRevision:"fixture-v1",readySelector:"#ready",selectors:[{id:"layout",selector:"#ready"},{id:"ambiguous",selector:".tile"},{id:"missing",selector:"#missing"}]}
        const first = await capture(address, settings, join(directory,"first"))
        const second = await capture(address, settings, join(directory,"second"))
        assert.equal(first.status,"captured")
        assert.deepEqual(first.dom[0].boundsCssPx,[20,20,160,80])
        assert.equal(first.dom[0].styles.gap,"8px")
        assert.equal(first.dom[0].styles.backgroundColor,"rgb(250, 202, 222)")
        assert.equal(first.dom[1].status,"ambiguous")
        assert.equal(first.dom[2].status,"missing")
        const firstPath = join(directory,"first","capture.png")
        const secondPath = join(directory,"second","capture.png")
        assert.equal(first.screenshot.sha256,createHash("sha256").update(await readFile(firstPath)).digest("hex"))
        assert.equal(first.screenshot.sha256,second.screenshot.sha256)
        assert.equal(compare(loadPNG(firstPath),loadPNG(secondPath),{},0).report.regions[0].changedPixels,0)
        await assert.rejects(capture("https://example.org",settings,join(directory,"denied")),/loopback/)
        await assert.rejects(capture(address,{...settings,readySelector:""},join(directory,"not-ready")),/readySelector/)
    } finally {
        await new Promise(resolve => server.close(resolve))
        await rm(directory,{recursive:true,force:true})
    }
})
