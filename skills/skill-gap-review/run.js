async function run(input){
 function check(ok){if(!ok)throw Error('Check the input against example.json')}
 function str(v){check(typeof v==='string'&&v.trim()&&v.length<=500&&!/[\r\n]/.test(v));return v.trim()}
 function num(v){check(Number.isFinite(v)&&v>=0&&v<=1e12);return v}
 function list(v){check(Array.isArray(v)&&v.length>0&&v.length<=1000);return v}
 function unique(v){check(new Set(v).size===v.length);return v}
 function date(v){check(/^\d{4}-\d{2}-\d{2}$/.test(str(v))&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v);return v}
 function lines(v){return v.join('\n')}
 check(input&&typeof input==='object'&&!Array.isArray(input)&&JSON.stringify(input).length<=60000)
 const compute=({known,offers})=>{
 const key=x=>str(x).toLowerCase(),have=new Set(known.map(key)),counts=new Map()
 for(const offer of list(offers)){
  const names=new Map(list(offer).map(x=>[key(x),str(x)]))
  for(const [k,name] of names)if(!have.has(k))counts.set(k,{name,n:(counts.get(k)?.n||0)+1})
 }
 return lines([...counts.values()].sort((a,b)=>b.n-a.n).slice(0,3).map(x=>x.name+' · '+x.n+(x.n===1?' listing':' listings')+' · Create a small project using '+x.name+' and document a regression test.'))||'All supplied requirements are covered.'
}
 const out=compute(input)
 check(typeof out==='string'&&out.length>0&&out.length<=60000)
 return out
}
