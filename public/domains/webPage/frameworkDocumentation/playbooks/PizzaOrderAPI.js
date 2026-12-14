import { API } from "kuinu/API.js"

export class PizzaOrderAPI extends API {
    static declaration = {
        // The class identity is the Domain Model's registered API type, not a
        // second protocol or service identity.
        identity: {
            id: "PizzaOrderAPI",
            name: "Pizza Order API",
            type: "API"
        },

        semantics: {
            purpose: "Retrieve pizza data from the configured service",
            description: "Owns external service invocation and response parsing, not the order workflow."
        },

        relations: {
            represents: ["kuinu.webPage.frameworkDocumentation:apiBoundary"]
        },

        layer: {
            // API operations are service contracts, not IC intents or a
            // business workflow state machine.
            // A service contract describes caller input and the successful
            // result shape. HTTP status remains a separate failure outcome.
            serviceContract: {
                getPizza: {parameters: {}, result: {dataType: "array"}}
            },
            intentContract: {outbound: {}}
        }
    }

    #api = this.defineAPI({
        layer: PizzaOrderAPI.declaration.identity.id,
        services: {
            getPizza: async ({execute}) => await execute({
                definition: {
                    // This endpoint is the existing pizza demo service.
                    url: new URL("../../../demo/pizzaFactory/apis/pizza.php", import.meta.url).href,
                    method: "POST",
                    parameters: {api: "demo_getPizza"},
                    response: {format: "json"}
                }
            })
        }
    })
}
