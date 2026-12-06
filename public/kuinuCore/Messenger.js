// -------------------------------------------------------------------------------------------------------------------------------------------
//         KUINU v5 | Pub/Sub Messenger
// -------------------------------------------------------------------------------------------------------------------------------------------
//
//  Messenger:
//  -   handles intent-based communication between entities (orchestrators, FabElements, Workspaces)
//  -   each entity has a messenger instance, which holds the subscriptions for that entity
//  -   when emitting an intent, the messenger checks all subscriptions and forwards the intent to the entities with matching intent types
//
// -------------------------------------------------------------------------------------------------------------------------------------------

import { Gate } from "./Gate.js"

export class Messenger {

    // ------------------------------------------------------------------------------------------
    //          Public API
    // ------------------------------------------------------------------------------------------  


    //async emitIntent({sender, recipient, intent}) {return await this.#emitIntent({sender, recipient, intent, token})}



    // ------------------------------------------------------------------------------------------
    //          Base attributes
    // ------------------------------------------------------------------------------------------    

    //#subscriptions = {}
    #kuinu
    #masterToken
    #resolveTargets
    #registry = new WeakMap
    #subscriptions = new WeakMap
    #debug = true

    #gate 
    #gateToken = {}

    // ------------------------------------------------------------------------------------------
    //          Constructor & internal functions
    // ------------------------------------------------------------------------------------------    

