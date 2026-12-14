// Extract syntax, never evaluate application expressions.
export class DeclarationExtractor {
    extract({file, ast, source}) {
        if (typeof source !== "string" || !ast || ast.type !== "Program") throw new TypeError("DeclarationExtractor | source and Program required")
        const evidence = node => ({file, line: node.loc.start.line, column: node.loc.start.column + 1})
        const raw = node => source.slice(node.start, node.end)
        const key = node => node.type === "Identifier" || node.type === "PrivateIdentifier" ? node.name : node.type === "Literal" ? String(node.value) : null
        const describe = node => {
            if (!node) return {kind: "unresolved", reason: "absent initializer"}
            const location = evidence(node)
            if (node.type === "Literal" && (node.value === null || ["string", "number", "boolean"].includes(typeof node.value)) && !(node.regex) && !(node.bigint)) {
                return {kind: "literal", value: node.value, location}
            }
            if (node.type === "UnaryExpression" && ["-", "+"].includes(node.operator) &&
                node.argument.type === "Literal" && typeof node.argument.value === "number") {
                return {kind: "literal", value: node.operator === "-" ? -node.argument.value : +node.argument.value, location}
            }
            if (node.type === "ObjectExpression") {
                return {kind: "object", location, entries: node.properties.map(property => {
                    if (property.type !== "Property" || property.computed || property.kind !== "init" || key(property.key) === null) {
                        return {kind: "unresolved", source: raw(property), location: evidence(property), ...(property.type === "Property" && property.computed && property.kind === "init" ? {computedValue: describe(property.value)} : {})}
                    }
                    return {kind: "property", name: key(property.key), value: describe(property.value), location: evidence(property)}
                })}
            }
            if (node.type === "ArrayExpression") return {kind: "array", location, items: node.elements.map(describe)}
            if (["ArrowFunctionExpression", "FunctionExpression"].includes(node.type)) {
                const returned = node.body.type !== "BlockStatement" ? node.body : node.body.body.length === 1 && node.body.body[0].type === "ReturnStatement" ? node.body.body[0].argument : null
                return {kind: "callable", source: raw(node), location, async: node.async, parameters: node.params.map(raw), returnExpression: returned ? describe(returned) : null}
            }
            return {kind: "unresolved", source: raw(node), location, reason: "expression requires further resolution"}
        }
        const imports = []
        const classes = []
        for (const statement of ast.body) {
            if (statement.type === "ImportDeclaration") {
                imports.push({source: statement.source.value, location: evidence(statement), bindings: statement.specifiers.map(specifier => ({local: specifier.local.name, imported: specifier.imported ? key(specifier.imported) : specifier.type === "ImportDefaultSpecifier" ? "default" : "*"}))})
            }
            const node = statement.type === "ExportNamedDeclaration" || statement.type === "ExportDefaultDeclaration" ? statement.declaration : statement
            if (!node || node.type !== "ClassDeclaration") continue
            const subscriptions = []
            const visit = current => {
                if (!current || typeof current !== "object") return
                if (current.type === "CallExpression" && current.callee.type === "MemberExpression" && !current.callee.computed && current.callee.property.name === "subscribe" && current.callee.object.type === "MemberExpression" && current.callee.object.object.type === "ThisExpression" && current.callee.object.property.type === "PrivateIdentifier") {
                    subscriptions.push({field:current.callee.object.property.name,arguments:current.arguments.map(describe),location:evidence(current)})
                }
                for (const value of Object.values(current)) {
                    if (Array.isArray(value)) value.forEach(visit)
                    else if (value?.type) visit(value)
                }
            }
            visit(node.body)
            const fields = []
            const layerDefinitions = []
            for (const member of node.body.body) {
                if (member.type !== "PropertyDefinition") continue
                const name = member.computed ? null : key(member.key)
                fields.push({name, private: member.key.type === "PrivateIdentifier", static: member.static, location: evidence(member), value: describe(member.value)})
                const call = member.value
                if (call?.type === "CallExpression" && call.callee.type === "MemberExpression" && !call.callee.computed && call.callee.object.type === "ThisExpression" && ["defineInteractionComponent", "defineOrchestrator", "defineAPI", "defineWorkspace"].includes(call.callee.property.name)) {
                    layerDefinitions.push({method: call.callee.property.name, field: name, location: evidence(call), arguments: call.arguments.map(describe)})
                }
            }
            classes.push({name: node.id?.name ?? null, exported: statement !== node, exportKind: statement.type === "ExportNamedDeclaration" ? "named" : statement.type === "ExportDefaultDeclaration" ? "default" : null, superclass: node.superClass ? raw(node.superClass) : null, location: evidence(node), declarations: fields.filter(field => field.static && field.name === "declaration"), fields, layerDefinitions, subscriptions})
        }
        return {file, imports, classes, componentDocumentation: this.#documentation(ast.comments ?? [])}
    }

    #documentation(comments) {
        const documents = []
        for (const comment of comments) {
            if (comment.type !== "Block" || !comment.value.includes("@kuinuComponent")) continue
            const sections = []
            let current = null
            for (const line of comment.value.split("\n")) {
                const clean = line.replace(/^\s*\*?\s?/, "").trim()
                const match = clean.match(/^@(\w+)(?:\s+(.*))?$/)
                if (match) {
                    current = {tag: match[1], lines: match[2] ? [match[2]] : []}
                    sections.push(current)
                } else if (current && clean) current.lines.push(clean)
            }
            documents.push({line: comment.loc.start.line, sections})
        }
        return documents
    }
}
