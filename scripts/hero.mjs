export function mobileHero(desktop) {
  // Reuse the original animation, including the counter and reduced-motion styles.
  const definitions = desktop.match(/<defs>[\s\S]*?<\/defs>/)
  const portrait = desktop.match(/<g transform="translate\(599 0\)">([\s\S]*?)\n  <\/g>/)
  const rows = [...desktop.matchAll(/<text x="(?:457|741)" y="\d+" class="accent">([^<]+)<\/text>\s*<path [^>]+class="leader"\/>\s*<text [^>]+>([^<]+)<\/text>/g)]
  if (!definitions || !portrait || rows.length !== 16) throw Error('Unexpected profile hero layout')

  function row(index, y, stacked = false) {
    const [, label, value] = rows[index]
    const labelEnd = 27 + label.length * 9
    const valueStart = 352 - value.length * 9
    const leader = stacked || valueStart <= labelEnd ? '' :
      `<path d="M${labelEnd} ${y-3}H${valueStart}" class="leader"/>`
    const position = stacked ? `x="18" y="${y+22}"` : `x="362" y="${y}" text-anchor="end"`
    return `<text x="18" y="${y}" class="accent">${label}</text>${leader}<text ${position}>${value}</text>`
  }

  const stats = rows.slice(8).map((_, i) => row(i+8, 868+i*24))
  return `<svg xmlns="http://www.w3.org/2000/svg" width="380" height="1100" viewBox="0 0 380 1100" role="img" aria-labelledby="title description">
  <title id="title">Mahi Singh’s terminal profile</title>
  <desc id="description">Animated portrait, profile, contact details and GitHub statistics.</desc>
  ${definitions[0]}
  <style>
    .terminal text { font-size: 15px; letter-spacing: 0; }
    .terminal .leader { stroke-width: 2; stroke-dasharray: .01 8; }
    .terminal .role text { font-size: 14px; }
  </style>
  <rect x="1" y="1" width="378" height="1098" rx="15" fill="#100e17" stroke="url(#border)"/>
  <text x="18" y="32"><tspan class="accent heading">techmahibot@github</tspan><tspan class="muted">:~$ </tspan>/about_me</text>
  <g transform="translate(62 4) scale(.6)">${portrait[1]}
  </g>
  <g class="terminal">
    <text x="18" y="393" class="accent heading">techmahibot@github</text>
    <path d="M195 388H362" class="rule"/>
    ${row(0,420)}
    <g class="role">${row(1,445,true)}</g>
    ${row(2,493)}
    ${row(3,518)}
    ${row(4,543)}
    ${row(5,568)}
    <text x="18" y="608" class="accent heading">About</text>
    <path d="M79 603H362" class="rule"/>
    <text x="18" y="633">I build responsive web interfaces</text>
    <text x="18" y="655">with React.</text>
    <text x="18" y="680">Google Student Ambassador (2026).</text>
    <text x="18" y="719" class="accent heading">Contact</text>
    <path d="M95 714H362" class="rule"/>
    ${row(6,745)}
    ${row(7,770,true)}
    <text x="18" y="840" class="accent heading">GitHub Stats</text>
    <path d="M140 835H362" class="rule"/>
    ${stats.join('\n    ')}
    <text x="18" y="1078"><tspan class="accent heading">techmahibot@github</tspan><tspan class="muted">:~$</tspan></text>
    <rect x="214" y="1065" width="9" height="16" class="accent cursor"/>
  </g>
</svg>\n`
}