    get #kuinuToken() {
        const token = this.#registry.get(this.#kuinu).token
        return token
    }

    constructor({kuinu, masterToken, intentHandler, intentContract, resolveTargets}) {
        this.#kuinu = kuinu
        this.#masterToken = masterToken
        this.#resolveTargets = resolveTargets
        this.#registry.set(kuinu, {
            token: masterToken,
            subscribers: new WeakMap(),
            intentHandler: intentHandler,
            intentContract: intentContract
        })         

        this.#gate = new Gate({
            parent: this,
            parentClass: "Messenger",
            accessToken: this.#gateToken,
            expose: {
                'connectMessenger2Kuinu': {
                    access: async ()=>{return this.#access()},
                },
            },
            accept: {
                'connectKuinu2Messenger': {localId: 'connectKuinu', level: 'instance'},
            }, 
        })
        this.#gate.expose({entity: kuinu, exposeSelf: ()=>{return this}, service: 'connectMessenger2Kuinu', accessToken: this.#gateToken})     
    }

    async #executeActions({sender, token, masterToken, sequence, sourceLayer}) {
        const senderEntry = this.#registry.get(sender)
        const trusted = masterToken !== undefined && masterToken === this.#masterToken
        if (!trusted && (!senderEntry || senderEntry.token !== token)) throw new Error("Messenger | invalid sender")
        const {execution = "sequential", actions} = Array.isArray(sequence) ? {actions: sequence} : sequence
        if (!Array.isArray(actions) || !["sequential", "parallel"].includes(execution)) throw new Error("Messenger | invalid sequence")
        const execute = async ({target, instance = "unique", action, args = {}, targetLayer}) => {
            if (typeof action !== "string" || !action) throw new Error("Messenger | invalid action")
            if (!trusted) {
                const contract = senderEntry.intentContracts ? senderEntry.intentContracts[sourceLayer ?? senderEntry.defaultLayer] : senderEntry.intentContract
                if (!Object.hasOwn(contract?.outbound ?? {}, action)) throw new Error("Messenger | undeclared outbound action: " + action)
            }
            const recipients = await this.#resolveTargets({sender, target, instance})
            const results = []
            for (const recipient of recipients) {
                const entry = this.#registry.get(recipient)
                const layer = targetLayer ?? entry?.defaultLayer
                const contract = entry?.intentContracts ? entry.intentContracts[layer] : entry?.intentContract
                if (!entry || entry.proxy || !Object.hasOwn(contract?.inbound ?? {}, action)) throw new Error("Messenger | undeclared inbound action: " + action)
                if (!(await this.#resolveTargets({sender, target, instance})).includes(recipient)) throw new Error("Messenger | target unavailable")
                results.push(await entry.receiveIntent({intent: action, args, async: true, strict: true, targetLayer: layer, sourceLayer}))
            }
            return instance === "all" ? results : results[0]
        }
        if (execution === "parallel") return Promise.all(actions.map(execute))
        const results = []
        for (const action of actions) results.push(await execute(action))
        return results
    }

    #muh(args) {
        console.log(args)
    }

    #access() {
        return {
            sendIntent: async (args)=>{return await this.#sendIntent(args)},
            executeActions: args => this.#executeActions(args),
            broadcast: async (args)=>{await this.#broadcast(args)},      
            register: async (args)=>{this.#register(args)},    
            subscribe: async (args)=>{this.#subscribe(args)},   
            setConnection: async (args)=>{this.#setConnection(args)},                  
        }
    }

    #register({token, entity, owner = entity.owner, intentContract, intentContracts, defaultLayer, receiveIntent, proxy = false, proxyId = ()=>{return null}}) {
        //console.warn("MUH", entity.id, typeof(intentContract))
        //console.warn(entity.id, intentHandler)
       // console.warn(`✉️ [messenger] register | [${level}][${entity.id}] is registered.`, intentContract)
        if (!entity || !token || !intentContract || !receiveIntent) {
            if (!entity) {console.error(`✉️ [messenger] register | CRITICAL ERROR: registering entity is missing`)}
            if (!token) {console.error(`✉️ [messenger] register | [${entity.id}] tries to register, however token is missing`)}
            if (!intentContract) {console.error(`✉️ [messenger] register | [${entity.id}] tries to register, however intentContract is missing`)}
            if (!receiveIntent) {console.error(`✉️ [messenger] register | [${entity.id}] tries to register, however receiveIntent is missing`)}
        }

        this.#registry.set(entity, {
            token: token,
            subscribers: new WeakMap(),
            intentContract: intentContract,
            intentContracts,
            defaultLayer,
            receiveIntent: receiveIntent,
            proxy: proxy,
            proxyId: proxyId,
            owner: owner
        })      
    }

    #setConnection({sender, recipient, mutual, masterToken}) {
        // allows the kuinu master to set default subscription at entity creation
        console.log(masterToken == this.#kuinuToken)
        if (masterToken === this.#kuinuToken) {
            this.#subscribe({
                subscriber: recipient,
                target: sender, 
                token: masterToken
            })
            if (mutual === true) {
                this.#subscribe({
                    subscriber: sender,
                    target: recipient, 
                    token: masterToken
                })                
            }
        }
        else {
            console.error(`✉️ [messenger] set connection | [${sender.id}] tried to set a connection, but an invalid master token was presented`)
        }


    }

    #subscribe({subscriber, target, token, mutual = false}) {
        if (!subscriber || !target || !token) {
            if (!subscriber) {console.error(`✉️ [messenger] subscribe | subscriber does not exist`)}           
            if (!target) {console.error(`✉️ [messenger] subscribe | target does not exist`)}
            if (!token) {console.error(`✉️ [messenger] subscribe | token not provided`)}                              
            return
        }
        else {
            const entityCheck = this.#registry.get(subscriber)
            const tokenCheck = (!!entityCheck && (entityCheck.token === token || this.#kuinuToken === token))    
            if (!entityCheck || !tokenCheck) {
                if (!entityCheck) {console.error(`✉️ [messenger] subscribe | subscriber is not registered`)}           
                if (!tokenCheck) {console.error(`✉️ [messenger] subscribe | invalid token`)}                           
                return
            }
            else {
                const targetRegisterEntry = this.#registry.get(target)
                if (!targetRegisterEntry) {
                    console.error(`✉️ [messenger] subscribe | subscriber [${target.id}] is not registered`)
                    return
                }
                targetRegisterEntry.subscribers.set(subscriber, {})
                //console.warn(subscriber.id, "subscribes to", target.id) 
                if (mutual === true) {
                    this.#subscribe({
                        subscriber: target,
                        target: subscriber,
                        token: this.#kuinuToken,
                        mutual: false
                })
                }
            }      
        }
    }

    async #sendIntent({sender, recipient, intent, intentType, token, async = true, sourceLayer, targetLayer}) {
        //console.warn("send intent!")
        if (!sender || !recipient || !intent || !intentType || !token) {
            if (!sender) {console.error(`✉️ [messenger] send intent | sender does not exist`)}           
            if (!recipient) {console.error(`✉️ [messenger] send intent | recipient does not exist`)}
            if (!intent) {console.error(`✉️ [messenger] send intent | intent not provided`)}  
            if (!intentType) {console.error(`✉️ [messenger] send intent | intentType not provided`)}  
            if (!token) {console.error(`✉️ [messenger] send intent | token not provided`)}                              
            return
        }
        const senderEntry = this.#registry.get(sender)
        const recipientEntry = this.#registry.get(recipient)
        const tokenCheck = (!!senderEntry && senderEntry.token === token)
        //console.log(senderEntry, tokenCheck)
        if (senderEntry && tokenCheck) {
            const subscriberCheck = senderEntry.subscribers.get(recipient)
            //console.log(this.#registry, senderEntry.subscribers)
            //console.log(subscriberCheck, recipientEntry)
            if (!subscriberCheck || !recipientEntry) {
/*                 console.warn(sender.id, recipient.id, recipient, 
                    senderEntry, this.#registry.get(recipient)
                ) */
                console.error(`✉️ [messenger] send intent | [${sender.id}] tried to send an intent to [${recipient.id}], however the recipient is not registered as subscriber.`)
            }
            else {
                //console.warn(sender.id, recipient.id, recipientEntry.intentContract)
                const recipientHandler = recipientEntry.intentHandler
                // NADIRA — LAYER MIGRATION: subscriptions remain entity-level; contracts are selected by layer.
                const resolvedTargetLayer = targetLayer ?? recipientEntry.defaultLayer
                const resolvedSourceLayer = sourceLayer ?? senderEntry.defaultLayer
                const recpientContract = recipientEntry.intentContracts ? recipientEntry.intentContracts[resolvedTargetLayer] : (targetLayer === undefined ? recipientEntry.intentContract : undefined)
                const senderHandler = senderEntry.intentHandler
                const senderContract = senderEntry.intentContracts ? senderEntry.intentContracts[resolvedSourceLayer] : (sourceLayer === undefined ? senderEntry.intentContract : undefined)
                if (!senderContract || !recpientContract) {
                    console.error('Messenger: unknown source or target layer', resolvedSourceLayer, resolvedTargetLayer)
                    return
                }
                //console.log(recipientEntry)

                
                if (this.#debug) {console.log(`✉️ [messenger] send intent | [${sender.id}] sends intent to [${recipient.id}]`)}
                //console.log(sender.id, senderContract)
                if (!senderContract.outbound?.[intentType] && !senderEntry.proxy) {
                    console.error(`✉️ [messenger] send intent | [${sender.id}] tried to send an intent with the type ${intentType} to [${recipient.id}], however the intent is not defined in the outbound.`)
                    return
                }
                if (!recpientContract.inbound?.[intentType] && !recipientEntry.proxy) {
                    console.error(`✉️ [messenger] send intent | [${sender.id}] tried to send an intent with the type ${intentType} to [${recipient.id}], however the intent is not defined in the recipient's inbound.`)
                    return
                }
                
/*                 for (let key in intent) {
                    if (!senderContract.outbound[intentType]?.[key]) {
                        console.warn(`✉️ [messenger] send intent | [${sender.id}] sends an intent of type '${intentType}' to [${recipient.id}], with the content: key='${key}', value='${intent[key]}'. However, this key is not defined in the outbound.`)
                    }
                } */
                //console.warn(intentType, recipientEntry)

/*                 const endRecipient = recipientEntry.proxy ? this.#registry.get(recipientEntry.owner) : recipientEntry
                const id = recipientEntry.proxy ? recipientEntry.proxyId(sender).id : sender.id // id mapping in case recipient is proxy / collection */

                const endRecipient = recipientEntry
                //console.log(sender, recipientEntry)
                const id = recipientEntry.proxy ? recipientEntry.proxyId(sender)?.id : sender.id // id mapping in case recipient is proxy / collection
                if (recipientEntry.proxy) {
                    console.error(intent, id, intentType, async)
                    //await endRecipient.receiveIntent({intent: 'intent2owner', args: intent, id: id})
                    if (async) {await endRecipient.receiveIntent({
                        intent: 'intent2owner', 
                        args: {id: id, intent: intentType, args: intent},
                        async: async,
                        sourceLayer: resolvedSourceLayer,
                        targetLayer: resolvedTargetLayer
                    })}
                    if (!async) {endRecipient.receiveIntent({
                        intent: 'intent2owner', 
                        args: {id: id, intent: intentType, args: intent},
                        async: async,
                        sourceLayer: resolvedSourceLayer,
                        targetLayer: resolvedTargetLayer
                    })}
                }
                else {
                    //await endRecipient.receiveIntent({intent: intentType, args: intent, id: id})
                    if (async) {await endRecipient.receiveIntent({
                        intent: intentType, 
                        args: intent,
                        async: async,
                        sourceLayer: resolvedSourceLayer,
                        targetLayer: resolvedTargetLayer
                    })}
                    if (!async) {endRecipient.receiveIntent({
                        intent: intentType, 
                        args: intent,
                        async: async,
                        sourceLayer: resolvedSourceLayer,
                        targetLayer: resolvedTargetLayer
                    })}
                }

                //console.log(recpientContract.inbound[intentType])
            }
        }
        else {
            if (!senderEntry) {console.error(`✉️ [messenger] send intent | the sender is not registered`)} 
            if (!tokenCheck) {console.error(`✉️ [messenger] send intent | the provided token is not valid`)}   
        }
        return true
    }

    #broadcast(args) {
        console.log(args)
    }            

    #debugLog(type, msg) {
        if (this.#debug) {
            console[type](msg)
        }
    }

