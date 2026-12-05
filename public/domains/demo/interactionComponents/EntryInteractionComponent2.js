import { InteractionComponent } from "../../../kuinuCore/InteractionComponent.js"

export class EntryInteractionComponent2 extends InteractionComponent {

    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Initial Registration & Semantics
    // -------------------------------------------------------------------------------------------------------------------------------------
    #registration = {
        layer: 'EntryInteractionComponent2',
        instantiationPolicy: {
            scope: 'domain',
            allow: [],
            deny: []  
        }
    }
    
    #interactionComponent = this.defineInteractionComponent({
        registration: () => {return this.#registration},
        semantics: () => {return this.#semantics},
        stateMachine: () => {return this.#stateMachine},
        inputContract: () => {return this.#inputContract},
        intentContract: () => {return this.#intentContract},
        dataModel: () => {return this.#dataModel},
        UIdefinition: ()=>{return this.#UIdefinition},
    });  


    
    #semantics = {
        purpose: "startscreen that is shown when the application is started",
        userGoal: "...",
        guidance: "..."
    }   
    
    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Data Contract & Internal Data Model
    // -------------------------------------------------------------------------------------------------------------------------------------
        
    #inputContract = {
        value: {
            version: {dataType: 'string', defaultValue: 'default'}
        },
        binding: {},
        callback: {}      
    }    

    #dataModel = {
        data: {}
    }

    // -------------------------------------------------------------------------------------------------------------------------------------
    //         Intent Contract
    // -------------------------------------------------------------------------------------------------------------------------------------
    
    #intentContract = {
        inbound: {},
        outbound: {}
    }    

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



