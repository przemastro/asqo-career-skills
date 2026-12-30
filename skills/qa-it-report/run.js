async function run(input) { return analyseMarket(input) }
function analyseMarket({samples, archive = [], forecast = [], uniqueRatio}) {
  const sources = ['jj', 'pracuj']
  function check(ok) {
    if (!ok) throw Error('Invalid dates, filters or counts')
  }
  const count = x => Number.isSafeInteger(x) && x >= 0 && x <= 1e8
  const dateOK = x => typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x) &&
    Number.isFinite(Date.parse(x)) && new Date(x).toISOString().startsWith(x)
  check(Array.isArray(samples) && samples.length && Array.isArray(archive) && Array.isArray(forecast))
  let last = ''
  const rows = samples.map(s => {
    check(dateOK(s.date) && s.date > last && Object.keys(s).every(k=>['date','jj','pracuj'].includes(k)) && (s.jj || s.pracuj))
    last = s.date
    const row = {date:last}
    for (const key of sources) {
      const item = s[key]
      if (item == null) continue
      check(Object.keys(item).every(k => ['it','qa','ids','unique'].includes(k)))
      const {it,qa,ids} = item
      check(count(it) && it > 0 && count(qa) && qa <= it)
      if (ids !== undefined) check(Array.isArray(ids) && ids.length === qa &&
        ids.every(id => typeof id === 'string' && id.trim() === id && id.length))
      const unique = ids ? new Set(ids).size : item.unique ?? null
      check(unique === null || (count(unique) && unique <= qa && (!qa || unique > 0)))
      row[key] = {it,qa,unique,share:100*qa/it}
    }
    return row
  })
  const common = rows.filter(r => r.jj && r.pracuj)
  const base = common.find(r => sources.every(k => r[k].qa > 0))
  for (const r of common) {
    if (!base || r.date < base.date) continue
    for (const k of sources) for (const m of ['it','qa'])
      r[k][m+'Index'] = 100*r[k][m]/base[k][m]
  }
  const notes = []
  const pct = x => (x > 0 ? '+' : '') + x.toFixed(2).replace('.',',') + '%'
  if (common.length < 2) notes.push('Do porównania zmian potrzebne są dwa wspólne pomiary obu portali.')
  else {
    const [a,b] = common.slice(-2)
    notes.push('Zmiana od '+a.date+' do '+b.date+(last !== b.date ? ' · ostatni pomiar niepełny' : ''))
    const signs = []
    for (const k of sources) {
      const change = m => 100*(b[k][m]-a[k][m])/a[k][m]
      const qa = change('qa'), it = change('it')
      signs.push(Math.sign(b[k].qa-a[k].qa))
      const gap = !a[k].qa ? 'brak bazy QA' : Math.abs(qa-it)<0.005 ? 'podobne tempo' :
        'dynamika QA o '+Math.abs(qa-it).toFixed(2).replace('.',',')+' p.p. '+(qa<it?'niższa':'wyższa')
      notes.push((k==='jj'?'Just Join IT':'Pracuj.pl')+' · QA '+(a[k].qa?pct(qa):'od zera')+' · IT '+pct(it)+' · '+gap)
    }
    notes.push(signs[0] !== signs[1] ? 'Portale pokazują różne kierunki zmian QA.' :
      signs[0]===0 ? 'Liczba pozycji QA na obu portalach bez zmian.' :
      'Na obu portalach liczba pozycji QA '+(signs[0]>0?'wzrosła.':'spadła.'))
  }
  let previous = ''
  if (uniqueRatio != null) check(Number.isFinite(uniqueRatio) && uniqueRatio>0 && uniqueRatio<=1)
  const history = archive.map(({week,qa}) => {
    check(typeof week==='string' && /^\d{4}-(0[1-9]|1[012])-[1-5]$/.test(week) && week>previous && count(qa))
    previous = week
    return {week,qa,estimate:uniqueRatio == null ? null : Math.round(qa*uniqueRatio)}
  })
  if(history.length>=2){
    const [a,b]=history.slice(-2)
    if(a.qa) notes.push('Archiwum Just Join IT · ostatnie dwa odczyty QA ('+a.week+' → '+b.week+') · '+a.qa+' → '+b.qa+' ('+pct(100*(b.qa-a.qa)/a.qa)+').')
  }
  const latest = common.at(-1)
  const pp = n => (n>0?'+':'')+n.toFixed(2).replace('.',',')+' p.p.'
  if (latest) {
    const {jj,pracuj}=latest
    notes.push(latest.date+' · Udział QA w IT: Just Join IT '+pct(jj.share).replace('+','')+
      ', Pracuj.pl '+pct(pracuj.share).replace('+','')+'. Różnica (JJ − Pracuj) '+pp(jj.share-pracuj.share))
    const missing=[]
    const weeks=common.filter(r=>(Date.parse(latest.date)-Date.parse(r.date))%(7*86400000)===0 && Date.parse(latest.date)-Date.parse(r.date)<8*7*86400000)
    if(weeks.length===8){
      for(const k of sources){
        const avg=(start,m)=>weeks.slice(start,start+4).reduce((sum,r)=>sum+r[k][m],0)/4
        const rate=m=>avg(0,m)?pct(100*(avg(4,m)/avg(0,m)-1)):'brak bazy'
        notes.push((k==='jj'?'Just Join IT':'Pracuj.pl')+' · średnia z 4 ostatnich odczytów tygodniowych wobec 4 poprzednich ('+weeks[0].date+' → '+latest.date+'): IT '+rate('it')+', QA '+rate('qa')+', udział '+pp(avg(4,'share')-avg(0,'share')))
      }
    }
    for (const days of [7,28,30,90,91,364,365]) {
      const then=new Date(Date.parse(latest.date)-days*86400000).toISOString().slice(0,10)
      const prior=common.find(s=>s.date===then)
      if (!prior) { missing.push(days); continue }
      const changes=sources.map(k=>{
        const a=prior[k], b=latest[k]
        const rate=m=>a[m]?pct(100*(b[m]/a[m]-1)):'brak bazy'
        return (k==='jj'?'Just Join IT':'Pracuj.pl')+' IT '+rate('it')+', QA '+rate('qa')+', udział '+pp(b.share-a.share)
      })
      const direction=m=>{
        const signs=sources.map(k=>Math.sign(latest[k][m]-prior[k][m]))
        return signs[0]!==signs[1]?'różne kierunki':signs[0]===0?'bez zmian':signs[0]>0?'wzrost na obu':'spadek na obu'
      }
      notes.push(days+' dni ('+(days%7===0?days/7+' tyg. · ':'')+then+' → '+latest.date+') · '+changes.join(' / ')+'. IT — '+direction('it')+', QA — '+direction('qa')+'.')
      if (days===30 || (days===28 && !common.some(r=>Date.parse(latest.date)-Date.parse(r.date)===30*86400000))) notes.push('Dla QA · '+(sources.every(k=>latest[k].share<prior[k].share)?
        'Udział spadł na obu portalach. Sprawdź też liczbę ofert automatyzacji pasujących do Twoich kompetencji.':
        'Brak zgodnego spadku udziału QA. Oceniaj też oferty automatyzacji osobno.'))
    }
    if(missing.length)notes.push('Brak wspólnej daty bazowej dla okresów (dni): '+missing.join(', ')+'.')
  }
  if(history.length){
    const months=new Map()
    for(const {week,qa} of history){
      const key=week.slice(0,7)
      if(!months.has(key)) months.set(key,[])
      months.get(key).push(qa)
    }
    const lastMonth=history.at(-1).week.slice(0,7)
    const previousMonth=new Date(Date.parse(lastMonth+'-01')-86400000).toISOString().slice(0,7)
    const mean=k=>months.get(k).reduce((a,b)=>a+b,0)/months.get(k).length
    if(months.has(previousMonth)&&mean(previousMonth)){
      const describe=k=>k+' — '+mean(k).toFixed(1).replace('.',',')+' (n='+months.get(k).length+')'
      notes.push('Just Join IT · średnie z dostępnych odczytów QA: '+describe(previousMonth)+', '+describe(lastMonth)+', zmiana '+pct(100*(mean(lastMonth)/mean(previousMonth)-1))+'.')
    }
    const priorYear=(Number(lastMonth.slice(0,4))-1)+lastMonth.slice(4)
    if(months.has(priorYear)&&mean(priorYear))notes.push('Ten sam miesiąc rok wcześniej · zmiana średniej QA Just Join IT '+pct(100*(mean(lastMonth)/mean(priorYear)-1))+'.')
    else notes.push('Brak tego samego miesiąca w poprzednim roku. Nie można ocenić sezonowości.')
  }
  const scenario = forecast.map(({date,qa,unique}) => {
    check(dateOK(date) && date>last && count(qa) && count(unique) && unique<=qa)
    last=date
    return {date,qa,estimate:unique}
  })
  return JSON.stringify({rows,notes,history,scenario,uniqueRatio,base:base?.date})
}

