import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {counters} from '../../collect.mjs'
import {render} from '../../report.mjs'
const read = f=>readFileSync(new URL(f,import.meta.url),'utf8')
const analyse = data=>JSON.parse(vm.runInNewContext(read('run.js')+';run(data)',{data}))
const sample = ()=>JSON.parse(read('example.json'))
test('relative QA decline despite IT growth on both boards',()=>{
  const r=analyse(sample())
  assert.equal(r.rows[1].jj.qaIndex,90)
  assert.equal(r.rows[1].pracuj.itIndex,102)
  assert.match(r.notes.join(' '),/15,00 p.p. niższa.*spadła/)
  assert.equal(render(r).match(/<svg/g).length,4)
})
test('unpaired dates never enter comparison',()=>{
  const d=sample()
  delete d.samples[1].jj
  const r=analyse(d)
  assert.equal(r.rows[1].pracuj.itIndex,undefined)
  assert.match(r.notes[0],/dwa wspólne/)
})
test('zero QA and mixed directions',()=>{
  const d=sample()
  d.samples[0].jj.qa=0
  const r=analyse(d)
  assert.match(r.notes.join(' '),/od zera.*różne/)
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
  assert.deepEqual(counters('jj','Jobs - 20 123 job offers Testing\n1 040 Python'),{it:20123,qa:1040})
  assert.deepEqual(counters('pracuj','Oferty pracy w branży IT - 5 123 ofert pracy QA/Testing234 ofert'),{it:5123,qa:234})
  assert.throws(()=>counters('pracuj','Access denied'))
})
