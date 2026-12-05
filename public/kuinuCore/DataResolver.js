// -------------------------------------------------------------------------------------------------------------------------------------
//         KUINU v5 | Data Resolver
// -------------------------------------------------------------------------------------------------------------------------------------
//
//  Data Resolver:
//       - XXXXX
// 
// -------------------------------------------------------------------------------------------------------------------------------------



export class DataResolver {

    #model
    #parent

    #debug = false

    constructor({ parent, model}) {
        this.#parent = parent
        this.#model = model
    }

    async resolveOutputContract({
        attribute, 
        type,
        contractFulfillment, 
    }) {

        let value

        if (this.#debug) {console.log(`🧭 [${this.#parent.id}] data resolver | resolving output contract for attribute '${attribute}', type '${type}'`)}
        const fuilfiledContract = await contractFulfillment({attribute: attribute, type: type})

        if (type === 'binding') {
            value = fuilfiledContract()
        }

        if (type === 'value') {
            value = fuilfiledContract
        }
        
        if (type === 'callback') {
            value = fuilfiledContract
        }        

        return value
    }

    async resolveInputContract({attribute, contractFulfillment, model, interactionComponent, layer, resolveModel}) {
        //console.log("Resolve:", attribute, interactionComponent, model)
        // NADIRA — LAYER MIGRATION: the caller selects the model; the constructor model remains the default for existing callers.
        const activeModel = model ?? this.#model
        const entry = activeModel?.[attribute]
        if (!entry) {
            throw new Error(`[${this.#parent.id}] data resolver | Attribute '${attribute}' is not in data model`)
        }
        if (this.#debug) {console.log(`🧭 [${this.#parent.id}] data resolver | resolve: '${attribute}'`)}

        for (const method of entry.resolve ?? []) {

            let value
            // console.log(`[${this.#parent.id}] data resolver | method:`, method)
            switch (method.method) {
                case "binding":
                    const binding = await contractFulfillment({
                        type: method.method,
                        name: method.source,
                        layer: layer
                    })
                    value = await binding() // resolve
                    break

                case "derive":
                    const baseValue = await this.resolveInputContract({
                        attribute: method.source, 
                        contractFulfillment: contractFulfillment,
                        // NADIRA — LAYER MIGRATION: derive within the declaring layer unless explicitly targeting another layer.
                        model: method.layer === undefined ? activeModel : resolveModel(method.layer),
                        layer: method.layer ?? layer,
                        resolveModel: resolveModel,
                        interactionComponent: interactionComponent
                    })
                    //console.log(method)
                    value = method.modifier(baseValue)
                    break

                case "value":
                    value = await contractFulfillment({
                        type: method.method,
                        name: method.source,
                        layer: layer
                    })
                    break

                case "callback":
                    //console.warn(contractFulfillment())
                    value = async ()=> await contractFulfillment({
                        type: method.method,
                        name: method.source,
                        layer: layer
                    })
                    //console.error(value)
                    break                    
            }

            if (this.#debug) {
                const debugValue = (typeof(value) === 'function') ? '<function>' : value
                console.log(`[${this.#parent.id}] data resolver | resolving '${attribute}'. result:`, value)
            }
            if (value !== undefined) {
                //console.log(value)
                this.#verifyType(attribute, value, entry.dataType)
                return value
            }
        }

        return entry.default
    }

    #verifyType(attribute, value, expected) {
/*         if (typeof value !== expected) {
            throw new TypeError(
                `${attribute}: expected '${expected}', got '${typeof value}'`
            )
        } */
    }
}