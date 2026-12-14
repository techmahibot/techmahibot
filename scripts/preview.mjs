import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {resolve, relative, extname} from 'node:path'

const root = fileURLToPath(new URL('../', import.meta.url))
const port = Number(process.env.PORT || 3000)
const escape = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

async function preview() {
  let markdown = await readFile(resolve(root, 'README.md'), 'utf8')
  // Always preview the editable hero, including changes not published to GitHub.
  markdown = markdown.replace(/https:\/\/raw\.githubusercontent\.com\/techmahibot\/techmahibot\/main\/assets\/profile-hero[^"]*/g,
    '/assets/profile-hero.svg')
  const body = markdown.replaceAll('\r\n', '\n').split('\n\n').map(block => {
    if (!block.trim()) return ''
    if (block.trimStart().startsWith('<')) return block
    const heading = block.match(/^(#{1,6}) (.*)$/)
    if (heading) {
      const level = heading[1].length
      const label = heading[2]
      const id = label.toLowerCase().replace(/[^a-z0-9 -]/g, '').replaceAll(' ', '-')
      return `<h${level} id="${id}">${escape(label)}</h${level}>`
    }
    return '<p>' + escape(block).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>') + '</p>'
  }).join('\n')
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Mahi · Profile preview</title>
  <style>
    *{box-sizing:border-box}html{color-scheme:dark;scroll-behavior:smooth}
    body{margin:0;background:#0d1117;color:#e6edf3;font:16px/1.6 Arial,Helvetica,sans-serif}
    main{max-width:1010px;margin:32px auto;padding:24px;border:1px solid #30363d;border-radius:6px}
    img{max-width:100%;vertical-align:middle}a{color:#d6b2ff;text-decoration:none}
    a:hover{opacity:.85}a:focus-visible{outline:2px solid #d6b2ff;outline-offset:4px}
    h2{font-size:24px;padding-bottom:8px;border-bottom:1px solid #30363d;margin-top:28px}
    p{margin:16px 0}p a img[height="44"]{margin:4px 2px}
    @media(max-width:600px){main{margin:0;padding:16px;border:0}body{font-size:14px}}
  </style></head><body><main>${body}</main></body></html>`
}

const types = {'.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg'}
createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname)
    response.setHeader('Cache-Control', 'no-store')
    if (pathname === '/' || pathname === '/index.html') {
      response.setHeader('Content-Type', 'text/html; charset=utf-8')
      response.end(await preview())
      return
    }
    const file = resolve(root, '.' + pathname)
    const path = relative(resolve(root, 'assets'), file)
    if (!pathname.startsWith('/assets/') || path.startsWith('..') || !types[extname(file)]) {
      response.writeHead(404).end('Not found')
      return
    }
    response.setHeader('Content-Type', types[extname(file)])
    response.end(await readFile(file))
  } catch {
    response.writeHead(404).end('Not found')
  }
}).listen(port, '127.0.0.1', () => console.log(`Profile preview at http://localhost:${port}`))
