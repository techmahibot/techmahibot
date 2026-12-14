const icons = {
  github: '<path d="M12 .8a11.2 11.2 0 0 0-3.54 21.82c.56.1.77-.24.77-.54v-2.08c-3.13.68-3.79-1.33-3.79-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.69.08-.69 1.13.08 1.73 1.16 1.73 1.16 1 1.72 2.63 1.22 3.27.93.1-.73.39-1.22.71-1.5-2.5-.28-5.13-1.25-5.13-5.57 0-1.23.44-2.23 1.16-3.02-.12-.28-.5-1.43.11-2.98 0 0 .94-.3 3.08 1.15a10.6 10.6 0 0 1 5.6 0c2.14-1.45 3.08-1.15 3.08-1.15.61 1.55.23 2.7.11 2.98.72.79 1.16 1.79 1.16 3.02 0 4.33-2.64 5.29-5.15 5.57.4.35.76 1.03.76 2.08v3.08c0 .3.2.65.77.54A11.2 11.2 0 0 0 12 .8Z"/>',
  linkedin: '<rect x="1" y="1" width="22" height="22" rx="3"/><g fill="#21162e"><circle cx="6.5" cy="7" r="1.5"/><path d="M5 10h3v9H5zm5 0h3v1.3c1.5-2.4 6-2.1 6 2.4V19h-3v-4.8c0-2.5-3-2.3-3 0V19h-3z"/></g>',
  email: '<g fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/></g>',
  arrow: '<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14m-6-6 6 6-6 6"/></g>',
  code: '<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-15-2 18"/></g>'
}
const escape = s => String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
export function button(files, id, label, href, icon = 'arrow') {
  const width = Math.max(130, 68 + label.length * 8)
  files.set('assets/button-' + id + '.svg',
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="44" viewBox="0 0 ${width} 44">
  <title>${escape(label)}</title>
  <defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="#39234d"/><stop offset="1" stop-color="#191329"/></linearGradient><linearGradient id="edge"><stop stop-color="#efc5ff"/><stop offset="1" stop-color="#a58aff"/></linearGradient></defs>
  <rect x="1" y="1" width="${width-2}" height="42" rx="10" fill="url(#bg)" stroke="url(#edge)"/>
  <g transform="translate(14 11) scale(.9)" fill="#e7c8ff" color="#e7c8ff">${icons[icon]}</g>
  <text x="48" y="27" font-family="Consolas, Liberation Mono, monospace" font-size="13" font-weight="700" fill="#f4e9ff">${escape(label)}</text>
</svg>\n`)
  return `<a href="${escape(href)}"><img src="assets/button-${id}.svg" height="44" alt="${escape(label)}"></a>`
}
