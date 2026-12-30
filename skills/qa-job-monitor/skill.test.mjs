import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'
const read=file=>readFileSync(new URL(file,import.meta.url),'utf8')
const sample=JSON.parse(read('example.json'))
const execute=data=>vm.runInNewContext(read('run.js')+';run(data)',{data},{timeout:1000,codeGeneration:{strings:false,wasm:false}})
test('qa-job-monitor · example and contract',async()=>{
 const manifest=JSON.parse(read('runtime.json'))
 assert.equal(manifest.id,'qa-job-monitor')
 assert.deepEqual(manifest.capabilities,[])
 const out=await execute(sample)
 assert.ok(out.includes("1 → 2"),out)
 assert.equal(await execute(sample),out)
})
test('qa-job-monitor · missing or inconsistent data',async()=>{
 for(const bad of [null,{},[],{"before":{"date":"2026-01-05","filter":"QA PL","ids":["A"]},"after":{"date":"2026-01-12","filter":"QA UK","ids":["B"]}}])await assert.rejects(execute(bad))
})
