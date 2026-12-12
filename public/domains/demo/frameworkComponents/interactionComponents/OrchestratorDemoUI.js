import {componentAppearance, componentIcon} from "./componentAppearance.js"

// Shared presentation only. No communication, state ownership, or business decisions.
export function escapeDemo(value) {
    return String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")
}
export function demoButton(action, label, enabled = true, attributes = "", compact = false) {
    return '<button type="button" data-demo-action="' + action + '" ' + attributes + (enabled ? "" : " disabled") + ' style="font:inherit;font-size:' + (compact ? '11px' : '12px') + ';background:' + (enabled ? "#718900" : "#e5e5e5") + ';color:' + (enabled ? "#fff" : "#555") + ';font-weight:' + (enabled ? "700" : "400") + ';border:1px solid ' + (enabled ? "#718900" : "#ccc") + ';border-radius:4px;padding:' + (compact ? '3px 5px' : '5px 8px') + ';max-width:100%;overflow-wrap:anywhere;cursor:' + (enabled ? "pointer" : "default") + '">' + escapeDemo(label) + '</button>'
}
export function demoShell(role, title, content, controls = "", state = "") {
    return '<section style="background:' + componentAppearance[role].color + ';border:1px solid #b7b7b7;border-radius:6px;padding:9px;min-width:0;display:grid;gap:8px;box-sizing:border-box"><div style="display:flex;align-items:center;gap:6px;font-weight:bold;font-size:13px">' + componentIcon(role) + '<span>' + escapeDemo(title) + '</span></div><div style="display:flex;align-items:center;flex-wrap:wrap;gap:5px">' + controls + (state ? '<span style="margin-left:auto;font-size:12px;background:#444;color:#fff;font-weight:700;border-radius:4px;padding:5px 8px;line-height:normal">' + escapeDemo(state) + '</span>' : '') + '</div>' + content + '</section>'
}
export const demoPanelStyle = [{when: {}, style: {display: "grid", gap: "8px", width: "100%", minWidth: "0", alignContent: "start", boxSizing: "border-box"}}]
export function requireExecuted(response, action) {
    if (response?.outcome !== "executed" || response?.result?.outcome === "ignored" || response?.result?.outcome === "failed") {
        throw new Error(action + " rejected: " + (response?.context?.reason ?? response?.result?.context?.reason ?? response?.outcome ?? "missing response"))
    }
    return response.result
}
