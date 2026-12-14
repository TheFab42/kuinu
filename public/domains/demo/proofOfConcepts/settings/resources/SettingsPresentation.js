const settingsImages = Object.freeze({
    english: "settingsEnglish.png", japanese: "settingsJapanese.png",
    meat: "settingsMeat.png", veggie: "settingsVeggie.png", vegan: "settingsVegan.png",
    language: "settingsKuinu.png", kuinu1: "settingsKuinu1.png",
    kuinu2: "settingsKuinu2.png", kuinu3: "settingsKuinu3.png",
    nadira: "nadira.png", dania: "dania.png", kay: "kay.png", mika: "mika.png", monique: "monique.png", heart: "settingsHeart.png"
})

const workspaceNames = Object.freeze({
    ApplicationWorkspace: "Application",
    RestaurantWorkspace: "Restaurant",
    TokyoRestaurantWorkspace: "Tokyo restaurant"
})

export function renderSettingsSprite(name, width = 28) {
    const file = settingsImages[name]
    if (!file) throw new Error("SettingsPresentation | unknown image: " + name)
    const url = new URL("./" + file, import.meta.url).href
    return `<img alt="" aria-hidden="true" src="${url}" style="display:block;width:${width}px;height:${width}px;max-width:100%;object-fit:contain;flex-shrink:0">`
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
