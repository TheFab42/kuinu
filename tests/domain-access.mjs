// White-box unit checks: expose private methods only in an isolated test copy.
// Replace with Gate-level integration tests when enforcement is implemented.
import { readFile } from "node:fs/promises"
const source = await readFile(new URL("../public/kuinuCore/ModuleRegistry.js", import.meta.url), "utf8")
const testSource = source.replace(/import \{ Gate \} from "\.\/Gate\.js"/, "class Gate { expose() {} }")
    .replaceAll("#normalizeAccess", "normalizeAccess")
    .replaceAll("#allowsDomainAccess", "allowsDomainAccess")
const { ModuleRegistry } = await import("data:text/javascript;base64," + Buffer.from(testSource).toString("base64"))
const registry = new ModuleRegistry({kuinu: {}})
const normalizeAccess = registry.normalizeAccess.bind(registry)
const allowsDomainAccess = registry.allowsDomainAccess.bind(registry)
const targetDomain = "kuinu.demo.auth"
let count = 0
function check(condition) { if (!condition) throw new Error("Failed check " + (count + 1)); count++ }
for (const [policy, sourceDomain, expected] of [
    ["self", targetDomain, true], ["self", "kuinu.demo", false],
    ["descendants", targetDomain, true], ["descendants", targetDomain + ".nested", true],
    ["descendants", "kuinu.demo.authentication", false],
    ["ancestors", "kuinu", true], ["ancestors", targetDomain, true],
    ["ancestors", targetDomain + ".nested", false],
    ["branch", "kuinu.demo.persons", true], ["branch", "kuinu.widgets", false],
    ["global", "kuinu.widgets", true], ["global", "invalid", false],
    [{scope:"explicit",domains:["kuinu.demo.persons"]}, "kuinu.demo.persons", true],
    [{scope:"explicit",domains:["kuinu.demo.persons"]}, "kuinu.demo.persons.editor", false]
]) check(allowsDomainAccess({sourceDomain,targetDomain,policy}) === expected)
check(normalizeAccess().instantiate === "self")
check(normalizeAccess({receiveIntents:"global"}).receiveIntents === "global")
for (const access of [null, {instantiate:"unknown"}, {receiveIntents:"explicit"}, {other:"global"}, {instantiate:{scope:"explicit",domains:[]}}]) {
    let rejected = false
    try { normalizeAccess(access) } catch { rejected = true }
    check(rejected)
}
console.log("Domain access checks passed:", count)
