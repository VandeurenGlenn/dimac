import { html, LiteElement, property } from '@vandeurenglenn/lite'

import './../elements/carousel-card.js'
import { CustomCarouselCard } from './../elements/carousel-card.js'
import './../elements/section.js'
import type { GalleryImage, RealizationsManifest } from '../realization-assets.js'
export default customElements.define(
  'realizations-view',
  class extends LiteElement {
    @property({ type: String }) accessor selectedPlace = 'Alle plaatsen'
    @property({ type: Object, consumes: 'realizationsManifest' }) accessor manifest: Record<
      string,
      string[]
    > = {}

    @property({ type: Object, consumes: 'managedRealizations' }) accessor managedManifest: RealizationsManifest | null = null

    private loadedResolve!: (value: boolean) => void
    loaded = new Promise<boolean>((resolve) => {
      this.loadedResolve = resolve
    })
    async firstRender(): Promise<void> {
      await (this.shadowRoot?.querySelector('custom-carousel-card') as CustomCarouselCard | null)
        ?.loaded
      this.loadedResolve(true)
    }

    async onChange(propertyKey: string, value: any): Promise<void> {
      if (propertyKey === 'manifest' || propertyKey === 'managedManifest') {
        await (this.shadowRoot?.querySelector('custom-carousel-card') as CustomCarouselCard | null)
          ?.loaded
        this.loadedResolve(true)
      }
    }

    #formatTitle(value: string) {
      const normalized = value
        .split(/\s+/)
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      if (normalized.length <= 1) return normalized.join(' ')
      const place = normalized.pop()
      return `${normalized.join(' ')}, ${place}`
    }

    #projectKicker(value: string) {
      const lower = value.toLowerCase()
      if (lower.includes('diest')) return 'Diest'
      if (lower.includes('schulen')) return 'Schulen'
      if (lower.includes('paal')) return 'Paal'
      if (lower.includes('herk')) return 'Herk-de-Stad'
      if (lower.includes('okselaar')) return 'Okselaar'
      if (lower.includes('schaffen')) return 'Schaffen'
      return 'Uitgevoerd project'
    }

    #projectDescription(value: string, images: GalleryImage[]) {
      const lower = value.toLowerCase()
      const imageCount = images?.length || 0
      if (lower.includes('postbaan')) {
        return `Keuken en leefruimte als één rustig interieur, met aansluitende materialen en geïntegreerde technieken.`
      }
      if (lower.includes('oudebaan')) {
        return `Een blik op de opbouw en afwerking van deze renovatie, van werffase tot afgewerkt interieur.`
      }
      if (lower.includes('sintjan') || lower.includes('koning') || lower.includes('demer')) {
        return `Materialen, maatwerk en technische details zorgvuldig samengebracht in een afgewerkt wooninterieur.`
      }
      if (lower.includes('turnhoutsebaan') || lower.includes('bosbessenstraat')) {
        return `Van ruwbouw tot afwerking: beelden die tonen hoe de verschillende fases op elkaar aansluiten.`
      }
      return `${imageCount} beelden van het uitgevoerde werk, met aandacht voor materiaalkeuzes en aansluitdetails.`
    }

    #sortedProjects() {
      return Object.entries(this.managedManifest ?? this.manifest ?? {}).sort(([left], [right]) =>
        left.localeCompare(right, 'nl')
      )
    }

    render() {
      const projects = this.#sortedProjects()
      const places = [...new Set(projects.map(([key]) => this.#projectKicker(key)))].sort((a, b) => a.localeCompare(b, 'nl'))
      const visibleProjects = projects.filter(([key]) => this.selectedPlace === 'Alle plaatsen' || this.#projectKicker(key) === this.selectedPlace)
      return html`
        <style>
          :host {
            display: flex;
            flex-direction: column;
            align-items: center;
            width: 100%;
            padding-bottom: 48px;
          }

          main {
            width: 100%;
            max-width: var(--page-max-width);
            display: grid;
            gap: 28px;
          }

          .intro {
            background: transparent;
            border: 0;
            border-bottom: 1px solid #d9d9d4;
            border-radius: 0;
            box-shadow: none;
            padding: clamp(40px, 6vw, 80px) 0;
            display: grid;
            gap: 16px;
          }

          .eyebrow {
            display: inline-flex;
            width: fit-content;
            padding: 0;
            border-radius: 0;
            background: transparent;
            color: var(--md-sys-color-primary);
            text-transform: uppercase;
            letter-spacing: 0.12em;
            font-size: 12px;
            font-weight: 800;
          }

          h4 {
            font-family: var(--font-display);
            font-size: var(--hero-title-size);
            line-height: var(--hero-title-line-height);
            margin: 0;
            color: var(--md-sys-color-on-surface);
          }

          p {
            margin: 0;
            max-width: 60ch;
            line-height: 1.8;
            color: var(--md-sys-color-on-surface-variant);
          }

          .card-container {
            display: grid;
            grid-template-columns: repeat(4, minmax(0, 1fr));
            width: 100%;
            gap: 28px;
          }

          custom-carousel-card {
            width: 100%;
            box-sizing: border-box;
            max-width: none;
          }

          .project-tools { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px; }
          .project-tools label { font-weight: 650; }
          .project-tools select {
            font: inherit; color: inherit; padding: 12px 36px 12px 14px;
            border: 1px solid #cfcfc9; border-radius: 6px; background: #fff;
            min-height: 48px; max-width: 100%;
          }
          .project-tools select:focus-visible { outline: 2px solid var(--md-sys-color-primary); outline-offset: 3px; }
          .project-tools p { font-size: 0.9rem; }

          @media (max-width: 1500px) {
            .card-container {
              grid-template-columns: repeat(3, minmax(0, 1fr));
            }
          }

          @media (max-width: 1200px) {
            .card-container {
              grid-template-columns: repeat(2, minmax(0, 1fr));
            }
          }

          @media (max-width: 800px) {
            .card-container {
              grid-template-columns: 1fr;
            }
          }
        </style>
        <main>
          <custom-section
            type="hero"
            eyebrow="Realisaties"
            title="Bouwexpertise in de praktijk."
            description="Bekijk onze projecten in en rond Diest en ontdek hoe technische keuzes, uitvoering en afwerking samenkomen.">
          </custom-section>

          <div class="project-tools">
            <label for="project-place">Bekijk projecten in</label>
            <select id="project-place" @change=${(event: Event) => { this.selectedPlace = (event.target as HTMLSelectElement).value }}>
              ${['Alle plaatsen', ...places].map((place) => html`<option value=${place} .selected=${place === this.selectedPlace}>${place}</option>`)}
            </select>
            <p role="status">${visibleProjects.length} ${visibleProjects.length === 1 ? 'project' : 'projecten'}</p>
          </div>
          <span class="card-container">
            ${visibleProjects.map(
              ([key, value]) =>
                html` <custom-carousel-card
                  .title=${this.#formatTitle(key)}
                  .kicker=${this.#projectKicker(key)}
                  .description=${this.#projectDescription(key, value)}
                  .images=${value}></custom-carousel-card>`
            )}
          </span>
        </main>
      `
    }
  }
)
