import assert from 'node:assert/strict'
import test from 'node:test'
import { fetchRealizationAssets } from '../src/realization-assets.ts'

test('Dimac accepts published responsive image descriptors and rejects off-origin image URLs', async (t) => {
  const base = 'https://assets.dimac.be'
  const url = base + '/media/9a688156-f842-4d81-9a05-38d450729c79/320.webp'
  const photo = { alt: 'Afwerking', variants: [{ width: 320, height: 240, url }] }
  const projects = [{ title: 'postbaan schaffen', photos: [photo] }]
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json({ version: 1, projects }))
  assert.deepEqual(await fetchRealizationAssets(base), { 'postbaan schaffen': [photo] })
  assert.equal(fetch.mock.calls[0].arguments[0].href, base + '/feeds/dimac/realisaties.json')
  photo.variants[0].url = url.replace(base, 'https://other.invalid')
  await assert.rejects(() => fetchRealizationAssets(base), /Ongeldig fotoformaat/)
  projects.length = 0
  assert.deepEqual(await fetchRealizationAssets(base), {})
})

test('Dimac accepts the GitHub Pages project path and rejects neighboring paths', async (t) => {
  const base = 'https://vandeurenglenn.github.io/dimac-assets-public'
  const picture = { width: 320, height: 240, url: base + '/media/9a688156-f842-4d81-9a05-38d450729c79/320.webp' }
  const projects = [{ title: 'Postbaan', photos: [{ alt: '', variants: [picture] }] }]
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json({ version: 1, projects }))
  assert.deepEqual(await fetchRealizationAssets(base), { Postbaan: projects[0].photos })
  assert.equal(fetch.mock.calls[0].arguments[0].href, base + '/feeds/dimac/realisaties.json')
  picture.url = picture.url.replace('/dimac-assets-public/', '/another-project/')
  await assert.rejects(() => fetchRealizationAssets(base), /Ongeldig fotoformaat/)
})

test('Dimac accepts configurable WebP widths and static vector assets', async (t) => {
  const base = 'https://assets.dimac.be'
  const asset = base + '/media/9a688156-f842-4d81-9a05-38d450729c79/'
  const photos = [
    { alt: 'Afwerking', variants: [{ width: 2400, height: 1600, url: asset + '2400.webp' }] },
    { alt: 'Logo', variants: [{ width: 200, height: 100, url: asset + 'vector.svg' }] }
  ]
  t.mock.method(globalThis, 'fetch', async () => Response.json({ version: 1, projects: [{ title: 'Postbaan', photos }] }))
  assert.deepEqual(await fetchRealizationAssets(base), { Postbaan: photos })
})
