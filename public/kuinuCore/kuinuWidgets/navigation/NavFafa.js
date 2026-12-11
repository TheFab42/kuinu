import { InteractionComponent } from "../../InteractionComponent.js"
// test
/**
 * @kuinuComponent
 * @name NavFafa
 * @file public/kuinuCore/kuinuWidgets/navigation/NavFafa.js
 *
 * @purpose
 * Experimental test IC displaying a bound string.
 *
 * @responsibilities
 * - Resolve testData from value binding
 * - Render content in a span
 *
 * @interfaces
 * - Owner: value binding
 * - InteractionComponent: layer capabilities
 * - FabElement: span representation
 *
 * @architecturalContext
 * Test component rather than production navigation behavior. No implemented behavioral state machine or intents. Uses innerHTML.
 *
 * @internalStructure
 * - Static declaration
 * - Test data model
 * - Span UI definition
 * - Layer definition
 */
export class NavFafa extends InteractionComponent {

    static declaration = {
        layer: 'NavFafa',
        semantics: {},
        dataContract: {
            input: {value: {}, binding: {value: {dataType: 'function', defaultValue: null}}}
        },
        intentContract: {inbound: {}, outbound: {}}
    }


    #UIdefinition = {
        default: {
            textSpan: {
                parent: this, className: 'FabElement',   
                parameters: {
                    tag: 'span',
                    innerHTML: async ()=>{
                        return await this.#interactionComponent.data('testData')
                    }
                },  
            },                              
        }
    }

    #dataModel = {
        testData: {
            dataType: 'string',
            defaultValue: "wuh",
            resolve: [
              {method: 'binding', source: 'value'}
            ],
        }
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: NavFafa.declaration.layer,
        intentMapping: () => ({inbound: {}}),
        dataModel: ()=>{return this.#dataModel},
        UIdefinition: ()=>{return this.#UIdefinition},
        stateMachine: () => {},
    }); 


    
}