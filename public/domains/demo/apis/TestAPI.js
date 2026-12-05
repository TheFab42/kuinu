import { API } from "../../../kuinuCore/API.js"

export class TestAPI extends API {


    #api = this.defineAPI({
        serviceDefinition: ()=>{return this.#serviceDefinition}
    })    

    #serviceDefinition = {
        getApps: {
            url: "../domains/apps/APIs/apps.php", method: "POST",
            inputArgs: {
                id: 'string'
            },
            parameters: {
                api: "apps_getForId",
                sessionId: 'mySession',
                appId: "apps",             
            }
        },
        getTestfile: {
            url: "testFile.json", method: "POST",
            inputArgs: {
                id: 'string'
            },
            parameters: {
                api: "apps_getForId",
                sessionId: 'mySession',
                appId: "apps",             
            }
        },        
    }


    onInitialization() {
        this.registerApi("AuthenticationAPI", AuthenticationAPI)
    }
    
    // old way of calling the API

    async apps_getForId(id) {
        const mySession = await this.apis["AuthenticationAPI"].getSession() // this I want to get rid of
        // -> store & retrieve the session key in the URL?
        let parameters = {}
        parameters.api = "apps_getForId";
        parameters.sessionId = mySession
        parameters.appId = "apps";
        parameters.id = id;     
        const myData = await this.request(parameters)
        return myData
    }

    async apps_getForSession() {
        const mySession = await this.apis["AuthenticationAPI"].getSession()
        let parameters = {}
        parameters.api = "apps_getForSession";
        parameters.sessionId = mySession
        parameters.appId = "apps";  
        const myData = await this.request(parameters)
        return myData
    }    

    async apps_get() {
        const mySession = await this.apis["AuthenticationAPI"].getSession()
        let parameters = {}
        parameters.api = "apps_get";
        parameters.sessionId = mySession;
        parameters.appId = "apps"; 
        const myData = await this.request(parameters)
        return myData
    }       

    async app_get(id) {
        const mySession = await this.apis["AuthenticationAPI"].getSession()
        let parameters = {}
        parameters.api = "app_get";
        parameters.sessionId = mySession
        parameters.appId = "apps";  
        parameters.id = id;  
        const myData = await this.request(parameters)
        return myData
    }      

}


    
