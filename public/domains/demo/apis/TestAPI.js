import { API } from "kuinu/API.js"

export class TestAPI extends API {
    #api = this.defineAPI({
        serviceDefinition: () => this.#serviceDefinition
    })

    #serviceDefinition = {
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
