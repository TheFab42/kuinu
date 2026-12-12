import { parse } from "acorn"

export class SourceParser {
    parse({source, file}) {
        if (typeof source !== "string" || typeof file !== "string" || !file) {
            throw new TypeError("SourceParser | source and file are required")
        }
        try {
            const comments = []
            const ast = parse(source, {ecmaVersion: "latest", sourceType: "module", locations: true, onComment: comments})
            ast.comments = comments
            return {file, ast, source}
        } catch (error) {
            throw new Error("SourceParser | " + file + ": " + error.message, {cause: error})
        }
    }
}
