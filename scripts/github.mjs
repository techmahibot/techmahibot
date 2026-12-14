const owner = 'techmahibot'
const headers = { Accept: 'application/vnd.github+json' }
if (process.env.GITHUB_TOKEN) headers.Authorization = 'Bearer ' + process.env.GITHUB_TOKEN

async function api(path) {
  const response = await fetch('https://api.github.com/' + path, { headers })
  if (!response.ok) throw Error(path + ' returned ' + response.status)
  return response.json()
}

async function pages(path, search = false) {
  const all = []
  for (let page = 1; ; page++) {
    const data = await api(path + '&per_page=100&page=' + page)
    if (data.incomplete_results || data.total_count > 1000) throw Error('Incomplete commit search')
    const rows = search ? data.items : data
    all.push(...rows)
    if (rows.length < 100 || all.length === data.total_count) return all
  }
}

export const date = d => new Date(d).toISOString().slice(0, 10)
export const shift = (day, n) => date(Date.parse(day) + n * 86400000)

async function calendar() {
  const response = await fetch('https://github.com/users/' + owner + '/contributions')
  if (!response.ok) throw Error('Calendar returned ' + response.status)
  const html = await response.text()
  const counts = new Map()
  for (const [, id, value] of html.matchAll(/<tool-tip [^>]*for="([^"]+)"[^>]*>\s*(No|[\d,]+) contributions?/g)) {
    counts.set(id, value === 'No' ? 0 : Number(value.replaceAll(',', '')))
  }
  const days = []
  for (const [, day, id] of html.matchAll(/<td [^>]*data-date="([^"]+)"[^>]*id="([^"]+)"/g)) {
    if (!counts.has(id)) throw Error('Missing contribution count for ' + day)
    days.push({day, count: counts.get(id)})
  }
  days.sort((a,b) => a.day.localeCompare(b.day))
  if (days.length < 360 || days.some(({day}, i) => day !== shift(days[0].day, i))) {
    throw Error('Incomplete contribution calendar')
  }
  return days
}

export async function snapshot(names) {
  const user = await api('users/' + owner)
  const repos = await pages('users/' + owner + '/repos?type=owner')
  const days = await calendar()
  const end = days.at(-1).day
  const start = shift(end, -83)
  const query = 'author:' + owner + ' is:public author-date:' + start + '..' + end
  const results = await pages('search/commits?q=' + encodeURIComponent(query), true)
  const commits = new Map(results.map(c => [c.sha, date(c.commit.author.date)]))
  const projects = []
  for (const name of names) {
    const repo = repos.find(r => r.name === name)
    if (!repo) throw Error('Missing public project ' + name)
    const [latest] = await api('repos/' + repo.full_name + '/commits?per_page=1')
    projects.push({ ...repo, latest })
  }
  return {user, repos, projects, days, start, end, query, commits: [...commits.values()]}
}
