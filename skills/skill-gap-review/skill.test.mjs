import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'
const read=file=>readFileSync(new URL(file,import.meta.url),'utf8')
const sample=JSON.parse(read('example.json'))
const execute=data=>vm.runInNewContext(read('run.js')+';run(data)',{data},{timeout:1000,codeGeneration:{strings:false,wasm:false}})
test('skill-gap-review · example and contract',async()=>{
 const manifest=JSON.parse(read('runtime.json'))
 assert.equal(manifest.id,'skill-gap-review')
 assert.deepEqual(manifest.capabilities,[])
 const out=await execute(sample)
 assert.ok(out.includes("Appium · 2"),out)
 assert.equal(await execute(sample),out)
})
test('skill-gap-review · missing or inconsistent data',async()=>{
 for(const bad of [null,{},[],{"known":["Playwright"],"offers":[]}])await assert.rejects(execute(bad))
})
