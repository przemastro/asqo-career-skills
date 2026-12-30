import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8')
const sample = JSON.parse(read('example.json'))
const execute = data => vm.runInNewContext(read('run.js') + ';run(data)', {data}, {
  timeout: 1000, codeGeneration: {strings: false, wasm: false}
})

test('qa-job-fetcher · example and input validation', async () => {
  const out = await execute(sample)
  assert.equal(out, await execute(sample))
  for (const word of ["sample · 3","title · 2","Duplicates · 1","no comparable pay range"]) assert.ok(out.includes(word), out)
  for (const bad of [null, {}, []]) await assert.rejects(execute(bad))
})

test('Repeated IDs, missing IDs and separate listings from one employer', async () => {
  const title = 'Tester', company = 'A'
  const out = await execute({jobs: [1, 2, 1, null].map(id => ({id, title, company}))})
  assert.match(out, /title · 2/)
  assert.match(out, /Duplicates · 1 · missing title or identifier · 1/)
  assert.match(await execute({jobs: []}), /sample · 0/)
  await assert.rejects(execute({jobs: [{title, url: 'javascript:foo'}]}))
})

test('Keep distinct public identifiers and discard unrelated URL parameters', async () => {
  const x = sample.jobs[0]
  const rows = [1, 2].map(id => ({...x, id, url:'https://example.org/items?id='+id+'&extra=discard#fragment'}))
  const out = await execute({jobs:rows})
  assert.match(out, /items\?id=1/)
  assert.match(out, /items\?id=2/)
  assert.doesNotMatch(out, /discard|fragment/)
})
