import {readFileSync, writeFileSync, readdirSync, unlinkSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {button} from './buttons.mjs'
import {snapshot, shift, date} from './github.mjs'

const projects = [
  ['MediBridge', 'medibridge', 'MediBridge', '#65e2cc', 'Next.js · FastAPI · PostgreSQL',
    'I built a review screen for lab reports that arrive as PDFs. Compare readings across visits, check units and reference ranges, then jump back to the original page to verify a result.'],
  ['localmind-ai', 'localmind', 'LocalMind AI', '#8fbeff', 'React · FastAPI · Ollama',
    'One computer runs the model for everyone on the local network. I built the APIs that stream replies and let people ask questions about their files without sending them to a cloud service.'],
  ['AI_Campus_Codex', 'campuspilot', 'CampusPilot AI', '#98e3ac', 'React · Express · Prisma',
    'I built the academic tools that turn upcoming exams and assignments into a study plan. Students can see tasks alongside their timetable and ask the assistant what to tackle next.'],
  ['pharma_flow', 'pharma', 'PharmaFlow', '#f59ed2', 'JavaScript · Firestore · Chart.js',
    'A pharmacy dashboard brings stock levels and expiry dates into one view. Add a product, find it in inventory and check alerts to see which items need attention before the next restock.']
]
const read = path => readFileSync(path, 'utf8').replaceAll('\r\n','\n')
const data = process.argv[2] ? JSON.parse(read(process.argv[2])) : await snapshot(projects.map(p => p[0]))
const {user, repos, days, start, end, commits, query} = data
const owned = repos.filter(r => !r.fork)
const total = days.reduce((n,d) => n+d.count,0)
const active = days.filter(d => d.count).length
let best = 0, streak = 0
for (const {count} of days) {
  streak = count ? streak+1 : 0
  best = Math.max(best,streak)
}
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const text = (x,y,value,size=14,color='#eee8f8',anchor='start',weight=400) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="${anchor}" font-weight="${weight}">${esc(value)}</text>`
const rect = (x,y,w,h,color) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${color}"/>`
const lavender = '#d6b2ff', muted = '#c5bbd5'
const files = new Map()
function panel(id,w,h,title,body,accent=lavender) {
  files.set('assets/'+id+'.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="Consolas, Liberation Mono, monospace">
  <title>${esc(title)}</title>
  <defs><linearGradient id="panel" x2="1" y2="1"><stop stop-color="#291b39"/><stop offset="1" stop-color="#120f1f"/></linearGradient></defs>
  <rect x="1" y="1" width="${w-2}" height="${h-2}" rx="14" fill="url(#panel)" stroke="${accent}" stroke-opacity=".5"/>
  ${body.join('\n  ')}
</svg>\n`)
}

const stats = [repos.length, owned.reduce((n,r)=>n+r.stargazers_count,0), user.followers, user.following,
  total, active, streak+'d', best+'d']
const hero = 'assets/profile-hero.svg'
let index = 0
files.set(hero, read(hero).replace(/(<path d="M[\d.]+ (?:481|504|527|550)H)[\d.]+(" class="leader"\/>\s*<text x="(694|994)" [^>]+>)[^<]+/g,
  (_,path,tag,x) => {
    const value = String(stats[index++])
    return path + (Number(x)-12-value.length*10).toFixed(1) + tag + value
  }))
if (index !== stats.length) throw Error('Hero stats layout changed')

function wrap(paragraph, limit) {
  const lines = ['']
  for (const word of paragraph.split(' ')) {
    if (lines.at(-1).length + word.length + 1 > limit) lines.push(word)
    else lines[lines.length-1] = (lines.at(-1)+' '+word).trim()
  }
  return lines
}
function picture(id,alt,href) {
  return `<a href="${esc(href)}"><picture><source media="(max-width: 600px)" srcset="assets/${id}-mobile.svg"><img src="assets/${id}.svg" width="100%" alt="${esc(alt)}"></picture></a>`
}
const cards = projects.map(([name,id,title,color,stack,story]) => {
  const repo = data.projects.find(p => p.name === name)
  const {latest,homepage,html_url} = repo
  const updated = date(latest.commit.committer.date)
  const alt = title+'. '+story+' '+stack+'. Open repository.'
  for (const mobile of [false,true]) {
    const w = mobile ? 380 : 760, x = mobile ? 20 : 144
    const lines = wrap(story,mobile ? 36 : 62)
    const y = (mobile ? 107 : 85) + lines.length*22
    panel('project-'+id+(mobile?'-mobile':''),w,y+84,alt,[
      `<g transform="${mobile?'translate(7 3) scale(.6)':'translate(0 4)'}">${read('scripts/'+id+'.svg')}</g>`,
      text(mobile?92:x,50,title,mobile?22:28,'#fff','start',700),
      text(w-22,45,'↗',22,color,'end'),
      ...lines.map((line,i)=>text(x,(mobile?106:84)+22*i,line,15)),
      rect(x,y+1,w-x-22,1,'#58446b'),
      text(x,y+28,stack,14,color),
      text(x,y+57,'Latest commit · '+updated,13,muted),
      text(w-22,y+57,latest.sha.slice(0,7),13,color,'end')
    ],color)
  }
  const links = [button(files,id+'-repo','Repository',html_url,'github')]
  if (homepage && /^https:\/\//.test(homepage)) links.push(button(files,id+'-demo','Live demo',new URL(homepage).href))
  links.push(button(files,id+'-commit','Latest commit',latest.html_url,'code'))
  return picture('project-'+id,alt,html_url)+'\n\n<p>\n'+links.join('\n')+'\n</p>'
})

const languages = new Map()
for (const {language} of owned) {
  if (language) languages.set(language,(languages.get(language) || 0)+1)
}
const ranked = [...languages].sort((a,b)=>b[1]-a[1]).slice(0,6)
const recent = days.slice(-140)
const weeks = Array.from({length:20},(_,i)=>{
  const group = recent.slice(i*7, (i+1)*7)
  return {label:group[0].day.slice(5), count:group.reduce((n,d)=>n+d.count,0)}
})
const peak = Math.max(1,...weeks.map(w=>w.count))
const activity = `Through ${end}, ${total} contributions across ${active} active days in the last year. ${owned.length} public repositories excluding forks.`
const history = `${commits.length} public commits across ${new Set(commits).size} days from ${start} through ${end}. Brighter tiles show more commits.`
const daily = Array.from({length:84},(_,i)=>commits.filter(day=>day===shift(start,i)).length)
for (const mobile of [false,true]) {
  const w = mobile?380:760, suffix = mobile?'-mobile':''
  const x = mobile?20:485, y = mobile?352:145, step = mobile?17:21
  const chart = [
    text(20,32,'GITHUB ACTIVITY',15,lavender,'start',700),text(w-20,32,end,13,muted,'end'),
    text(20,77,total,28),text(mobile?154:245,77,active,28),text(mobile?274:485,77,owned.length,28),
    text(20,99,'Contributions',13,muted),text(mobile?154:245,99,'Active days',13,muted),
    text(mobile?274:485,99,'Non-forks',13,muted),
    text(20,145,'Last 20 weeks',15,lavender),text(20+step*20,145,'Peak · '+peak,13,muted,'end'),
    text(x,y,'Repos by language',15,lavender)
  ]
  weeks.forEach(({count,label},i)=>{
    const height = Math.round(count/peak*122)
    chart.push(rect(20+i*step,286-height,step-5,height||2,count?lavender:'#554667'))
    if (i%5===0) chart.push(text(20+i*step,311,label,12,muted))
  })
  ranked.forEach(([name,count],i)=>{
    chart.push(text(x,y+30+26*i,name.slice(0,14),13),
      rect(x+125,y+21+26*i,Math.round((w-x-182)*count/ranked[0][1]),8,'#ab8bde'),
      text(w-20,y+30+26*i,count,13,muted,'end'))
  })
  panel('activity'+suffix,w,mobile?548:340,activity,chart)

  const grid = [text(22,36,commits.length+' public commits',20,lavender,'start',700),
    text(22,61,start+' to '+end,14,muted)]
  const size = mobile?28:37, offset = mobile?24:160
  daily.forEach((count,i)=>{
    const shade = count ? 145+Math.round(110*Math.sqrt(count/Math.max(...daily))) : 0
    grid.push(rect(offset+Math.floor(i/7)*size,84+i%7*size,size-5,size-5,
      count?`rgb(${shade-8},${shade-4},${shade})`:'#3a304c'))
  })
  grid.push(text(offset,100+size*7,'Older',13,muted),
    text(offset+size*12-5,100+size*7,'Latest',13,muted,'end'))
  panel('commit-history'+suffix,w,124+size*7,history,grid)
}

let readme = read('README.md')
function section(from,to,body) {
  const a = readme.indexOf(from), b = readme.indexOf(to,a+from.length)
  if (a<0 || b<0) throw Error('Missing README section '+from)
  readme = readme.slice(0,a)+from+'\n\n'+body+'\n\n'+readme.slice(b)
}
readme = readme.replace(/## Community\n[\s\S]*?(?=## Connect)/, '')
  .replace(/## Commit history\n[\s\S]*?(?=<h2)/, '')
const navigation = [
  ['projects','Projects','#selected-projects'], ['toolkit','Toolkit','#toolkit'],
  ['activity','Activity','#github-activity'], ['connect','Connect','#connect']
].map(([id,label,href]) => button(files,'nav-'+id,label,href)).join('\n')
readme = readme.replace(/<p align="center">[\s\S]*?<\/p>/, '<p align="center">\n'+navigation+'\n</p>')
section('## Selected projects','## Toolkit',cards.join('\n\n')+'\n\n'+
  button(files,'all-repos','All repositories','https://github.com/techmahibot?tab=repositories','github'))
section('## GitHub activity','## Connect',picture('activity',activity,user.html_url+'?tab=overview'))
section('## Connect','<h2','<p align="center">\n'+[
  button(files,'linkedin','LinkedIn','https://www.linkedin.com/in/mahi-manjari-singh/','linkedin'),
  button(files,'github','GitHub','https://github.com/techmahibot','github'),
  button(files,'email','Email','mailto:mahisinghparashar@gmail.com','email')
].join('\n')+'\n</p>')
// Give each hero version its own URL so browsers cannot reuse an older animation.
const heroContent = files.get(hero)
const heroHash = createHash('sha256').update(heroContent).digest('hex').slice(0,16)
const heroName = 'profile-hero-' + heroHash + '.svg'
files.set('assets/' + heroName, heroContent)
readme = readme.replace(/(<img src=")[^"]*profile-hero[^"]*(")/,
  '$1https://raw.githubusercontent.com/techmahibot/techmahibot/main/assets/' + heroName + '$2')
files.set('README.md',readme)
for (const [path,content] of files) writeFileSync(path,content)
for (const name of readdirSync('assets')) {
  if (/^profile-hero-[a-f0-9]{16}\.svg$/.test(name) && name !== heroName) unlinkSync('assets/' + name)
}
