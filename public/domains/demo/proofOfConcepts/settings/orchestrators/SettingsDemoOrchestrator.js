import { Orchestrator } from "kuinu/Orchestrator.js"

export class SettingsDemoOrchestrator extends Orchestrator {
    static declaration = {
        identity: {
            id: "SettingsDemoOrchestrator",
            name: "Settings Demo Orchestrator",
            type: "Orchestrator"
        },
        semantics: {
            purpose: "Coordinate a nested contextual-settings demonstration",
            description: "Owns the settings workspaces and interaction components while the framework resolves effective settings."
        },
        layer: {
            dataContract: {input: {value: {}, binding: {}, callback: {}}, output: {value: {}, binding: {}, callback: {}}},
            settingsContract: {},
            intentContract: {
                inbound: {
                    activate: {parameters: {embedded: {dataType: "boolean", optional: true}}},
                    deactivate: {},
                    setPresentationContext: {parameters: {context: {dataType: "string"}}},
                    languageSelected: {parameters: {language: {dataType: "string", enum: ["en", "ja"]}}},
                    foodPreferenceSelected: {parameters: {foodPreference: {dataType: "string", enum: ["Meat", "Veggie", "Vegan"]}}},
                    waitressSelected: {parameters: {favoriteWaitress: {dataType: "string", enum: ["Nadira", "Dania", "Kay", "Mika", "Monique"]}}},
                    tokyoLanguageOverride: {parameters: {enabled: {dataType: "boolean"}}}
                },
                outbound: {
                    activate: {parameters: {embedded: {dataType: "boolean", optional: true}}},
                    deactivate: {},
                    settingsChanged: {}
                }
            },
            composition: {
                applicationWorkspace: {entity: "Workspace", cardinality: "1"},
                restaurantWorkspace: {entity: "Workspace", cardinality: "1"},
                tokyoWorkspace: {entity: "Workspace", cardinality: "1"},
                languageSettings: {entity: "LanguageSettingsIC", cardinality: "1"},
                foodPreference: {entity: "FoodPreferenceIC", cardinality: "1"},
                menuProposal: {entity: "MenuProposalIC", cardinality: "1"}
            },
            presentation: {},
            subscriptions: {
                languageEvents: {target: {composition: "languageSettings"}, scope: "instance", direction: "inbound", intents: ["languageSelected"]},
                foodEvents: {target: {composition: "foodPreference"}, scope: "instance", direction: "inbound", intents: ["foodPreferenceSelected"]},
                menuEvents: {target: {composition: "menuProposal"}, scope: "instance", direction: "inbound", intents: ["tokyoLanguageOverride", "waitressSelected"]},
                languageSettingsRefresh: {target: {composition: "languageSettings"}, scope: "instance", direction: "outbound", intents: ["settingsChanged"]},
                foodPreferenceSettingsRefresh: {target: {composition: "foodPreference"}, scope: "instance", direction: "outbound", intents: ["settingsChanged"]},
                menuProposalSettingsRefresh: {target: {composition: "menuProposal"}, scope: "instance", direction: "outbound", intents: ["settingsChanged"]}
            },
            intentMapping: {
                inbound: {
                    activate: [{action: "activate"}],
                    deactivate: [{action: "deactivate"}],
                    setPresentationContext: [{action: "setPresentationContext"}],
                    languageSelected: [{action: "languageSelected"}],
                    foodPreferenceSelected: [{action: "foodPreferenceSelected"}],
                    waitressSelected: [{action: "waitressSelected"}],
                    tokyoLanguageOverride: [{action: "tokyoLanguageOverride"}]
                }
            },
            dataModel: {},
            stateMachine: {
                defaultState: "Instantiated",
                rules: {
                    Instantiated: {
                        definition: {id: 0, priority: 0},
                        actions: {
                            activate: {interState: "Active", target: "Active", action: "activate"},
                            setPresentationContext: {action: "setPresentationContext"}
                        }
                    },
                    Active: {
                        definition: {id: 1, priority: 0},
                        actions: {
                            activate: {action: "activate"},
                            deactivate: {interState: "Instantiated", target: "Instantiated", action: "deactivate"},
                            setPresentationContext: {action: "setPresentationContext"},
                            languageSelected: {action: "languageSelected"},
                            foodPreferenceSelected: {action: "foodPreferenceSelected"},
                            waitressSelected: {action: "waitressSelected"},
                            tokyoLanguageOverride: {action: "tokyoLanguageOverride"}
                        }
                    }
                }
            }
        }
    }

    #applicationWorkspace
    #restaurantWorkspace
    #tokyoWorkspace
    #languageSettings
    #foodPreference
    #menuProposal
    #presentationContext = "DemosEmbeddedWorkspace"

