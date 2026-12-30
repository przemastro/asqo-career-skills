import {readFileSync,writeFileSync,renameSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import {render} from './report.mjs'
import {collect} from './collect.mjs'

const [, ,command,file,out,flag] = process.argv
if(!/^(misiek,?\s+)?wywołaj career assistanta[.!]?$/iu.test(command?.trim()) ||
   !file?.endsWith('.json') || !out?.endsWith('.html') || (flag && flag!=='--collect'))
  throw Error('node career.mjs "Wywołaj Career Assistanta" history.json report.html [--collect]')
const pilot = fileURLToPath(new URL('./pilot.mjs',import.meta.url))
const analyse = path => JSON.parse(execFileSync(process.execPath,[pilot,'qa-it-report',resolve(path)],{encoding:'utf8'}))
if(flag){
  const input=JSON.parse(readFileSync(file,'utf8'))
  const row=await collect()
  if(input.samples.at(-1)?.date===row.date) throw Error('Already measured today. Run offline to show the report.')
  input.samples.push(row)
  if(input.forecast) input.forecast=input.forecast.filter(f=>f.date>row.date)
  const tmp=file+'.'+process.pid+'.tmp'
  writeFileSync(tmp,JSON.stringify(input,null,2),{flag:'wx',mode:0o600})
  analyse(tmp)
  renameSync(tmp,file)
}
const result=analyse(file)
writeFileSync(out,render(result),{mode:0o600})
console.log(result.notes.join('\n'))
