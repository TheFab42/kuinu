import { InteractionComponent } from "../../../kuinuCore/InteractionComponent.js"


export class LayoutComponent extends InteractionComponent {

    #interactionComponent = this.defineInteractionComponent({
        registration: () => {return {
            layer: 'LayoutComponent', 
            instantiationPolicy: {scope: 'global', deny: []}
        }},
        semantics: () => {return {
            purpose: ' ',
            userGoal: ' ',
            guidance: ' '
        }},
        inputContract: ()=>{return {value: {}, binding: {}, callback: {}}},
        stateMachine: () => {return {
            defaultState: "Default", initialAction: "activate",
            rules: { 
                Default: {definition: {id: 0, priority: -1},
                    actions: {
                        activate: {interState: "Activating", target: "Activated", action: async ()=>{}},                     
                    },
                },   
            }     
        }},
        dataModel: ()=>{return {}},
        intentContract: () => {return {inbound: {}, outbound: {}}},
        outerShellStyle: ()=>{return [
                    {
                    when: {breakpoint: "screen"},  
                    style: {display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gridTemplateAreas: `'top1 top1 top1' 'mid1 mid2 mid3'`, alignItems: "start", width: "100%", height: "auto"}
                    },
                    {
                    when: {breakpoint: "laptop"},
                    style: {display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gridTemplateAreas: `'top1 top1 top1' 'mid1 mid2 mid3'`, alignItems: "start", width: "100%", height: "auto"}
                    },
                    {
                    when: {breakpoint: "mobile"},
                    style: {display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gridTemplateAreas: `'top1 top1 top1' 'mid1 mid2 mid3'`, alignItems: "start", width: "100%", height: "auto"}
                    } 
        ]},
        UIdefinition: ()=>{return {default: {
            title: {
                parent: this, className: 'TextElement', 
                contractFulfillment: {
                    binding: {
                        value: ()=>{return "Layout"}
                    }
                },
                style: [
                    {
                    when: {breakpoint: "screen"},  
                    style: {display: "inline", marginLeft: "0px", marginTop: "0px", gridArea: "top1", color: "#000000", fontSize: "41px", width: "auto",  placeSelf: "center left"}
                    },                 
                    {
                    when: {breakpoint: "laptop"},
                    style: {display: "inline", marginLeft: "25px", marginTop: "0px", gridArea: "top1", color: "#000000", fontSize: "41px", width: "auto",  placeSelf: "center left"}
                    },
                    {
                    when: {breakpoint: "mobile"},
                    style: {display: "inline", marginLeft: "0px", marginTop: "25px", gridArea: "top1", color: "#000000", fontSize: "41px", width: "auto",  placeSelf: "center center"}
                    }
                ],
            },   
            nestedComponent: {
                parent: this, className: 'NestedComponent', 
                contractFulfillment: {
                    layerContracts: {
                        NestedComponent: {
                            value: {heightNested: 101, width: 102},
                            binding: {labelNested: async () => "NestedComponent / Nested label", value: async () => "NestedComponent / Nested value"},
                            callback: {callbackNested: async () => "NestedComponent / Nested callback", calculate: async () => "NestedComponent / Nested calculate"}
                        }
                    }
                },
                style: [
                    {
                    when: {breakpoint: "screen"},  
                    style: {display: "inline", marginLeft: "0px", marginTop: "0px", gridArea: "mid1", color: "#000000", fontSize: "41px", width: "auto",  placeSelf: "center left"}
                    },                 
                    {
                    when: {breakpoint: "laptop"},
                    style: {display: "inline", marginLeft: "25px", marginTop: "0px", gridArea: "mid1", color: "#000000", fontSize: "41px", width: "auto",  placeSelf: "center left"}
                    },
                    {
                    when: {breakpoint: "mobile"},
                    style: {display: "inline", marginLeft: "0px", marginTop: "25px", gridArea: "mid1", color: "#000000", fontSize: "41px", width: "auto",  placeSelf: "center center"}
                    }
                ],
            },         
            derivedComponent: {
                parent: this, className: 'DerivedComponent', 
                contractFulfillment: {
                    layerContracts: {
                        NestedComponent: {
                            value: {heightNested: 201, width: 202},
                            binding: {labelNested: async () => "DerivedComponent / Nested label", value: async () => "DerivedComponent / Nested value"},
                            callback: {callbackNested: async () => "DerivedComponent / Nested callback", calculate: async () => "DerivedComponent / Nested calculate"}
                        },
                        DerivedComponent: {
                            value: {heightDerived: 211, width: 212},
                            binding: {labelDerived: async () => "DerivedComponent / Derived label", value: async () => "DerivedComponent / Derived value"},
                            callback: {callbackDerived: async () => "DerivedComponent / Derived callback", calculate: async () => "DerivedComponent / Derived calculate"}
                        }
                    }
                },
                style: [
                    {
                    when: {breakpoint: "screen"},  
                    style: {display: "inline", marginLeft: "0px", marginTop: "0px", gridArea: "mid2", color: "#000000", fontSize: "41px", width: "auto",  placeSelf: "center left"}
                    },                 
                    {
                    when: {breakpoint: "laptop"},
                    style: {display: "inline", marginLeft: "25px", marginTop: "0px", gridArea: "mid2", color: "#000000", fontSize: "41px", width: "auto",  placeSelf: "center left"}
                    },
                    {
                    when: {breakpoint: "mobile"},
                    style: {display: "inline", marginLeft: "0px", marginTop: "25px", gridArea: "mid2", color: "#000000", fontSize: "41px", width: "auto",  placeSelf: "center center"}
                    }
                ],
            },        
            DoubleDerivedComponent: {
                parent: this, className: 'DoubleDerivedComponent', 
                contractFulfillment: {
                    layerContracts: {
                        NestedComponent: {
                            value: {heightNested: 301, width: 302},
                            binding: {labelNested: async () => "DoubleDerivedComponent / Nested label", value: async () => "DoubleDerivedComponent / Nested value"},
                            callback: {callbackNested: async () => "DoubleDerivedComponent / Nested callback", calculate: async () => "DoubleDerivedComponent / Nested calculate"}
                        },
                        DerivedComponent: {
                            value: {heightDerived: 311, width: 312},
                            binding: {labelDerived: async () => "DoubleDerivedComponent / Derived label", value: async () => "DoubleDerivedComponent / Derived value"},
                            callback: {callbackDerived: async () => "DoubleDerivedComponent / Derived callback", calculate: async () => "DoubleDerivedComponent / Derived calculate"}
                        },
                        DoubleDerivedComponent: {
                            value: {heightDoubleDerived: 321, width: 322},
                            binding: {labelDoubleDerived: async () => "DoubleDerivedComponent / DoubleDerived label", value: async () => "DoubleDerivedComponent / DoubleDerived value"},
                            callback: {callbackDoubleDerived: async () => "DoubleDerivedComponent / DoubleDerived callback", calculate: async () => "DoubleDerivedComponent / DoubleDerived calculate"}
                        }
                    }
                },
                style: [
                    {
                    when: {breakpoint: "screen"},  
                    style: {display: "inline", marginLeft: "0px", marginTop: "0px", gridArea: "mid3", color: "#000000", fontSize: "41px", width: "auto",  placeSelf: "center left"}
                    },                 
                    {
                    when: {breakpoint: "laptop"},
                    style: {display: "inline", marginLeft: "25px", marginTop: "0px", gridArea: "mid3", color: "#000000", fontSize: "41px", width: "auto",  placeSelf: "center left"}
                    },
                    {
                    when: {breakpoint: "mobile"},
                    style: {display: "inline", marginLeft: "0px", marginTop: "25px", gridArea: "mid3", color: "#000000", fontSize: "41px", width: "auto",  placeSelf: "center center"}
                    }
                ],
            },                      
        }}},

        

    });     


    #outerShellStyle = []


    #UIdefinition = { // no subcomponents
        default: {}
    }

    #dataModel = {
    }   
}

// 
