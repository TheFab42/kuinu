import test from "node:test"
import assert from "node:assert/strict"
import {changedView,changedFiles} from "../../tools/kpa/engine/Environment.js"
import {mkdtemp,writeFile,rm} from "node:fs/promises"
import {tmpdir} from "node:os"
import {join} from "node:path"
import {execFileSync} from "node:child_process"
test("changed view retains global verdict and reports unmapped files",()=>{
 const report={catalog:{modules:[{id:"A",file:"a.js"},{id:"B",file:"b.js"}]},graph:{nodes:[{owner:"B",targetClassId:"A"}]},diagnostics:{summary:{compatible:0,incompatible:2,indeterminate:0},findings:[{consumer:"B",status:"incompatible"},{consumer:"C",status:"incompatible"}]}}
 const result=changedView(report,["a.js","unknown.js"])
 assert.deepEqual(result.directClasses,["A"])
 assert.deepEqual(result.relatedClasses,["B"])
 assert.deepEqual(result.unmatchedFiles,["unknown.js"])
 assert.equal(result.summary.incompatible,1)
 assert.equal(result.fullSummary.incompatible,2)
})
test("changed files include staged, unstaged and untracked paths",async()=>{
 const root=await mkdtemp(join(tmpdir(),"kpa-git-"))
 const git=(...args)=>execFileSync("git",args,{cwd:root,stdio:"ignore"})
 try {
  git("init");git("-c","user.name=Test","-c","user.email=test@example.com","commit","--allow-empty","-m","baseline")
  await writeFile(join(root,"a.js"),"a");git("add","a.js")
  await writeFile(join(root,"b.js"),"b")
  assert.deepEqual(changedFiles(root),["a.js","b.js"])
 } finally {await rm(root,{recursive:true,force:true})}
})
