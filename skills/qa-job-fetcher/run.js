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
  function label(job) {
    const pay = job.pay
    return [job.title, job.company || 'unknown company',
      pay ? pay.min + '–' + pay.max + ' ' + pay.unit : 'no comparable pay range',
      job.url || 'ID ' + job.id].join(' · ')
  }

  const {rows, duplicates, incomplete} = jobs(input.jobs)
  const qa = /\b(?:qa|sdet|test(?:ing|er|s|ers)?|quality assurance|quality engineer|quality analyst)\b/i
  const selected = rows.filter(job => qa.test(job.title))
  return report([
    'Unique IT listings in the sample · ' + rows.length + ' · QA by title · ' + selected.length,
    'Duplicates · ' + duplicates + ' · missing title or identifier · ' + incomplete,
    ...selected.slice(0, 20).map(job => label(job) + '\n  Requirements · ' +
      ([...job.required.values()].join(', ') || 'no data')),
    ...(selected.length > 20 ? ['Showing the first 20 listings.'] : [])
  ])
}
