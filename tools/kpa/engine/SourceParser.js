import { parse } from "acorn"

export class SourceParser {
    parse({source, file}) {
        if (typeof source !== "string" || typeof file !== "string" || !file) {
            throw new TypeError("SourceParser | source and file are required")
        }
        try {
            return {file, ast: parse(source, {ecmaVersion: "latest", sourceType: "module", locations: true})}
        } catch (error) {
            throw new Error("SourceParser | " + file + ": " + error.message, {cause: error})
        }
    }
}
