import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {counters} from '../../collect.mjs'
import {render} from '../../report.mjs'
const read = f=>readFileSync(new URL(f,import.meta.url),'utf8')
const analyse = data=>JSON.parse(vm.runInNewContext(read('run.js')+';analyseMarket(data)',{data}))
const sample = ()=>JSON.parse(read('example.json'))
test('relative QA decline despite IT growth',()=>{
  const r=analyse(sample())
  assert.equal(r.rows[1].jj.qaIndex,90)
  assert.equal(r.rows[1].jj.itIndex,105)
  assert.match(r.notes.join(' '),/15,00 p.p. niższa/)
  assert.equal(render(r).match(/<svg/g).length,4)
})
test('archive alone and invalid daily record',()=>{
 const d=sample()
 delete d.samples[1].jj
 assert.throws(()=>analyse(d))
 const r=analyse({samples:[],archive:[{week:'2026-01-1',qa:12}]})
 assert.equal(r.history.length,1)
 assert.equal(render(r).match(/<svg/g).length,1)
})
test('zero QA and mixed directions',()=>{
  const d=sample()
  d.samples[0].jj.qa=0
  const r=analyse(d)
  assert.match(r.notes.join(' '),/od zera/)
  assert.doesNotMatch(render(r),/Infinity|NaN/)
})
test('exact id deduplication and separate modeled data',()=>{
  const d=sample()
  d.samples[0].jj={it:10,qa:3,ids:['a','b','a']}
  d.archive=[{week:'2025-12-4',qa:13}]
  d.uniqueRatio=.6
  d.forecast=[{date:'2026-01-15',qa:150,unique:80}]
  const r=analyse(d)
  assert.equal(r.history[0].estimate,8)
  assert.equal(r.rows[0].jj.unique,2)
  assert.equal(r.rows[0].jj.share,30)
  assert.equal(r.rows.length,2)
  assert.equal(render(r).match(/<svg/g).length,5)
})
test('reject invalid inputs',()=>{
  for(const patch of [{date:'2026-02-31'},{date:'2026-01-08'},{estimate:true},
    {jj:{it:1,qa:2}},{jj:{it:1,qa:1,filter:'other'}},{jj:{it:5,qa:3,ids:['x']}}]){
    const d=sample()
    Object.assign(d.samples[0],patch)
    assert.throws(()=>analyse(d))
  }
})
test('read only known counters and reject blocked pages',()=>{
  assert.deepEqual(counters('Jobs - 20 123 job offers Testing\n1 040 Python'),{it:20123,qa:1040})
  assert.throws(()=>counters('Access denied'))
})

import {prepare} from '../../history.mjs'
import {mkdtemp,writeFile,rm,readFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
test('reject absent counts but allow explicit zero',()=>{
  const text='500 job offers Testing '
  assert.throws(()=>counters(text+'Security'))
  assert.equal(counters(text+'0').qa,0)
  assert.throws(()=>counters('500 job offers Testing Python 42'))
})
test('paired calendar windows exclude unrelated dates',async()=>{
  const d=sample()
  const end=Date.parse('2026-12-30')
  d.samples=[365,90,30,7,0].map(days=>({...d.samples[days?0:1],date:new Date(end-days*86400000).toISOString().slice(0,10)}))
  const output=JSON.parse(await vm.runInNewContext(read('run.js')+';run(d)',{d}))
  for(const days of [365,90,30,7])assert.ok(output.notes.some(s=>s.startsWith(days+' dni')))
  d.samples.splice(2,1)
  assert.ok(!analyse(d).notes.some(s=>s.startsWith('30 dni')))
})
test('repeat, concurrent refresh and failed collection preserve history',async t=>{
  const dir=await mkdtemp(join(tmpdir(),'career-'))
  t.after(()=>rm(dir,{recursive:true,force:true}))
  const file=join(dir,'history.json'),[first,last]=sample().samples
  await writeFile(file,JSON.stringify({samples:[first]}))
  const refresh=get=>prepare(file,true,undefined,get,last.date)
  const bad=await refresh(()=>{throw Error()})
  assert.match(bad.warning,/odświeżyć/)
  const a=await refresh(()=>last),b=await refresh(()=>last)
  await a.commit()
  await assert.rejects(b.commit())
  let called=false
  await refresh(()=>{called=true})
  assert.equal(called,false)
  assert.deepEqual(JSON.parse(await readFile(file)),sample())
})
test('weekly cadence, on-demand midweek and missing Monday',()=>{
  const d=sample(), row=days=>({...d.samples[0],date:new Date(Date.parse('2026-12-28')-days*86400000).toISOString().slice(0,10)})
  d.samples=[364,91,49,42,35,28,21,14,7,3,0].map(row)
  const notes=analyse(d).notes.join(' ')
  for(const days of [7,28,91,364])assert.ok(notes.includes(days+' dni ('))
  assert.match(notes,/średnia z 4/)
  d.samples.splice(4,1)
  assert.doesNotMatch(analyse(d).notes.join(' '),/średnia z 4/)
})
