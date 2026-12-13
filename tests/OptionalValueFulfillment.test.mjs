import test from "node:test"
import assert from "node:assert/strict"
import {ContractHandler} from "../public/kuinuCore/ContractHandler.js"
import {DataResolver} from "../public/kuinuCore/DataResolver.js"

test("optional input values resolve defaults without mutating supplied fulfillment", async () => {
    const owner={id:"owner"}, child={id:"child"}, ownerToken={}, childToken={}
    const handler=new ContractHandler({parent:owner})
    handler.registerFulfiller({requestor:owner,entity:owner,token:ownerToken})
    handler.registerConsumer({requestor:child,entity:child,token:childToken,defaultLayer:"Child",
        contractDefinition:{Child:{value:{compact:{dataType:"boolean",optional:true,defaultValue:false},
            note:{dataType:"string",optional:true}, nullable:{dataType:"string",optional:true,nullable:true}}}}})
    const contract={value:{nullable:null}}
    handler.registerContract({fulfiller:owner,consumer:child,token:ownerToken,contract})
    assert.deepEqual(contract,{value:{nullable:null}})
    const lookup=({type,name})=>handler.callContract({consumer:child,type,name,token:childToken})
    assert.equal(lookup({type:"value",name:"compact"}),false)
    assert.equal(lookup({type:"value",name:"note"}),undefined)
    assert.equal(lookup({type:"value",name:"nullable"}),null)
    const resolver=new DataResolver({parent:child,model:{
        compact:{dataType:"boolean",resolve:[{method:"value",source:"compact"}]},
        note:{dataType:"string",defaultValue:"fallback",resolve:[{method:"value",source:"note"}]},
        nullable:{dataType:"string",nullable:true,defaultValue:"fallback",resolve:[{method:"value",source:"nullable"}]}
    }})
    for(const [attribute,expected] of Object.entries({compact:false,note:"fallback",nullable:null}))
        assert.equal(await resolver.resolveInputContract({attribute,contractFulfillment:lookup}),expected)
    assert.throws(()=>handler.registerContract({fulfiller:owner,consumer:child,token:ownerToken,contract:{value:{compact:undefined}}}),/incompatible contract/)
})