    #orchestrator = this.defineOrchestrator({
        layer: SettingsDemoOrchestrator.declaration.identity.id,
        actions: {
            activate: async ({embedded = false, context} = {}) => {
                if (context) this.#presentationContext = context
                if (embedded) this.#presentationContext = "DemosEmbeddedWorkspace"
                await this.#ensureDemo()
                await this.#orchestrator.requestPresentation({
                    targetWorkspace: this.#presentationContext,
                    claims: [{id: "ApplicationWorkspace", slot: "main", action: "present", policy: "replace", priority: 0}]
                })
                return {outcome: "executed", context: {presentationContext: this.#presentationContext}}
            },
            deactivate: async () => {
                if (this.#applicationWorkspace) {
                    await this.#orchestrator.requestPresentation({
                        targetWorkspace: this.#presentationContext,
                        claims: [{id: "ApplicationWorkspace", action: "withdraw"}]
                    })
                }
                return {outcome: "executed", context: {}}
            },
            setPresentationContext: async ({context}) => {
                if (typeof context === "string") this.#presentationContext = context
                return {outcome: "executed", context: {presentationContext: this.#presentationContext}}
            },
            languageSelected: async ({language}) => {
                if (!["en", "ja"].includes(language)) return {outcome: "ignored", context: {reason: "invalidLanguage"}}
                await this.#orchestrator.updateWorkspaceSettings({targetWorkspace: this.#applicationWorkspace, settings: {language}})
                await this.#refreshSettingsConsumers("language")
                return {outcome: "executed", context: {language}}
            },
            foodPreferenceSelected: async ({foodPreference}) => {
                if (!["Meat", "Veggie", "Vegan"].includes(foodPreference)) return {outcome: "ignored", context: {reason: "invalidFoodPreference"}}
                await this.#orchestrator.updateWorkspaceSettings({targetWorkspace: this.#restaurantWorkspace, settings: {foodPreference}})
                await this.#refreshSettingsConsumers("foodPreference")
                return {outcome: "executed", context: {foodPreference}}
            },
            waitressSelected: async ({favoriteWaitress}) => {
                if (!["Nadira", "Dania", "Kay", "Mika", "Monique"].includes(favoriteWaitress)) return {outcome: "ignored", context: {reason: "invalidWaitress"}}
                await this.#orchestrator.updateWorkspaceSettings({targetWorkspace: this.#tokyoWorkspace, settings: {favoriteWaitress}})
                await this.#refreshSettingsConsumers("override")
                return {outcome: "executed", context: {favoriteWaitress}}
            },
            tokyoLanguageOverride: async ({enabled}) => {
                if (typeof enabled !== "boolean") return {outcome: "ignored", context: {reason: "invalidOverride"}}
                if (enabled) {
                    await this.#orchestrator.updateWorkspaceSettings({targetWorkspace: this.#tokyoWorkspace, settings: {language: "ja"}})
                } else {
                    await this.#orchestrator.removeWorkspaceSettings({targetWorkspace: this.#tokyoWorkspace, names: ["language"]})
                }
                await this.#refreshSettingsConsumers("override")
                return {outcome: "executed", context: {enabled}}
            }
        }
    })

    async #ensureDemo() {
        if (this.#applicationWorkspace) return

        this.#applicationWorkspace = await this.#orchestrator.instantiate({
            component: "applicationWorkspace",
            id: "ApplicationWorkspace",
            contract: {
                settings: {language: "en"},
                settingsContract: {
                    language: {dataType: "string", enum: ["en", "ja"]},
                    foodPreference: {dataType: "string", enum: ["Meat", "Veggie", "Vegan"]},
                    favoriteWaitress: {dataType: "string", enum: ["Nadira", "Dania", "Kay", "Mika", "Monique"]}
                },
                slots: {
                    language: {gridArea: "language", capacity: 1},
                    restaurant: {gridArea: "restaurant", capacity: 1}
                },
                style: this.#workspaceStyle("language restaurant")
            }
        })
        this.#restaurantWorkspace = await this.#orchestrator.instantiate({
            component: "restaurantWorkspace",
            id: "RestaurantWorkspace",
            contract: {
                underlyingWorkspace: this.#applicationWorkspace,
                settings: {foodPreference: "Meat"},
                settingsContract: {
                    language: {dataType: "string", enum: ["en", "ja"]},
                    foodPreference: {dataType: "string", enum: ["Meat", "Veggie", "Vegan"]},
                    favoriteWaitress: {dataType: "string", enum: ["Nadira", "Dania", "Kay", "Mika", "Monique"]}
                },
                slots: {
                    food: {gridArea: "food", capacity: 1},
                    tokyo: {gridArea: "tokyo", capacity: 1}
                },
                style: this.#workspaceStyle("food tokyo")
            }
        })
        this.#tokyoWorkspace = await this.#orchestrator.instantiate({
            component: "tokyoWorkspace",
            id: "TokyoRestaurantWorkspace",
            contract: {
                underlyingWorkspace: this.#restaurantWorkspace,
                settings: {language: "ja", favoriteWaitress: "Nadira"},
                settingsContract: {
                    language: {dataType: "string", enum: ["en", "ja"]},
                    foodPreference: {dataType: "string", enum: ["Meat", "Veggie", "Vegan"]},
                    favoriteWaitress: {dataType: "string", enum: ["Nadira", "Dania", "Kay", "Mika", "Monique"]}
                },
                slots: {menu: {gridArea: "menu", capacity: 1}},
                style: this.#workspaceStyle("menu")
            }
        })

        this.#languageSettings = await this.#orchestrator.instantiate({
            component: "languageSettings",
            id: "LanguageSettingsIC",
            contract: {value: {}, binding: {}, callback: {}}
        })
        this.#foodPreference = await this.#orchestrator.instantiate({
            component: "foodPreference",
            id: "FoodPreferenceIC",
            contract: {value: {}, binding: {}, callback: {}}
        })
        this.#menuProposal = await this.#orchestrator.instantiate({
            component: "menuProposal",
            id: "MenuProposalIC",
            contract: {value: {}, binding: {}, callback: {}}
        })

        await this.#orchestrator.requestPresentation({
            targetWorkspace: "ApplicationWorkspace",
            claims: [{id: "RestaurantWorkspace", slot: "restaurant", action: "present", policy: "replace", priority: 0}]
        })
        await this.#orchestrator.requestPresentation({
            targetWorkspace: "RestaurantWorkspace",
            claims: [{id: "TokyoRestaurantWorkspace", slot: "tokyo", action: "present", policy: "replace", priority: 0}]
        })
        await this.#orchestrator.requestPresentation({
            targetWorkspace: "ApplicationWorkspace",
            claims: [{id: "LanguageSettingsIC", slot: "language", action: "present", policy: "replace", priority: 0}]
        })
        await this.#orchestrator.requestPresentation({
            targetWorkspace: "RestaurantWorkspace",
            claims: [{id: "FoodPreferenceIC", slot: "food", action: "present", policy: "replace", priority: 0}]
        })
        await this.#orchestrator.requestPresentation({
            targetWorkspace: "TokyoRestaurantWorkspace",
            claims: [{id: "MenuProposalIC", slot: "menu", action: "present", policy: "replace", priority: 0}]
        })
    }

    async #refreshSettingsConsumers(kind) {
        const recipients = {
            language: [
                [this.#languageSettings, "LanguageSettingsIC"],
                [this.#foodPreference, "FoodPreferenceIC"],
                [this.#menuProposal, "MenuProposalIC"]
            ],
            foodPreference: [
                [this.#foodPreference, "FoodPreferenceIC"],
                [this.#menuProposal, "MenuProposalIC"]
            ],
            override: [[this.#menuProposal, "MenuProposalIC"]]
        }[kind]
        if (!recipients) throw new Error("SettingsDemoOrchestrator | unknown settings refresh kind: " + kind)
        for (const [recipient, targetLayer] of recipients) {
            const response = await this.#orchestrator.sendIntent({
                recipient,
                targetLayer,
                intentType: "settingsChanged",
                intent: {},
                async: true
            })
            if (response.outcome !== "executed") throw new Error("SettingsDemoOrchestrator | settings consumer refresh was not executed")
        }
    }

    #workspaceStyle(templateAreas) {
        return ["screen", "laptop", "mobile"].map(breakpoint => ({
            when: {breakpoint},
            style: {
                display: "grid",
                gridTemplateColumns: "minmax(0, 1fr)",
                gridTemplateAreas: templateAreas.split(" ").map(value => `"${value}"`).join(" "),
                gap: "12px",
                alignContent: "start",
                maxWidth: "1000px",
                margin: "0",
                boxSizing: "border-box",
                width: "100%",
                minWidth: "0",
                border: "1px solid #DED7C8",
                borderRadius: "12px",
                background: templateAreas === "language restaurant" && breakpoint !== "mobile" ? `url("${new URL("../resources/kuinuWaiting.png", import.meta.url).href}") right 12px bottom 24px / 180px auto no-repeat #F4EFE4` : "#F4EFE4",
                padding: breakpoint === "mobile" ? "10px" : templateAreas === "language restaurant" ? "14px 210px 14px 14px" : "14px"
            }
        }))
    }
}
