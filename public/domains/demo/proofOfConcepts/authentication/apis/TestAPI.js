import { API } from "kuinu/API.js"

export class TestAPI extends API {

    static declaration = {
        semantics: {
            "purpose": "Exercise service calls and access-denied response rules",
            "description": "Defines POST services for pizza and test endpoints and routes a matching HTTP 401 response to AuthOrchestrator.",
            "concepts": [
                "kuinu.demo.proofOfConcepts.authentication:accessDeniedHandling",
                "kuinu.webPage.frameworkDocumentation:apiBoundary"
            ]
        },
        layer: "TestAPI",
        serviceContract: {
            getPizzaDenied: {parameters: {}},
            getPizza: {parameters: {}},
            getEmpty: {parameters: {id: {dataType: "string"}}},
            getApps: {parameters: {id: {dataType: "string"}}}
        },
        intentContract: {
            outbound: {accessDenied: {}}
        }
    }

    #api = this.defineAPI({
        layer: TestAPI.declaration.layer,
        serviceDefinition: () => this.#serviceDefinition
    })

    #serviceDefinition = {
        getPizzaDenied: {
            url: new URL("../../../pizzaFactory/apis/pizza.php", import.meta.url).href,
            method: "POST",
            parameters: {api: "demo_getPizzaDenied"},
            response: {
                format: "json",
                rules: [{
                    when: (result, context) => context.response.status === 401 && result?.[0] === "muh",
                    actions: [{
                        target: "kuinu.demo.proofOfConcepts.authentication.AuthOrchestrator",
                        instance: "unique",
                        action: "accessDenied",
                        args: {service: "getPizzaDenied"}
                    }]
                }]
            }
        },
        getPizza: {
            url: new URL("../../../pizzaFactory/apis/pizza.php", import.meta.url).href,
            method: "POST",
            parameters: {api: "demo_getPizza"},
            response: {format: "json"}
        },
        getEmpty: {
            url: new URL("./test.php", import.meta.url).href,
            method: "POST",
            parameters: {api: "demo_getEmpty"}
        },
        getApps: {
            url: new URL("./test.php", import.meta.url).href,
            method: "POST",
            parameters: {api: "demo_getApps"}
        }
    }
}
