import { readFile, realpath } from "node:fs/promises"
import { resolve, relative, isAbsolute, sep } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

export class SourceLoader {
    #root
    #cache = new Map()

    constructor({root}) {
        if (typeof root !== "string" || !root) throw new TypeError("SourceLoader | root required")
        this.#root = resolve(root)
    }

    #assertInside(root, file) {
        const path = relative(root, file)
        if (path === ".." || path.startsWith(".." + sep) || isAbsolute(path)) throw new Error("SourceLoader | path outside repository: " + file)
    }

    async load(file) {
        const absolute = resolve(this.#root, file)
        this.#assertInside(this.#root, absolute)
        const root = await realpath(this.#root)
        const canonical = await realpath(absolute)
        this.#assertInside(root, canonical)
        if (!this.#cache.has(canonical)) {
            this.#cache.set(canonical, readFile(canonical, "utf8").catch(error => {
                this.#cache.delete(canonical)
                throw error
            }))
        }
        return {file: relative(root, canonical).split(sep).join("/"), source: await this.#cache.get(canonical)}
    }

    resolveReference({file, reference}) {
        const url = new URL(reference, pathToFileURL(resolve(this.#root, file)))
        if (url.protocol !== "file:" || url.search || url.hash) throw new Error("SourceLoader | unsupported reference: " + reference)
        const absolute = fileURLToPath(url)
        this.#assertInside(this.#root, absolute)
        return relative(this.#root, absolute).split(sep).join("/")
    }

    async loadJSON(file) {
        const loaded = await this.load(file)
        try {
            return {...loaded, model: JSON.parse(loaded.source)}
        } catch (error) {
            throw new Error("SourceLoader | invalid JSON: " + file, {cause: error})
        }
    }
}
