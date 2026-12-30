function run({samples, archive = [], forecast = [], uniqueRatio}) {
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
  const scenario = forecast.map(({date,qa,unique}) => {
    check(dateOK(date) && date>last && count(qa) && count(unique) && unique<=qa)
    last=date
    return {date,qa,estimate:unique}
  })
  return JSON.stringify({rows,notes,history,scenario,uniqueRatio,base:base?.date})
}
