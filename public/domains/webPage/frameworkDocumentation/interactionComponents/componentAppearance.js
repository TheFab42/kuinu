export const componentAppearance = Object.freeze({
    "orchestrator": {
        "color": "#F4EFE4",
        "icon": "<rect x=\"9\" y=\"2\" width=\"6\" height=\"6\" rx=\"1\"/><rect x=\"2\" y=\"16\" width=\"6\" height=\"6\" rx=\"1\"/><rect x=\"16\" y=\"16\" width=\"6\" height=\"6\" rx=\"1\"/><path d=\"M12 8v4H5v4m7-4h7v4\"/>"
    },
    "interactionComponent": {
        "color": "#E7F0F8",
        "icon": "<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><path d=\"M3 9h18M9 9v12\"/>"
    },
    "workspace": {
        "color": "#E4EDE4",
        "icon": "<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><path d=\"M3 8h18M10 8v13M10 15h11\"/>"
    },
    "api": {
        "color": "#F5E2D8",
        "icon": "<path d=\"M9 3v5m6-5v5M7 8h10v4a5 5 0 0 1-10 0zM12 17v4\"/>"
    },
    "aiAgent": {
        "color": "#EAE3F3",
        "icon": "<path d=\"M12 5a4 4 0 0 0-7 3 4 4 0 0 0-1 7 4 4 0 0 0 8 3V5zm0 0a4 4 0 0 1 7 3 4 4 0 0 1 1 7 4 4 0 0 1-8 3M5 8l3 2m11-2-3 2M4 15l4-1m12 1-4-1\"/>"
    },
    "collection": {
        "color": "#DDEDEA",
        "icon": "<path d=\"m12 3 10 5-10 5L2 8zm-10 9 10 5 10-5M2 16l10 5 10-5\"/>"
    },
    "fabElement": {
        "color": "#F0E5E9",
        "icon": "<path d=\"m12 3 9 5v8l-9 5-9-5V8zm0 9 9-4m-9 4L3 8m9 4v9\"/>"
    },
    "widgets": {
        "color": "#E7F0F8",
        "icon": "<path d=\"m12 2 4 4-4 4-4-4zm-6 6 4 4-4 4-4-4zm12 0 4 4-4 4-4-4zm-6 6 4 4-4 4-4-4z\"/>"
    },
    "domainModel": {
        "color": "#E5E3EE",
        "icon": "<path d=\"m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6zM8 12l3 3 5-6\"/>"
    },
    "kuinuProtocol": {
        "color": "#E5E5E5",
        "icon": "<path d=\"m8 6-6 6 6 6m8-12 6 6-6 6M14 4l-4 16\"/>"
    },
    "overview": {
        "color": "#E4EDE4",
        "icon": "<rect x=\"3\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"14\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/>"
    },
    "agenticInteraction": {
        "color": "#EAE3F3",
        "icon": "<path d=\"M12 5a4 4 0 0 0-7 3 4 4 0 0 0-1 7 4 4 0 0 0 8 3V5zm0 0a4 4 0 0 1 7 3 4 4 0 0 1 1 7 4 4 0 0 1-8 3M5 8l3 2m11-2-3 2\"/>"
    },
    "knowledgeModel": {
        "color": "#DDEDEA",
        "icon": "<circle cx=\"12\" cy=\"5\" r=\"3\"/><circle cx=\"5\" cy=\"18\" r=\"3\"/><circle cx=\"19\" cy=\"18\" r=\"3\"/><path d=\"m10 8-4 7m8-7 4 7M8 18h8\"/>"
    },
    "backendImplementation": {
        "color": "#F5E2D8",
        "icon": "<rect x=\"3\" y=\"3\" width=\"18\" height=\"7\" rx=\"2\"/><rect x=\"3\" y=\"14\" width=\"18\" height=\"7\" rx=\"2\"/><path d=\"M7 6.5h.1M7 17.5h.1M11 6.5h6m-6 11h6\"/>"
    },
    "trustBoundaries": {
        "color": "#E5E3EE",
        "icon": "<path d=\"m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6zM8 12l3 3 5-6\"/>"
    },
    "principlesProtocol": {
        "color": "#E5E5E5",
        "icon": "<path d=\"m8 6-6 6 6 6m8-12 6 6-6 6M14 4l-4 16\"/>"
    },
    "engineeringApproach": {
        "color": "#F4EFE4",
        "icon": "<rect x=\"3\" y=\"3\" width=\"7\" height=\"6\" rx=\"1\"/><rect x=\"14\" y=\"15\" width=\"7\" height=\"6\" rx=\"1\"/><path d=\"M10 6h7v9M6 9v9h8\"/>"
    },
    "kpa": {
        "color": "#E7F0F8",
        "icon": "<path d=\"M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5\"/><circle cx=\"11\" cy=\"11\" r=\"4\"/><path d=\"m14 14 4 4\"/>"
    }
})

export function componentIcon(id) {
    const appearance = componentAppearance[id]
    if (!appearance) return ''
    return '<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + appearance.icon + '</svg>'
}
