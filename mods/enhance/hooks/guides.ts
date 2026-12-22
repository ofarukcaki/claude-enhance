import type { EngineInterface } from 'claude-code'

const GUIDE_FOLDER = 'https://platform.claude.com/docs/en/build-with-claude/prompt-engineering'
const GENERAL_PAGE = 'claude-prompting-best-practices'
const MODEL_PAGE_LINK = /\/prompt-engineering\/(prompting-claude-[a-z0-9-]+)\)/g
const DOWNLOAD_TIMEOUT_MS = 15_000

// The target's page, then the page of the model before it, which holds what the
// target's page leaves out. The guide's table lists each family newest first, so
// a model without a row of its own gets the newest page of its family.
export function modelPagesOf(generalGuide: string, model: string): string[] {
  const target = `prompting-${model.replace(/\[.*$/, '')}`
  const family = `${target.split('-').slice(0, 3).join('-')}-`
  const linked = [...generalGuide.matchAll(MODEL_PAGE_LINK)].flatMap(link => link[1] ?? [])
  const pages = [...new Set(linked)].filter(page => page.startsWith(family))
  const start = Math.max(pages.indexOf(target), 0)

  return pages.slice(start, start + 2)
}

async function savePage($: EngineInterface, folder: string, page: string): Promise<string | null> {
  try {
    const { ok, text } = await $.http.fetch(`${GUIDE_FOLDER}/${page}.md`, { timeoutMs: DOWNLOAD_TIMEOUT_MS })
    if (!ok) {
      return null
    }
    await $.fs.write(`${folder}/${page}.md`, text)

    return text
  } catch {
    return null
  }
}

// What the command tells the copy about the guide files. The mod downloads them
// because the copy's allow-list takes curl in one exact spelling, and a run
// failed each time the writer spelled it another way. A page that fails to
// download is left out, and the copy then downloads that page itself.
export async function guideWords($: EngineInterface, folder: string, model: string): Promise<string> {
  const general = await savePage($, folder, GENERAL_PAGE)
  if (general === null) {
    return ''
  }

  const pages = modelPagesOf(general, model)
  const saved = await Promise.all(pages.map(page => savePage($, folder, page)))
  const roles = ['the model page', 'the page of the model before it']
  const files = pages.flatMap((page, at) => (saved[at] === null ? [] : [`${folder}/${page}.md (${roles[at]})`]))

  return `, the guide files, downloaded just now from ${GUIDE_FOLDER}/, are ${[`${folder}/${GENERAL_PAGE}.md (the general guide)`, ...files].join(', ')}`
}
