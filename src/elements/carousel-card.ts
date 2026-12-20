import { LiteElement, property, html, css, query } from '@vandeurenglenn/lite'
import './carousel.js'
import type { GalleryImage } from '../realization-assets.js'
import { CustomCarousel } from './carousel.js'
import styles from './styles/carousel-card.css' with { type: 'css' }
export class CustomCarouselCard extends LiteElement {
  @property({ type: String }) accessor title = ''
  @property({ type: String }) accessor kicker = ''
  @property({ type: String }) accessor description = ''
  @property({ type: String }) accessor href = ''
  @property({ type: Array }) accessor images: GalleryImage[] = []

  @query('custom-carousel') accessor carousel!: CustomCarousel

  private loadedResolve!: (value: boolean) => void
  loaded = new Promise<boolean>((resolve) => {
    this.loadedResolve = resolve
  })

  #onDominantColorChange = (event: CustomEvent<{ rgb?: string }>) => {
    event.stopPropagation()
    this.style.setProperty('--card-glow-rgb', event.detail?.rgb || '168, 84, 39')
  }

  static styles = [styles]

  async firstRender(): Promise<void> {
    await this.carousel.loaded
    this.loadedResolve(true)
  }

  get imageCountLabel() {
    const count = this.images?.length || 0
    return `${count} foto${count === 1 ? '' : "'s"}`
  }

  render() {
    const content = html`
      <custom-carousel
        .images=${this.images}
        .label=${this.title}
        @dominant-color-change=${this.#onDominantColorChange}></custom-carousel>
      <div class="meta">
        ${this.kicker ? html`<span class="kicker">${this.kicker}</span>` : html`<span></span>`}
        <span class="count">${this.imageCountLabel}</span>
      </div>
      <h2>${this.title}</h2>
      <p>${this.description}</p>
    `

    if (this.href) {
      return html`<a
        class="card-link"
        href=${this.href}
        aria-label=${this.title}
        >${content}</a
      >`
    }

    return html` ${content} `
  }
}

customElements.define('custom-carousel-card', CustomCarouselCard)
