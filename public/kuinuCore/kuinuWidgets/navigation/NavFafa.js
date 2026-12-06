import { InteractionComponent } from "../../InteractionComponent.js"
// test
export class NavFafa extends InteractionComponent {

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
        layer: 'NavFafa',
        inputContract: ()=>{return {
            value: {},
            binding: {
                value: {dataType: 'function', defaultValue: null}
            }
        }},
        dataModel: ()=>{return this.#dataModel},
        UIdefinition: ()=>{return this.#UIdefinition},
        stateMachine: () => {},
        intentContract: () => {return {inbound: {}, outbound: {}}},
        semanticDescription: () => {},
    }); 


    
}