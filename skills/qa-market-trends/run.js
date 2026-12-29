async function run(input) {
  function check(condition) {
    if (!condition) throw Error('Check the input against example.json')
  }
  function text(value, limit = 200) {
    if (value == null) return ''
    check(typeof value === 'string' && value.length <= limit)
    return value.replace(/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/g, ' ').trim().replace(/\s+/g, ' ')
  }
  function list(value) {
    check(Array.isArray(value) && value.length <= 1000)
    return value
  }
  function report(lines) {
    const out = lines.join('\n')
    check(out.length && out.length <= 60000)
    return out
  }
  check(input && typeof input === 'object' && !Array.isArray(input) && JSON.stringify(input).length <= 95000)
  function date(value) {
    check(typeof value === 'string' && /^\d{4}-\d\d-\d\d$/.test(value) &&
      Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value)
    return value
  }
  function link(value) {
    const url = text(value, 1500)
    if (!url) return ''
    check(/^https?:\/\/[a-z0-9.-]+(?::\d+)?(?:[/?#][^\s<>"\\]*)?$/i.test(url))
    const [base, ...query] = url.split('#')[0].split('?')
    const params = query.join('?').split('&')
    // Only keep public listing and article identifiers in URL queries.
    const publicIds = params.filter(p => /^(?:id|article|article_id|job|job_id|jobid|v|p)=[a-z0-9._~-]{1,120}$/i.test(p))
    return base.replace(/^(https?:\/\/[^/]+)/i, s => s.toLowerCase()) + (publicIds.length ? '?' + publicIds.join('&') : '')
  }
  function skills(values) {
    const labels = new Map()
    for (const raw of list(values)) {
      const label = text(raw, 100)
      if (label) labels.set(label.toLowerCase(), label)
    }
    return labels
  }
  function jobs(values) {
    const ids = new Set(), urls = new Set(), rows = []
    let duplicates = 0, incomplete = 0
    for (const job of list(values)) {
      check(job && typeof job === 'object' && !Array.isArray(job))
      const id = Number.isSafeInteger(job.id) ? String(job.id) : text(job.id)
      const title = text(job.title), company = text(job.company), url = link(job.url)
      if (!title || !(id || url)) {
        incomplete++
        continue
      }
      const duplicate = (id && ids.has(id)) || (url && urls.has(url))
      if (id) ids.add(id)
      if (url) urls.add(url)
      if (duplicate) {
        duplicates++
        continue
      }
      const required = skills(job.skills ?? [])
      const currency = text(job.currency, 10).toUpperCase()
      const period = text(job.period, 40).toLowerCase(), contract = text(job.contract, 40).toUpperCase()
      const {min, max} = job
      const valid = [min, max].every(n => Number.isFinite(n) && n > 0 && n <= 1e12) && min <= max
      const pay = valid && /^[A-Z]{3}$/.test(currency) && period && contract
        ? {min, max, unit: currency + '/' + period + ' · ' + contract} : null
      rows.push({id, title, company, url, required, pay})
    }
    return {rows, duplicates, incomplete}
  }

  const {before, after, from, to} = input
  if (from != null || to != null) check(date(from) < date(to))
  const known = skills(input.known ?? [])
  const qa = /\b(?:qa|sdet|test(?:ing|er|s|ers)?|quality assurance|quality engineer|quality analyst)\b/i
  function sample(period) {
    const {rows, duplicates, incomplete} = jobs(period)
    const relevant = rows.filter(j => qa.test(j.title))
    const explicit = relevant.filter(j => j.required.size)
    const matches = explicit.filter(j => [...j.required.keys()].every(k => known.has(k)))
    const pay = new Map(), titles = new Set()
    for (const job of relevant) {
      const title = job.title.toLowerCase()
      if (job.required.size) titles.add(title)
      if (!job.pay) continue
      const key = JSON.stringify([title, job.pay.unit])
      if (!pay.has(key)) pay.set(key, [])
      pay.get(key).push(job.pay)
    }
    return {jobs: rows.length, qa: relevant.length, excluded: duplicates + incomplete, pay, titles, explicit,
      matches: known.size ? matches.length : 'CV skills unavailable', missing: relevant.length - explicit.length}
  }
  function median(rows, key) {
    const sorted = rows.map(r => r[key]).sort((a,b) => a-b)
    const i = Math.floor(sorted.length / 2)
    return sorted.length % 2 ? sorted[i] : (sorted[i-1] + sorted[i]) / 2
  }
  const a = sample(before), b = sample(after)
  const change = key => a[key] + ' → ' + b[key]
  const lines = [
    (from ? from + ' → ' + to : 'Two samples') + ' · ' + (text(input.filter) || 'filter unspecified'),
    'All IT · ' + change('jobs') + ' · QA by title · ' + change('qa') + ' · excluded records · ' + change('excluded'),
    'QA with full coverage in CV · ' + change('matches') + ' · missing requirements · ' + change('missing')
  ]
  const groups = [...a.pay.keys()].filter(k => b.pay.has(k))
  lines.push('Median lower and upper pay bounds · comparable groups · ' + groups.length)
  const range = rows => median(rows, 'min') + '–' + median(rows, 'max') + ' (n=' + rows.length + ')'
  for (const k of groups.slice(0, 20)) {
    lines.push(JSON.parse(k).join(' · ') + ' · ' + range(a.pay.get(k)) + ' → ' + range(b.pay.get(k)))
  }
  if (groups.length > 20) lines.push('Showing 20 groups.')
  function frequencies(period, other) {
    const rows = period.explicit.filter(j => other.titles.has(j.title.toLowerCase()))
    const freq = new Map()
    for (const row of rows) {
      for (const key of row.required.keys()) freq.set(key, (freq.get(key) || 0) + 1)
    }
    return {n: rows.length, share: key => 100 * (freq.get(key) || 0) / rows.length, keys: [...freq.keys()]}
  }
  const x = frequencies(a, b), y = frequencies(b, a)
  if (!x.n || !y.n) return report([...lines, 'No comparable QA requirements.'])
  lines.push('QA requirements for titles present in both samples · n=' + x.n + ' → ' + y.n)
  const keys = [...new Set([...x.keys, ...y.keys])]
  const delta = k => y.share(k) - x.share(k)
  for (const k of keys.sort((s,t) => Math.abs(delta(t)) - Math.abs(delta(s))).slice(0, 10)) {
    lines.push(k + ' · ' + x.share(k).toFixed(1) + '% → ' + y.share(k).toFixed(1) + '% · ' +
      (delta(k) > 0 ? '+' : '') + delta(k).toFixed(1) + ' percentage points')
  }
  return report(lines)
}
