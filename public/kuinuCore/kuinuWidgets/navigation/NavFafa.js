import { InteractionComponent } from "../../InteractionComponent.js"
// test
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