// Demo-only protocol projection. Reads source without evaluating it.
// The demo follows a consistent indentation convention for top-level fields.
function extractSections(source, marker) {
    const lines = source.split("\n")
    const start = lines.findIndex(line => marker.test(line))
    if (start < 0) return new Map()
    const indentation = lines[start].match(/^\s*/)[0].length
    const sections = new Map()
    let current
    for (const line of lines.slice(start + 1)) {
        if (line.trim() && line.match(/^\s*/)[0].length <= indentation) break
        const field = line.match(new RegExp("^ {" + (indentation + 4) + "}([A-Za-z_$][\\w$]*)\\s*:\\s*(.*)$"))
        if (field) {
            current = field[1]
            sections.set(current, [field[2]])
        } else if (current) {
            sections.get(current).push(line.slice(indentation + 4))
        }
    }
    return new Map([...sections].map(([name, lines]) => [name, lines.join("\n").trim().replace(/,$/, "")]))
}

// Collapse multiline action bodies while retaining significant messaging calls.
// This projection follows the indentation conventions of the demo.
function summarizeStateMachine(value) {
    const lines = value.split("\n")
    const output = []
    for (let index = 0; index < lines.length; index++) {
        const line = lines[index]
        const action = line.match(/action:\s*async\s*\([^)]*\)\s*=>\s*\{\s*$/)
        if (!action) {
            output.push(line)
            continue
        }
        const indent = line.match(/^\s*/)[0]
        let end = index + 1
        while (end < lines.length && !(lines[end].startsWith(indent + "}") && lines[end].match(/^\s*/)[0] === indent)) end++
        if (end === lines.length) {
            output.push(line)
            continue
        }
        output.push(line, indent + "    ...")
        for (const bodyLine of lines.slice(index + 1, end)) {
            if (/\b(?:sendIntent|intent2Owner)\s*\(|this\.\#(?:send|show)\s*\(/.test(bodyLine)) {
                output.push(indent + "    " + bodyLine.trim())
            }
        }
        output.push(indent + "    ...", lines[end])
        index = end
    }
    return output.join("\n")
}

function isEmpty(name, value) {
    if (value === undefined) return true
    const compact = value.replace(/\s/g, "")
    if (["{}", "()=>({})"].includes(compact)) return true
    if (name === "dataContract") return compact === "{input:{value:{},binding:{},callback:{}},output:{value:{},binding:{},callback:{}}}"
    return false
}

export async function inspectProtocol(sourceURL) {
    const dialog = document.createElement("dialog")
    dialog.style.cssText = "background:#101110;color:#e2e5dc;border:1px solid #555;border-radius:16px;padding:0;width:min(960px,92vw);max-width:92vw;max-height:86vh;overflow:hidden;box-sizing:border-box"
    const shell = document.createElement("div")
    shell.style.cssText = "display:grid;grid-template-rows:auto minmax(0,1fr);max-height:86vh"
    const header = document.createElement("header")
    header.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:16px;padding:18px 24px;border-bottom:1px solid #353831"
    const title = document.createElement("h2")
    title.style.cssText = "font:600 20px system-ui;margin:0;overflow-wrap:anywhere"
    title.textContent = sourceURL.pathname.split("/").pop() + " — protocol"
    const close = document.createElement("button")
    close.type = "button"
    close.textContent = "×"
    close.setAttribute("aria-label", "Close protocol inspector")
    close.style.cssText = "background:#262922;color:#fff;border:1px solid #555;border-radius:8px;width:36px;height:36px;flex-shrink:0;font:26px/1 system-ui;cursor:pointer"
    close.onclick = () => dialog.close()
    const main = document.createElement("main")
    main.style.cssText = "overflow:auto;min-height:0;padding:20px 24px;overscroll-behavior:contain"
    const legend = document.createElement("p")
    legend.style.cssText = "font:13px/1.5 system-ui;color:#a0a59a;margin:0 0 20px"
    legend.textContent = "NPG: protocol sections · Grey: empty or omitted · Semantics and agent exposure appear in class declarations · Source projection, not runtime coverage"
    const body = document.createElement("div")
    body.textContent = "Loading protocol…"
    header.append(title, close)
    main.append(legend, body)
    shell.append(header, main)
    dialog.append(shell)
    dialog.addEventListener("close", () => dialog.remove(), {once: true})
    document.body.append(dialog)
    dialog.showModal()
    try {
        const response = await fetch(sourceURL)
        if (!response.ok) throw new Error("HTTP " + response.status)
        const source = await response.text()
        const isIC = /defineInteractionComponent\s*\(/.test(source)
        const declaration = extractSections(source, /^\s*static declaration\s*=\s*\{/)
        const definition = extractSections(source, /define(?:Orchestrator|InteractionComponent)\s*\(\s*\{/)
        if (!declaration.size || !definition.size) throw new Error("Protocol definition not found in expected source format")
        body.textContent = ""
        const module = await import(sourceURL.href)
        const name = sourceURL.pathname.split("/").pop().replace(/\.js$/, "")
        const component = Object.values(module).find(value => typeof value === "function" &&
            (value.declaration?.identity?.id === name || value.declaration?.layer === name))
        const actualDeclaration = component?.declaration
        if (actualDeclaration) {
            const heading = document.createElement("h3")
            heading.style.cssText = "font:600 17px system-ui;color:#C7F000;margin:0 0 16px"
            heading.textContent = "Agent-exposed capabilities"
            body.append(heading)
            const capabilities = Object.entries(actualDeclaration.layer?.intentContract?.inbound ??
                actualDeclaration.intentContract?.inbound ?? {}).filter(([, contract]) => contract.agent?.exposed === true)
            if (!capabilities.length) {
                const empty = document.createElement("p")
                empty.textContent = "No agent-exposed inbound intents declared."
                body.append(empty)
            }
            for (const [name, contract] of capabilities) {
                const section = document.createElement("section")
                section.style.cssText = "border:1px solid #353831;border-radius:8px;padding:6px 10px;margin:0 0 6px;height:fit-content"
                const label = document.createElement("div")
                label.style.cssText = "color:#C7F000;font:600 15px ui-monospace,monospace"
                label.textContent = name + (contract.agent.query ? " · Query" : " · Action")
                const description = document.createElement("p")
                description.style.cssText = "margin:4px 0;font:13px/1.4 system-ui"
                description.textContent = contract.semantics ?? "No semantics declared"
                const details = document.createElement("pre")
                details.style.cssText = "white-space:pre-wrap;overflow-wrap:anywhere;font:13px/1.5 ui-monospace,monospace;margin:0"
                details.textContent = JSON.stringify({parameters: contract.parameters ?? {}, result: contract.result ?? null}, null, 2)
                section.append(label, description)
                if (Object.keys(contract.parameters ?? {}).length || contract.result) section.append(details)
                body.append(section)
            }
        }
        const groups = [
            ["Class declaration", declaration, ["layer", "semantics", "dataContract", "intentContract", ...(isIC ? ["presentationContract"] : []), "settingsContract"]],
            ["Instance definition", definition, ["layer", "dataModel", "intentMapping", "enumResolvers", "outputFulfillment", ...(isIC ? ["onInitialize"] : []), "stateMachine", ...(isIC ? ["UIdefinition"] : [])]]
        ]
        for (const [label, sections, names] of groups) {
            const heading = document.createElement("h3")
            heading.style.cssText = "font:600 17px system-ui;color:#fff;border-bottom:1px solid #353831;padding-bottom:10px;margin:24px 0 16px"
            heading.textContent = label
            body.append(heading)
            for (const name of names) {
                const value = sections.get(name)
                const empty = isEmpty(name, value)
                const section = document.createElement("section")
                section.style.cssText = "margin:0 0 20px"
                const key = document.createElement("div")
                key.style.cssText = "font:600 16px/1.6 ui-monospace,monospace;color:#C7F000"
                key.textContent = name + ":"
                const code = document.createElement("pre")
                code.style.cssText = "font:14px/1.65 ui-monospace,monospace;white-space:pre-wrap;overflow-wrap:anywhere;margin:4px 0 0 16px;color:" + (empty ? "#858980" : "#dce0d5")
                // UI markup is implementation detail; retain the declaration's presence.
                code.textContent = value === undefined ? "— not declared" : name === "UIdefinition" ? "Declared — UI implementation omitted" : name === "stateMachine" ? summarizeStateMachine(value) : sections === declaration && actualDeclaration && Object.hasOwn(actualDeclaration, name) ? JSON.stringify(actualDeclaration[name], null, 4) : value
                section.append(key, code)
                body.append(section)
            }
        }
    } catch (error) {
        body.textContent = "Protocol unavailable: " + error.message
    }
}
