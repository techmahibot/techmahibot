export const projectNames = ['MediBridge', 'localmind-ai', 'AI_Campus_Codex', 'pharma_flow']

export function selectedProjects(repos) {
  const urls = new Map(repos.map(repo => [repo.name, repo.html_url]))
  function source(name) {
    const url = urls.get(name)
    if (!url) throw Error('Missing repository for ' + name)
    return url
  }

  return `### MediBridge

Did the reading change, or did the lab switch units? I built a viewer that lets you compare results across visits and check the units and reference ranges against the original PDF.

<a href="https://medibridge-fawn-three.vercel.app/"><img src="https://raw.githubusercontent.com/techmahibot/MediBridge/HEAD/docs/screenshots/report-review.png" width="100%" alt="Open MediBridge’s live demo. Preview of the lab report review screen."></a>

<p><a href="https://medibridge-fawn-three.vercel.app/">Try MediBridge</a> · <a href="${source('MediBridge')}">Source code</a> · Next.js, FastAPI, PostgreSQL</p>

### LocalMind AI

Our team wanted several people to use one language model over Wi-Fi. I connected FastAPI to Ollama and wrote the endpoints for streaming replies, summarizing files and answering questions about uploaded documents.

<p><strong>Local setup</strong><br><code>React clients</code> → <code>FastAPI</code> → <code>Ollama on one computer</code></p>

<p><a href="https://localmind-ai-three.vercel.app/">Try the hosted demo</a> · <a href="${source('localmind-ai')}">Source code</a></p>

### CampusPilot AI

I built the study planner that turns assignment deadlines and exam dates into tasks students can fit around their timetable.

<p><a href="https://ai-campus-codex.vercel.app/">Try CampusPilot</a> · <a href="${source('AI_Campus_Codex')}">Source code</a> · React, Express, Prisma</p>

### PharmaFlow

The inventory dashboard flags medicines running low or nearing expiry so pharmacy staff can check what to reorder.

<p><a href="${source('pharma_flow')}">PharmaFlow source code</a> · JavaScript, Firestore, Chart.js</p>`
}
