export class PizzaMenuAPI {
    static type = "API"

    static declaration = {
        identity: {
            id: "PizzaMenuAPI",
            name: "Pizza Menu API",
            type: "API"
        },
        layer: {
            serviceContract: {
                getMenu: {parameters: {}, result: {dataType: "array"}}
            },
            intentContract: {outbound: {}}
        }
    }
}
