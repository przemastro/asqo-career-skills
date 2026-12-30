import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import {render} from './report.mjs'
import {prepare,historyFile,reportFile,save} from './history.mjs'

const [, ,command,file=historyFile,out=reportFile,flag,...extra] = process.argv
if(!/^(?:misiek[, ]+)?(?:odpal|uruchom|wywołaj|wywolaj)(?: mi)? (?:ai )?career (?:asystent|assistant|assystent)a?[.!?]?$/iu.test(command?.trim().replace(/\s+/g,' ')) ||
   !file.endsWith('.json') || !out.endsWith('.html') || extra.length || (flag && flag!=='--collect'))
  throw Error('node career.mjs "Odpal mi AI Career Asystenta" [history.json report.html [--collect]]')
const pilot=fileURLToPath(new URL('./pilot.mjs',import.meta.url))
const draft=await prepare(file,process.argv.length===3||flag==='--collect')
const result=JSON.parse(execFileSync(process.execPath,[pilot,'qa-it-report','-'],{input:JSON.stringify(draft.data),encoding:'utf8'}))
if(draft.warning)result.notes.unshift(draft.warning)
const html=render(result)
await draft.commit()
await save(out,html)
console.log(result.notes.join('\n'),out)
