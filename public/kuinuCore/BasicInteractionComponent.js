/**
 * @kuinuComponent
 * @name BasicInteractionComponent
 * @file public/kuinuCore/BasicInteractionComponent.js
 *
 * @purpose
 * Minimal concrete InteractionComponent providing an empty interaction layer with a basic activation sequence.
 *
 * @responsibilities
 * - Declare an empty input data and intent contract
 * - Provide a minimal behavioral activation sequence
 * - Supply empty data model and default UI definition
 *
 * @interfaces
 * - InteractionComponent: inherited layer definition, rendering and interaction capabilities
 * - Owner: ordinary IC instantiation and fulfillment
 *
 * @architecturalContext
 * An ordinary IC, not infrastructure or a privileged component type. It supplies no business behavior, child composition or meaningful semantic description.
 *
 * @internalStructure
 * - Static layer declaration
 * - Protected layer definition
 * - Default, Activating and Activated states
 * - Empty data and UI definitions
 * - Unused private placeholder fields
 */

import { InteractionComponent } from "../kuinuCore/InteractionComponent.js"


export class BasicInteractionComponent extends InteractionComponent {

    static declaration = {
        layer: 'BasicInteractionComponent',
        semantics: {
            "purpose": "Provide a minimal concrete interaction layer",
            "description": "Supplies empty contracts, data and UI definitions with a basic activation sequence.",
            "concepts": [
                "kuinu.webPage.frameworkDocumentation:interaction"
            ]
        },
        dataContract: {input: {value: {}, binding: {}, callback: {}}},
        intentContract: {inbound: {}, outbound: {}}
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: BasicInteractionComponent.declaration.layer,
        intentMapping: () => ({inbound: {}}),
        stateMachine: () => {return {
            defaultState: "Default", initialAction: "activate",
            rules: { 
                Default: {definition: {id: 0, priority: -1},
                    actions: {
                        activate: {interState: "Activating", target: "Activated", action: async ()=>{}},                     
                    },
                },
                Activating: {definition: {id: 1, priority: -1}, actions: {}},
                Activated: {definition: {id: 2, priority: -1}, actions: {}},   
            }     
        }},
        dataModel: ()=>{return {}},
        UIdefinition: ()=>{return {default: {}}},
    });     


    #outerShellStyle = []


    #UIdefinition = { // no subcomponents
        default: {}
    }

    #dataModel = {
    }   
}

// 
