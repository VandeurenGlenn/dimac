import assert from 'node:assert/strict'
import { access, readFile, readdir } from 'node:fs/promises'
import test from 'node:test'
import { routeMeta } from '../src/route-meta.ts'

const escapeHtml = (value) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

test('elke view heeft een eigen gebouwde HTML-pagina met de juiste metadata', async () => {
  const views = (await readdir('src/views')).filter((name) => name.endsWith('.ts'))
  const paths = new Set()
  for (const view of views) {
    const route = view.slice(0, -3)
    const meta = routeMeta[route]
    assert.ok(meta, `Metadata ontbreekt voor ${route}`)
    assert.match(meta.path, /^\/[a-z0-9-]+\.html$/)
    assert.ok(!paths.has(meta.path), `Dubbel paginapad: ${meta.path}`)
    paths.add(meta.path)
    const page = await readFile(`www${meta.path}`, 'utf8')
    const url = `https://dimac.be${meta.path}`
    assert.ok(page.includes(`<title>${escapeHtml(meta.title)}</title>`), route)
    for (const [attribute, name, value] of [
      ['name', 'title', meta.title],
      ['name', 'description', meta.description],
      ['property', 'og:title', meta.title],
      ['property', 'og:description', meta.description],
      ['property', 'og:url', url],
      ['name', 'twitter:title', meta.title],
      ['name', 'twitter:description', meta.description]
    ]) {
      assert.match(page, new RegExp(`<meta\\s+${attribute}="${name}"\\s+content="${escapeHtml(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`), `${route}: ${name}`)
    }
    assert.match(page, new RegExp(`<link\\s+rel="canonical"\\s+href="${url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`), route)
    await access(`www/${route}.js`)
  }
  await access('www/shell.js')
  await access('www/service-worker.js')
})

test('interne paginalinks en scanbestanden blijven onder het GitHub Pages-projectpad', async () => {
  const sources = ['src/shell.ts', 'src/elements/footer.ts', 'src/quickscan/report-view.ts',
    ...(await readdir('src/views')).filter(name => name.endsWith('.ts')).map(name => 'src/views/' + name)]
  for (const file of sources) {
    const source = await readFile(file, 'utf8')
    for (const [, path] of source.matchAll(/(?:href=|href: |src=|url\()['"]([^'"]*(?:\.html|quickscan-assets\/[^'"]+))['"]/g)) {
      if (/^https?:/.test(path)) continue
      const url = new URL(path, 'https://example.org/dimac/index.html')
      assert.ok(url.pathname.startsWith('/dimac/'), file + ': ' + path)
      await access('www/' + url.pathname.slice('/dimac/'.length))
    }
  }
})
