import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class EntryInteractionComponent2 extends InteractionComponent {

    static declaration = {
        layer: 'EntryInteractionComponent2',
        semantics: {
            "purpose": "Present the application entry screen.",
            "description": "Displays an entry title and embedded layout example in a responsive shell.",
            "concepts": [
                "kuinu.webPage:website"
            ]
        },
        dataContract: {
            input: {
        value: {
            version: {dataType: 'string', defaultValue: 'default'}
        },
        binding: {},
        callback: {}      
    }
        },
        intentContract: {
        inbound: {},
        outbound: {}
    }
    }


    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Initial Registration & Semantics
    // -------------------------------------------------------------------------------------------------------------------------------------
    
    #interactionComponent = this.defineInteractionComponent({
        layer: EntryInteractionComponent2.declaration.layer,
        intentMapping: () => ({inbound: {}}),
        stateMachine: () => {return this.#stateMachine},
        dataModel: () => {return this.#dataModel},
        UIdefinition: ()=>{return this.#UIdefinition},
    });  


    
    
    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Data Contract & Internal Data Model
    // -------------------------------------------------------------------------------------------------------------------------------------
        

    #dataModel = {
        data: {}
    }

    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Intent Contract
    // -------------------------------------------------------------------------------------------------------------------------------------
    

    // -------------------------------------------------------------------------------------------------------------------------------------
    //         State Machine
    // -------------------------------------------------------------------------------------------------------------------------------------

    #stateMachine = {
        defaultState: "Default",
        initialAction: "instantiate",
        rules: {
            Default: {
                definition: {id: 0, priority: -1},
                actions: {
                    instantiate: {interState: null, target: "Instantiated", action: async ()=>{return this.#initialize()}},
                },
            },
            Instantiated: {definition: {id: 1, priority: -1}, actions: {}},  
        }         
    }    

    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Internal Functions
    // -------------------------------------------------------------------------------------------------------------------------------------

    #initialize() {
        // would be needed if more complicated state transactions 
    }  

    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Layout & UI Definition
    // -------------------------------------------------------------------------------------------------------------------------------------

    #UIdefinition = {
        default: {
            innerShell: {
                parent: this, className: 'BasicInteractionComponent',          
                style: [
                    {
                    when: {breakpoint: "screen"},  
                    style: {display: "grid", gridTemplateAreas: `'top1 top2 top3' 'mid1 mid2 mid3' 'bot1 bot2 bot3'`, width: "100%", height: "100%", backgroundColor: "#e5e4e4"}
                    },
                    {
                    when: {breakpoint: "laptop"},
                    style: {display: "grid", gridTemplateAreas: `'top1 top2 top3' 'mid1 mid2 mid3' 'bot1 bot2 bot3'`, width: "100%", height: "100%", backgroundColor: "#e5e4e4"}
                    },
                    {
                    when: {breakpoint: "mobile"},
                    style: {display: "grid", gridTemplateAreas: `'top1 top2 top3' 'mid1 mid2 mid3' 'bot1 bot2 bot3'`, width: "100%", height: "100%", backgroundColor: "#e5e4e4"}
                    } 
                ],
            },              
            title: {
                parent: 'innerShell', className: 'TextElement', 
                contractFulfillment: {
                    binding: {
                        value: ()=>{return "Entry Component"}
                    }
                },
                style: [
                    {
                    when: {breakpoint: "screen"},  
                    style: {display: "inline", marginLeft: "0px", marginTop: "0px", gridArea: "top1", color: "#000000", fontSize: "31px", width: "auto",  placeSelf: "center left"}
                    },                 
                    {
                    when: {breakpoint: "laptop"},
                    style: {display: "inline", marginLeft: "25px", marginTop: "0px", gridArea: "top1", color: "#000000", fontSize: "31px", width: "auto",  placeSelf: "center left"}
                    },
                    {
                    when: {breakpoint: "mobile"},
                    style: {display: "inline", marginLeft: "0px", marginTop: "25px", gridArea: "top1", color: "#000000", fontSize: "41px", width: "auto",  placeSelf: "center center"}
                    }
                ],
            },      
            layout: {
                parent: 'innerShell', className: 'LayoutComponent', 
                contractFulfillment: {
                },
                style: [
                    {
                    when: {breakpoint: "screen"},  
                    style: {display: "inline", marginLeft: "0px", marginTop: "0px", gridArea: "mid2", color: "#000000", fontSize: "41px", width: "auto",  placeSelf: "center left"}
                    },                 
                    {
                    when: {breakpoint: "laptop"},
                    style: {display: "inline", marginLeft: "25px", marginTop: "0px", gridArea: "middle2", color: "#000000", fontSize: "41px", width: "auto",  placeSelf: "center left"}
                    },
                    {
                    when: {breakpoint: "mobile"},
                    style: {display: "inline", marginLeft: "0px", marginTop: "25px", gridArea: "middle2", color: "#000000", fontSize: "41px", width: "auto",  placeSelf: "center center"}
                    }
                ],
            },                
        } 
    }
    

}



