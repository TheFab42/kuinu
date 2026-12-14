// FabElement is the current rendering primitive, not an application behavior
// role. Its parent controls structural placement and outer-shell styling.
export const pizzaPriceElement = {
    parent: "pizzaCard",
    className: "FabElement",
    parameters: {
        tag: "span",
        innerHTML: async () => "€12.50"
    },
    style: [
        {when: {breakpoint: "screen"}, style: {
            display: "block",
            fontSize: "1.1rem",
            fontWeight: "700",
            color: "#252923"
        }},
        {when: {breakpoint: "mobile"}, style: {
            display: "block",
            fontSize: "1rem",
            color: "#252923"
        }}
    ]
}
