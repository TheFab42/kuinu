import { API } from "kuinu/API.js"

export class TestAPI extends API {
    #api = this.defineAPI({
        serviceDefinition: () => this.#serviceDefinition
    })

    #serviceDefinition = {
        getPizzaDenied: {
            url: new URL("./pizza.php", import.meta.url).href,
            method: "POST",
            inputArgs: {},
            parameters: {api: "demo_getPizzaDenied"},
            response: {
                format: "json",
                rules: [{
                    when: (result, context) => context.response.status === 401 && result?.[0] === "muh",
                    actions: [{
                        target: "kuinu.demo.AuthOrchestrator",
                        instance: "unique",
                        action: "accessDenied",
                        args: {service: "getPizzaDenied"}
                    }]
                }]
            }
        },
        getPizza: {
            url: new URL("./pizza.php", import.meta.url).href,
            method: "POST",
            inputArgs: {},
            parameters: {api: "demo_getPizza"},
            response: {format: "json"}
        },
        getEmpty: {
            url: new URL("./test.php", import.meta.url).href,
            method: "POST",
            inputArgs: {id: "string"},
            parameters: {api: "demo_getEmpty"}
        },
        getApps: {
            url: new URL("./test.php", import.meta.url).href,
            method: "POST",
            inputArgs: {id: "string"},
            parameters: {api: "demo_getApps"}
        }
    }
}
