import test from "node:test"
import assert from "node:assert/strict"
import {LayerDeclaration} from "../public/kuinuCore/LayerDeclaration.js"
import {Gate} from "../public/kuinuCore/Gate.js"
import {ModuleRegistry} from "../public/kuinuCore/ModuleRegistry.js"
import {InstanceLifecycle} from "../public/kuinuCore/InstanceLifecycle.js"

const apiModule = new URL("./fixtures/TypedAPIRegistration.mjs", import.meta.url).href

test("registered APIs omit normalized non-API contracts", async () => {
    const host = {id: "test-host"}
    const token = {}
    const gate = new Gate({
        parent: host,
        parentClass: "Kuinu",
        accessToken: token,
        accept: {connectRegistry2Kuinu: {localId: "registry", level: "instance"}}
    })
    host.accept = connection => gate.accept({accessToken: token, connection})

    const registry = new ModuleRegistry({kuinu: host, instanceLifecycle: new InstanceLifecycle()})
    const invoke = (functionname, args = {}) =>
        gate.invoke({entity: registry, service: "registry", functionname, args})
    const coreModel = {
        infrastructure: {}, orchestrators: {}, interactionComponents: {}, apis: {}, domains: {}
    }
    const applicationModel = {
        webPage: {
            infrastructure: {}, orchestrators: {}, interactionComponents: {}, apis: {},
            domains: {
                frameworkDocumentation: {
                    infrastructure: {}, orchestrators: {}, interactionComponents: {}, apis: {},
                    domains: {
                        playbooks: {
                            infrastructure: {}, orchestrators: {}, interactionComponents: {},
                            apis: {PizzaMenuAPI: {path: apiModule}}, domains: {}
                        }
                    }
                }
            }
        }
    }
    const previousFetch = globalThis.fetch
    globalThis.fetch = async url => ({
        ok: true,
        url: String(url),
        json: async () => String(url).includes("application") ? applicationModel : coreModel
    })

    try {
        await invoke("loadKuinuDomainModel", {path: "https://fixture.invalid/framework.json"})
        await assert.doesNotReject(() =>
            invoke("loadDomainModel", {path: "https://fixture.invalid/application.json"}))
    } finally {
        globalThis.fetch = previousFetch
    }
})

test("API declarations reject unsupported contracts before normalization", () => {
    const serviceContract = {getMenu: {parameters: {}, result: {dataType: "array"}}}
    const context = {entityType: "API", component: "PizzaMenuAPI", layer: "PizzaMenuAPI"}
    assert.doesNotThrow(() => LayerDeclaration.normalize({serviceContract, intentContract: {outbound: {}}}, context))
    assert.throws(() => LayerDeclaration.normalize({serviceContract, intentContract: {inbound: {receive: {}}}}, context), /unsupported property: inbound/)
    assert.throws(() => LayerDeclaration.normalize({serviceContract, settingsContract: {language: {dataType: "string"}}}, context), /unsupported property: settingsContract/)
})
