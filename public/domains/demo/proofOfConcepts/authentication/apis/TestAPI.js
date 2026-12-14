import { API } from "kuinu/API.js"

export class TestAPI extends API {

    static declaration = {
        identity: {
            id: "TestAPI",
            name: "Test API",
            type: "API"
        },
        semantics: {
            "purpose": "Exercise service calls and access-denied response rules",
            "description": "Defines POST services for pizza and test endpoints and routes a matching HTTP 401 response to AuthOrchestrator.",
        },
        relations: {
            represents: [
                "kuinu.demo.proofOfConcepts.authentication:accessDeniedHandling",
                "kuinu.webPage.frameworkDocumentation:apiBoundary"
            ]
        },
        layer: {
            serviceContract: {
                getPizzaDenied: {parameters: {}, result: {dataType: "object"}},
                getPizza: {parameters: {}, result: {dataType: "object"}},
                getEmpty: {parameters: {id: {dataType: "string"}}, result: {dataType: "object"}},
                getApps: {parameters: {id: {dataType: "string"}}, result: {dataType: "object"}}
            },
            intentContract: {
                outbound: {accessDenied: {}}
            }
        }
    }

    #api = this.defineAPI({
        layer: TestAPI.declaration.identity.id,
        services: {
            getPizzaDenied: async ({inputArgs, execute}) => await execute({
                definition: this.#serviceDefinition.getPizzaDenied
            }),
            getPizza: async ({inputArgs, execute}) => await execute({
                definition: this.#serviceDefinition.getPizza
            }),
            getEmpty: async ({inputArgs, execute}) => await execute({
                definition: this.#serviceDefinition.getEmpty
            }),
            getApps: async ({inputArgs, execute}) => await execute({
                definition: this.#serviceDefinition.getApps
            })
        }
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
