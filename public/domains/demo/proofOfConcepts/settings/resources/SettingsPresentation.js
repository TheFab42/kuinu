const spriteUrl = new URL("./kuinuSettingsSprites.jpg", import.meta.url).href

const spriteCells = Object.freeze({
    english: [0, 0],
    japanese: [1, 0],
    meat: [2, 0],
    veggie: [3, 0],
    vegan: [0, 1],
    language: [1, 1],
    nadira: [2, 1],
    heart: [3, 1]
})

const workspaceNames = Object.freeze({
    ApplicationWorkspace: "Application",
    RestaurantWorkspace: "Restaurant",
    TokyoRestaurantWorkspace: "Tokyo restaurant"
})

export function renderSettingsSprite(name, width = 28) {
    const cell = spriteCells[name]
    if (!cell) throw new Error("SettingsPresentation | unknown sprite: " + name)

    const [column, row] = cell
    const height = Math.round(width * 4 / 3)
    const x = column * 100 / 3
    const y = row * 100
    return `<span aria-hidden="true" style="display:inline-block;flex:0 0 ${width}px;width:${width}px;height:${height}px;background-image:url('${spriteUrl}');background-size:400% 200%;background-position:${x}% ${y}%;background-repeat:no-repeat"></span>`
}

export function settingOrigin(name, context, language = "en") {
    const source = context.provenance?.[name]
    if (!source) return language === "ja" ? "未設定" : "Not set"

    const local = Object.hasOwn(context.local ?? {}, name)
    const scope = language === "ja"
        ? local ? "ローカル" : "継承"
        : local ? "Local" : "Inherited"
    const workspace = workspaceNames[source] ?? source
    return `${scope} · ${workspace}`
}

export function escapeSettingsText(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character])
}
