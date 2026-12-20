export type GalleryImage = string | {
  alt: string
  variants: { url: string; width: number; height: number }[]
}

export type RealizationsManifest = Record<string, GalleryImage[]>

type FeedPhoto = { alt?: unknown; variants?: unknown }
type FeedVariant = { url?: unknown; width?: unknown; height?: unknown }

export async function fetchRealizationAssets(base: string): Promise<RealizationsManifest> {
  const origin = new URL(base).origin
  const response = await fetch(new URL('/feeds/dimac/realisaties.json', origin), {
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
      const variants = photo.variants.map((variant: FeedVariant | null) => {
        const { url, width, height } = variant ?? {}
        if (typeof url !== 'string' || new URL(url).origin !== origin ||
            !/^\/media\/[a-f0-9-]{36}\/\d{1,4}\.webp$/.test(new URL(url).pathname) ||
            typeof width !== 'number' || !Number.isInteger(width) || width <= previousWidth || width > 1200 ||
            typeof height !== 'number' || !Number.isInteger(height) || height <= 0) {
          throw new Error('Ongeldig fotoformaat')
        }
        previousWidth = width
        return { url, width, height }
      })
      return { alt: photo.alt, variants }
    }))
  }
  return Object.fromEntries(projects)
}
