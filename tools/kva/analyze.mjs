import {readFileSync, writeFileSync} from "node:fs"
import {loadPNG, inspect, compare} from "./visual.mjs"
import {capture} from "./capture.mjs"

const usage = `KVA 0.1.0 — diagnostic visual evidence, not acceptance
  node tools/kva/analyze.mjs inspect --image PNG [--regions JSON] [--evidence JSON] [--out JSON]
  node tools/kva/analyze.mjs compare --master PNG --actual PNG [--regions JSON] [--threshold 12] [--evidence JSON] [--out JSON] [--diff PNG]
  node tools/kva/analyze.mjs capture --url http://127.0.0.1:PORT/ --config JSON --outdir DIRECTORY
Exit 0: evidence produced; 1: non-comparable/incomplete capture; 2: input or execution error.`
const readJSON = path => path ? JSON.parse(readFileSync(path, "utf8")) : {}
function options(args, allowed) {
    const parsed = {}
    for (let index = 0; index < args.length; index += 2) {
        const key = args[index]
        const value = args[index+1]
        if (!allowed.includes(key) || !value || value.startsWith("--") || Object.hasOwn(parsed, key)) throw new Error("Invalid or duplicate option: " + key)
        parsed[key] = value
    }
    return parsed
}
function requireOption(opts, key) {
    if (!opts[key]) throw new Error("Missing option " + key)
    return opts[key]
}
function output(report, path) {
    const content = JSON.stringify(report, null, 2) + "\n"
    if (path) writeFileSync(path, content, {flag: "wx"})
    else process.stdout.write(content)
}
try {
    const [command, ...args] = process.argv.slice(2)
    if (!command || command === "--help") {console.log(usage)}
    else if (command === "inspect") {
        const opts = options(args, ["--image", "--regions", "--evidence", "--out"])
        output(inspect(loadPNG(requireOption(opts, "--image")), readJSON(opts["--regions"]), readJSON(opts["--evidence"])), opts["--out"])
    } else if (command === "compare") {
        const opts = options(args, ["--master", "--actual", "--regions", "--threshold", "--evidence", "--out", "--diff"])
        const {report, diff} = compare(loadPNG(requireOption(opts, "--master")), loadPNG(requireOption(opts, "--actual")),
            readJSON(opts["--regions"]), opts["--threshold"] === undefined ? 12 : Number(opts["--threshold"]), readJSON(opts["--evidence"]), Boolean(opts["--diff"]))
        if (diff) writeFileSync(opts["--diff"], diff, {flag: "wx"})
        output(report, opts["--out"])
        if (report.status !== "measured") process.exitCode = 1
    } else if (command === "capture") {
        const opts = options(args, ["--url", "--config", "--outdir"])
        const report = await capture(requireOption(opts, "--url"), readJSON(requireOption(opts, "--config")), requireOption(opts, "--outdir"))
        output(report)
        if (report.status !== "captured") process.exitCode = 1
    } else throw new Error("Unknown command " + command)
} catch (error) {
    console.error("KVA: " + error.message)
    process.exitCode = 2
}
