import {readFileSync} from 'node:fs'

const copy = {
  medibridge: ['Lab reports, brought into focus.', ['Review PDF lab reports, compare readings,', 'and keep daily medicine check-ins together.']],
  localmind: ['A local model. A shared conversation.', ['Streaming chat and document questions,', 'powered by Ollama on a local network.']],
  campuspilot: ['A clearer plan for the next deadline.', ['Assignments, exams and study tasks', 'in one academic workspace.']],
  pharma: ['A closer look at what is on the shelf.', ['Track products, stock levels and expiry dates', 'from one pharmacy dashboard.']]
}
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;')
export function projectCard(id, title, stack, number, mobile) {
  const [subtitle, lines] = copy[id]
  const w = mobile ? 380 : 960, h = mobile ? 354 : 280
  const x = mobile ? 22 : 30, footer = h - 30
  const artwork = readFileSync('scripts/'+id+'.svg','utf8')
    .replace(/<svg[^>]*>/,'').replace('</svg>','')
  const text = (x,y,value,size=16,fill='#efeee9',extra='') =>
    `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${extra}>${escape(value)}</text>`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <title>${escape(title+' — '+subtitle+' '+lines.join(' ')+ ' Open repository.')}</title>
  <defs><linearGradient id="accent" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ebc2ff"/><stop offset=".48" stop-color="#cda5ff"/><stop offset="1" stop-color="#a58aff"/></linearGradient></defs>
  <rect width="${w}" height="${h}" rx="12" fill="#121416"/>
  <rect width="5" height="${h}" fill="url(#accent)"/>
  <g font-family="Consolas, Liberation Mono, monospace">
    ${text(x,35,'BUILD NOTE / '+String(number).padStart(2,'0'),12,'url(#accent)')}
    ${text(mobile?x:720,footer,'OPEN REPOSITORY ↗',12,'url(#accent)')}
    ${text(x,mobile?footer-30:footer,stack.replaceAll(' · ',' / '),mobile?11:13,'#aeb0b9')}
  </g>
  <g font-family="Arial, Helvetica, sans-serif">
    ${text(x,mobile?83:91,title,mobile?29:38,'#f0eee8','font-weight="700"')}
    ${mobile ? '' : text(x,126,subtitle,22,'#adafb8','font-family="Georgia, serif" font-style="italic"')}
    ${lines.map((line,i)=>text(x,(mobile?208:173)+i*26,line,mobile?14:18)).join('\n    ')}
  </g>
  ${mobile ? text(x,169,subtitle,15,'#adafb8','font-family="Georgia, serif" font-style="italic"') : '<path d="M681 28V252" stroke="#32353d"/>'}
  <g transform="${mobile?'translate(241 37) scale(.87)':'translate(700 18) scale(1.6)'}">${artwork}</g>
</svg>\n`.replace(/^ +$/gm, '')
}
