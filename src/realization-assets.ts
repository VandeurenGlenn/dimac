export type GalleryImage = string | {
  alt: string
  variants: { url: string; width: number; height: number }[]
}

export type RealizationsManifest = Record<string, GalleryImage[]>

type FeedPhoto = { alt?: unknown; variants?: unknown }
type FeedVariant = { url?: unknown; width?: unknown; height?: unknown }

export async function fetchRealizationAssets(base: string): Promise<RealizationsManifest> {
  const root = new URL(base)
  if (!root.pathname.endsWith('/')) root.pathname += '/'
  const mediaPath = new URL('media/', root).pathname
  const response = await fetch(new URL('feeds/dimac/realisaties.json', root), {
    signal: AbortSignal.timeout(3500),
    credentials: 'omit'
  })
  if (!response.ok) throw new Error('Fotolijst niet beschikbaar')
  const feed = await response.json()
  if (feed?.version !== 1 || !Array.isArray(feed.projects)) throw new Error('Ongeldige fotolijst')

  const projects = new Map<string, GalleryImage[]>()
  for (const project of feed.projects) {
    if (typeof project?.title !== 'string' || !project.title.trim() ||
        projects.has(project.title) || !Array.isArray(project.photos) || !project.photos.length) {
      throw new Error('Ongeldige projectgalerij')
    }

    projects.set(project.title, project.photos.map((photo: FeedPhoto | null) => {
      if (typeof photo?.alt !== 'string' || !Array.isArray(photo.variants) || !photo.variants.length) {
        throw new Error('Ongeldige foto')
      }

      let previousWidth = 0
      const files = photo.variants
      const variants = files.map((variant: FeedVariant | null) => {
        const { url, width, height } = variant ?? {}
        const location = typeof url === 'string' ? new URL(url) : null
        const media = location?.pathname.slice(mediaPath.length) ?? ''
        const svg = media.endsWith('/vector.svg')
        if (!location || location.origin !== root.origin || location.username || location.password ||
            !location.pathname.startsWith(mediaPath) ||
            !/^[a-f0-9-]{36}\/(?:\d{1,4}\.webp|vector\.svg)$/.test(media) ||
            typeof width !== 'number' || !Number.isSafeInteger(width) || width <= previousWidth ||
            (svg ? files.length !== 1 : width > 4096) ||
            typeof height !== 'number' || !Number.isSafeInteger(height) || height <= 0) {
          throw new Error('Ongeldig fotoformaat')
        }
        previousWidth = width
        return { url: location.href, width, height }
      })
      return { alt: photo.alt, variants }
    }))
  }
  return Object.fromEntries(projects)
}
