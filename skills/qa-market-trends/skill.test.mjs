import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8')
const sample = JSON.parse(read('example.json'))
const execute = data => vm.runInNewContext(read('run.js') + ';run(data)', {data}, {
  timeout: 1000, codeGeneration: {strings: false, wasm: false}
})

test('qa-market-trends · example and input validation', async () => {
  const out = await execute(sample)
  assert.equal(out, await execute(sample))
  for (const word of ["3 → 2","coverage in CV · 1 → 0","15000–19000","+50.0 percentage points"]) assert.ok(out.includes(word), out)
  for (const bad of [null, {}, []]) await assert.rejects(execute(bad))
})

test('Separate currencies, pay periods, contracts and roles. Exclude incomplete ranges.', async () => {
  const job = sample.before[0]
  for (const diff of [{title:'QA'}, {period:'hour'}, {currency:'EUR'}, {contract:'B2B'}, {max:null}, {max:1}]) {
    const out = await execute({before:[job], after:[{...job, ...diff}]})
    assert.match(out, /comparable groups · 0/)
  }
  await assert.rejects(execute({...sample, to:sample.from}))
  assert.match(await execute({before:[], after:[]}), /No comparable/)
})
test('Median of an even number of distinct listings', async () => {
  const job = sample.before[0]
  const next = {...job, id:7, url:'', min:16000, max:21000}
  const out = await execute({before:[job, job, next], after:[job]})
  assert.match(out, /15500–20000 \(n=2\)/)
})
