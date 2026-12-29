import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8')
const sample = JSON.parse(read('example.json'))
const execute = data => vm.runInNewContext(read('run.js') + ';run(data)', {data}, {
  timeout: 1000, codeGeneration: {strings: false, wasm: false}
})

test('cv-job-match · example and input validation', async () => {
  const out = await execute(sample)
  assert.equal(out, await execute(sample))
  for (const word of ["1 of 3","missing requirements · 1","Confirm · Java"]) assert.ok(out.includes(word), out)
  for (const bad of [null, {}, []]) await assert.rejects(execute(bad))
})

test('Ignore duplicates while distinguishing C from C++', async () => {
  const job = {...sample.jobs[0], skills: ['C++', 'c++', 'c']}
  const out = await execute({jobs: [job, job], known: [' c++ ']})
  assert.match(out, /In CV · 1\/2/)
  assert.match(out, /Confirm · c\n?$/)
  assert.match(await execute({jobs: [job]}), /No confirmed/)
  assert.match(await execute({jobs: [], known: ['C']}), /0 of 0/)
})
