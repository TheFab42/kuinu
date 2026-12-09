// Demo-only source inspector. No dependency on framework internals.
export async function inspectProtocol(sourceURL) {
    const dialog = document.createElement("dialog")
    dialog.style.cssText = "background:#000;color:#C7F000;border:1px solid #666;border-radius:12px;padding:24px;width:85vw;max-height:80vh"
    const title = document.createElement("h2")
    title.textContent = sourceURL.pathname.split("/").pop() + " — actual source"
    const legend = document.createElement("p")
    legend.textContent = "Green: source code · Grey: comments or explicitly empty protocol sections (not runtime coverage)"
    const code = document.createElement("pre")
    code.style.cssText = "white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px"
    code.textContent = "Loading source…"
    const close = document.createElement("button")
    close.textContent = "Close"
    close.onclick = () => dialog.close()
    dialog.addEventListener("close", () => dialog.remove(), {once: true})
    dialog.append(title, legend, close, code)
    document.body.append(dialog)
    dialog.showModal()
    try {
        const response = await fetch(sourceURL)
        if (!response.ok) throw new Error("HTTP " + response.status)
        const source = await response.text()
        code.textContent = ""
        let emptyDataContract = false
        for (const sourceLine of source.split("\n")) {
            if (/^\s*dataContract:\s*\{\s*$/.test(sourceLine)) emptyDataContract = /^\s*dataContract:\s*\{\s*input:\s*\{\s*value:\s*\{\},\s*binding:\s*\{\},\s*callback:\s*\{\}\s*\},\s*output:\s*\{\s*value:\s*\{\},\s*binding:\s*\{\},\s*callback:\s*\{\}\s*\}\s*\}/m.test(source)
            const emptyContractLine = emptyDataContract
            const line = document.createElement("span")
            // Empty intent payloads are valid intents, not unused declarations.
            const emptySection = /^\s*(?:dataModel|inputContract|outputContract|intentMapping|semantics|UIdefinition|settingsContract|enumResolvers|outputFulfillment)\s*:\s*(?:\(\)\s*=>\s*\(\s*)?\{\s*\}\s*\)?\s*,?\s*$/.test(sourceLine)
            const comment = /^\s*(?:\/\/|\/\*|\*)/.test(sourceLine)
            line.style.color = emptySection || comment || emptyContractLine ? "#999" : "#C7F000"
            line.textContent = sourceLine + "\n"
            code.append(line)
            if (emptyDataContract && /^\s*\},?\s*$/.test(sourceLine)) emptyDataContract = false
        }
    } catch (error) {
        code.textContent = "Source unavailable: " + error.message
    }
}
