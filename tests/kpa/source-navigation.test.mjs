import test from "node:test"
import assert from "node:assert/strict"
import {mkdtemp,writeFile,rm} from "node:fs/promises"
import {tmpdir} from "node:os"
import {join} from "node:path"
import {locate,trace} from "../../tools/kpa/engine/SourceNavigation.js"
const report={knowledgeEntries:[{identity:{id:"Workspace",name:"Workspace"},registrations:["core.Workspace"],source:"Workspace.js"}],contracts:[],graph:{nodes:[{id:"core.Workspace",type:"registeredClass",file:"Workspace.js",classId:"class:Workspace"},{id:"class:Workspace",type:"javascriptClass",file:"Workspace.js",declaration:{name:"Workspace",location:{line:1},declarations:[],layerDefinitions:[]}}]}}
test("locate returns registered source and exact evidence",()=>{
 assert.equal(locate(report,"workspace").matches[0].sources[0].file,"Workspace.js")
 assert.equal(locate(report,"unknown").status,"unresolved")
})
test("trace finds dynamic error prefix without executing source",async()=>{
 const root=await mkdtemp(join(tmpdir(),"kpa-trace-"))
 try {
  await writeFile(join(root,"Workspace.js"),'class Workspace {}\nthrow new Error("Workspace | unexpected argument: " + key)')
  const result=await trace(report,root,"Workspace | unexpected argument: createdAt")
  assert.equal(result.matches[0].line,2)
  assert.equal(result.matches[0].matchKind,"prefix")
  assert.equal((await trace(report,root,"missing error")).status,"unresolved")
 } finally {await rm(root,{recursive:true,force:true})}
})