/* 
    async #emitIntent({sender, recipient, intent, token}) { 
        console.log(`💬 [Messenger] intent from [${sender.id}] to [${recipient.id}], type "${intent.type}"`, intent)
        if (sender && recipient && intent && token) {
                if (!this.#subscriptions[sender.id]) {
                    console.error(`▶️ Messenger [${sender.id}] tries to send a message but isn't registered as sender in the Messenger`)
                }
                if (!this.#subscriptions[recipient.id]) {
                    console.error(`▶️ Messenger [${sender.id}] tries to send a message to ${recipient.id}, but the recipient is not registered in the Messenger`)
                }                
                //console.log(this.#subscriptions, sender.id)
                if (token === this.#subscriptions[sender.id].token) {
                    if (recipient) {
                            //console.log("sending", sender.id, recipient.id, intent, token, this.#subscriptions)
                            //console.log(this.#subscriptions, recipient.id, this.#subscriptions[recipient.id].intentHandler)
                            return await this.#subscriptions[recipient.id].intentHandler({sender: sender, intent: intent, token: token})
                    }
                    else {
                        let recipientList = {}
                        for (let myReceiverName in this.#subscriptions) {
                            const myAddReceiver = this.#subscriptions[myReceiverName]
                            //console.log(myReceiverName)
                            if ((myAddReceiver.intentTypes.indexOf(intent.type) >= 0 || myAddReceiver.intentTypes.indexOf("*") >= 0) && (!intent.recipientClasses || intent.recipientClasses.indexOf(myAddReceiver.type) >= 0 )) {
                                recipientList[myReceiverName] = myAddReceiver
                                //console.error(myAddReceiver)
                                //myAddReceiver.entity.handleIntentInternal(intent)
                            }
                        }    
                        //console.warn(this.parent.id, "emit intent:", intent)
                    }            
                }   
                else {
                    console.error(`▶️ Messenger [${sender.id}] tried to send a message to [${recipient.id}] but didn't present the right token`)
                }
        }
        else {
            console.error(`▶️ Messenger [${sender.id}] tried to send a message, but mandatory parameters are missing`, sender, recipient, intent, token)
        }





    }    */



}