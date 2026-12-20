import '@vandeurenglenn/lite-elements/icon.js'
import '@vandeurenglenn/lite-elements/icon-button.js'
import '@vandeurenglenn/lite-elements/icon-set.js'
import { LiteElement, html, property, query } from '@vandeurenglenn/lite'
import style from './shell.css' with { type: 'css' }
import icons from './icons.js'
import './elements/drawer.js'
import './elements/footer.js'
import { DimacDrawer } from './elements/drawer.js'
import { routeMeta } from './route-meta.js'
import { fetchRealizationAssets, type RealizationsManifest } from './realization-assets.js'

export class DimacShell extends LiteElement {
  static #views = new Set([
    '',
    'home',
    'about',
    'services',
    'vastgoedontwikkeling',
    'woningscan',
    'quickscan',
    'quickscan-info',
    'totaalrenovatie',
    'nieuwbouw',
    'badkamerrenovatie',
    'keukenrenovatie',
    'elektriciteit',
    'sanitair',
    'automatisatie',
    'werkwijze',
    'reviews',
    'hernieuwbare-energie',
    'afwerking',
    'gyprocwerken',
    'schilderwerken',
    'vloerwerken',
    'technieken',
    'aannemer-diest',
    'aannemer-herk-de-stad',
    'aannemer-paal',
    'realizations',
    'contact',
    'admin',
    'keepit-preview'
  ])

  @query('main') accessor main!: HTMLElement

  @query('dimac-drawer') accessor drawer!: DimacDrawer

  @property({ type: String }) accessor selected = 'home'

  @property({ type: Boolean }) accessor loaded = false

  @property({ type: Boolean, reflect: true }) accessor narrow = false

  @property({ type: Object, provides: 'realizationsManifest' }) accessor realizationsManifest: Record<
    string,
    string[]
  > = {}

  @property({ type: Object, provides: 'managedRealizations' }) accessor managedRealizations: RealizationsManifest | null = null

  @property({ type: Object, provides: 'keepitPreview' }) accessor keepitPreview: unknown = null

  declare shadowRoot: ShadowRoot

  #onPreviewMessage = (event: MessageEvent<{ type?: string; payload?: unknown }>) => {
    if (event.data?.type !== 'keepit-preview') return
    this.keepitPreview = event.data.payload
  }

  static styles = [style]

  firstRender(): void {
    const mediaQuery = globalThis.matchMedia('(max-width: 1099px)')

    mediaQuery.onchange = this.#onqueryChange.bind(this)
    this.#onqueryChange(mediaQuery)
    this.setAttribute('shown', '')
    globalThis.addEventListener('message', this.#onPreviewMessage)
    this.#loadPage()
  }

  disconnectedCallback(): void {
    super.disconnectedCallback()
    globalThis.removeEventListener('message', this.#onPreviewMessage)
  }

  #updateHeadMeta(hash: string) {
    const metaKey = hash || 'home'
    const meta = routeMeta[metaKey]

    if (!meta) return

    document.title = meta.title

    const updateMetaTag = (selector: string, value: string) => {
      const element = document.head.querySelector(selector)
      if (element) {
        element.setAttribute('content', value)
      }
    }

    updateMetaTag('meta[name="title"]', meta.title)
    updateMetaTag('meta[name="description"]', meta.description)
    updateMetaTag('meta[property="og:title"]', meta.title)
    updateMetaTag('meta[property="og:description"]', meta.description)
    updateMetaTag('meta[name="twitter:title"]', meta.title)
    updateMetaTag('meta[name="twitter:description"]', meta.description)

    const canonical = document.head.querySelector('link[rel="canonical"]')
    canonical?.setAttribute('href', `https://dimac.be${meta.path}`)
    updateMetaTag('meta[property="og:url"]', `https://dimac.be${meta.path}`)
  }

  #renderNavLink(route: string, label: string, icon: string) {
    return html`
      <a
        href=${routeMeta[route].path.slice(1)}
        data-route=${route}
        aria-current=${this.selected === route ? 'page' : 'false'}
        @click=${() => this.drawer?.closeDrawer()}
        class="nav-link ${this.selected === route ? 'active' : ''}">
        <span class="nav-icon"><custom-icon .icon=${icon}></custom-icon></span>
        <span class="nav-label">${label}</span>
      </a>
    `
  }

  #renderTopNavLink(route: string, label: string) {
    return html`<a
      slot="desktop-nav"
      aria-current=${this.selected === route ? 'page' : 'false'}
      href=${routeMeta[route].path.slice(1)}
      class="top-nav-link ${this.selected === route ? 'active' : ''}">${label}</a>`
  }

  async #loadPage() {
    if (location.hash.startsWith('#!/')) {
      const [oldRoute, query = ''] = location.hash.slice(3).split('?', 2)
      const legacyRoute = oldRoute || 'home'
      if (DimacShell.#views.has(legacyRoute) && routeMeta[legacyRoute]) {
        location.replace(`${routeMeta[legacyRoute].path.slice(1)}${query ? `?${query}` : ''}`)
        return
      }
    }
    const page = location.pathname.split('/').pop() || 'index.html'
    const route = page === 'index.html' ? 'home' : page.replace(/\.html$/, '')
    if (!DimacShell.#views.has(route) || !routeMeta[route]) {
      throw new Error(`Onbekende pagina: ${page}`)
    }
    if (!customElements.get(`${route}-view`)) await import(`./${route}.js`)
    this.selected = route
    this.drawer?.closeDrawer()

    this.main?.scrollTo(0, 0)

    if (route === 'realizations') {
      const config = document.querySelector<HTMLMetaElement>('meta[name="dimac-assets"]')
      const sources = [...new Set([config?.content, config?.dataset.fallback].filter((source): source is string => Boolean(source)))]
      this.managedRealizations = null
      for (const source of sources) {
        try {
          this.managedRealizations = await fetchRealizationAssets(source)
          break
        } catch {
          // A failed request can fall back to the next published copy.
        }
      }
    }
    if (route === 'admin' || (route === 'realizations' && !this.managedRealizations)) {
      try {
        const response = await fetch('./realizations-manifest.json')
        if (response.ok) this.realizationsManifest = await response.json()
      } catch {
        this.realizationsManifest = {}
      }
    }

    this.#updateHeadMeta(route)

    await (this.shadowRoot.querySelector(`${route}-view`) as { loaded?: Promise<boolean> })?.loaded

    this.loaded = true
  }

  #onqueryChange({ matches }: MediaQueryList | MediaQueryListEvent) {
    this.narrow = matches
  }

  #renderSelected(selected: string) {
    if (selected === 'services') {
      return html` <services-view></services-view> `
    }
    if (selected === 'vastgoedontwikkeling') {
      return html`<vastgoedontwikkeling-view></vastgoedontwikkeling-view>`
    }
    if (selected === 'woningscan') {
      return html` <woningscan-view></woningscan-view> `
    }
    if (selected === 'quickscan') {
      return html` <quickscan-view></quickscan-view> `
    }
    if (selected === 'quickscan-info') {
      return html` <quickscan-info-view></quickscan-info-view> `
    }
    if (selected === 'totaalrenovatie') {
      return html` <totaalrenovatie-view></totaalrenovatie-view> `
    }
    if (selected === 'nieuwbouw') {
      return html` <nieuwbouw-view></nieuwbouw-view> `
    }
    if (selected === 'badkamerrenovatie') {
      return html` <badkamerrenovatie-view></badkamerrenovatie-view> `
    }
    if (selected === 'keukenrenovatie') {
      return html` <keukenrenovatie-view></keukenrenovatie-view> `
    }
    if (selected === 'elektriciteit') {
      return html` <elektriciteit-view></elektriciteit-view> `
    }
    if (selected === 'sanitair') {
      return html` <sanitair-view></sanitair-view> `
    }
    if (selected === 'automatisatie') {
      return html` <automatisatie-view></automatisatie-view> `
    }
    if (selected === 'werkwijze') {
      return html` <werkwijze-view></werkwijze-view> `
    }
    if (selected === 'reviews') {
      return html` <reviews-view></reviews-view> `
    }
    if (selected === 'hernieuwbare-energie') {
      return html` <hernieuwbare-energie-view></hernieuwbare-energie-view> `
    }
    if (selected === 'afwerking') {
      return html` <afwerking-view></afwerking-view> `
    }
    if (selected === 'gyprocwerken') {
      return html` <gyprocwerken-view></gyprocwerken-view> `
    }
    if (selected === 'schilderwerken') {
      return html` <schilderwerken-view></schilderwerken-view> `
    }
    if (selected === 'vloerwerken') {
      return html` <vloerwerken-view></vloerwerken-view> `
    }
    if (selected === 'technieken') {
      return html` <technieken-view></technieken-view> `
    }
    if (selected === 'aannemer-diest') {
      return html` <aannemer-diest-view></aannemer-diest-view> `
    }
    if (selected === 'aannemer-herk-de-stad') {
      return html` <aannemer-herk-de-stad-view></aannemer-herk-de-stad-view> `
    }
    if (selected === 'aannemer-paal') {
      return html` <aannemer-paal-view></aannemer-paal-view> `
    }

    if (selected === 'about') {
      return html` <about-view></about-view> `
    }
    if (selected === 'realizations') {
      return html` <realizations-view></realizations-view> `
    }
    if (selected === 'admin') {
      return html` <admin-view></admin-view> `
    }
    if (selected === 'keepit-preview') {
      return html` <keepit-preview-view></keepit-preview-view> `
    }
    if (selected === 'contact') {
      return html` <contact-view></contact-view> `
    }
    return html` <home-view></home-view> `
  }

  render() {
    return html`
      ${icons}
      <dimac-drawer .narrow=${this.narrow}>
        <a
          slot="mobile-brand"
          href="./index.html"
          aria-label="Dimac — naar de startpagina">Dimac</a
        >
        <span slot="mobile-status">Renovatie & vastgoed</span>
        ${this.#renderTopNavLink('home', 'Home')}
        ${this.#renderTopNavLink('services', 'Diensten')}
        ${this.#renderTopNavLink('woningscan', 'Woningscan')}
        ${this.#renderTopNavLink('realizations', 'Realisaties')}
        ${this.#renderTopNavLink('werkwijze', 'Werkwijze')}
        ${this.#renderTopNavLink('about', 'Over Dimac')}
        <a slot="mobile-action" href="./contact.html">Offerte</a>
        <div
          slot="drawer-content"
          class="drawer-content">
          <div class="brand-stack">
            <a
              class="brand-panel"
              href="./index.html"
              aria-label="Dimac — naar de startpagina">
              <span class="drawer-wordmark">Dimac</span>
              <span class="drawer-tagline">Renovatie & vastgoed</span>
            </a>
          </div>

          <nav
            class="nav-panel"
            aria-label="Hoofdnavigatie">
            <div class="nav-list">
              ${this.#renderNavLink('home', 'Home', 'home')}
              ${this.#renderNavLink('about', 'Over Dimac', 'info')}
              ${this.#renderNavLink('services', 'Diensten', 'home_repair_service')}
              ${this.#renderNavLink('vastgoedontwikkeling', 'Vastgoedontwikkeling', 'home')}
              ${this.#renderNavLink('woningscan', 'Woningscan', 'home_health')}
              ${this.#renderNavLink('quickscan', 'Gratis Quickscan', 'checklist')}
              ${this.#renderNavLink('werkwijze', 'Werkwijze', 'checklist')}
              ${this.#renderNavLink('realizations', 'Realisaties', 'cheer')}
              ${this.#renderNavLink('reviews', 'Reviews', 'star')}
              ${this.#renderNavLink('contact', 'Contact', 'phone_in_talk')}
            </div>
          </nav>

          <div class="contact-panel">
            <div class="contact-panel-header">
              <span class="panel-label">Project bespreken</span>
              <p class="panel-note">
                Een vraag of renovatieplan? Neem rechtstreeks contact op.
              </p>
            </div>
            <a
              class="contact-link"
              href="tel:013335335">
              <custom-icon icon="call"></custom-icon>
              <span class="contact-copy">
                <span class="contact-kicker">Telefonisch</span>
                <span class="contact-value">013 33 53 35</span>
              </span>
            </a>
            <a
              class="contact-link"
              href="mailto:info@dimac.be">
              <custom-icon icon="mail"></custom-icon>
              <span class="contact-copy">
                <span class="contact-kicker">E-mail</span>
                <span class="contact-value">info@dimac.be</span>
              </span>
            </a>

            <a
              aria-label="Chat on WhatsApp"
              class="contact-link contact-link--whatsapp"
              href="https://wa.me/32473711123">
              <custom-icon icon="whatsapp"></custom-icon>
              <span class="contact-copy">
                <span class="contact-kicker">WhatsApp</span>
                <span class="contact-value">Stel uw vraag direct</span>
              </span>
            </a>
          </div>
        </div>

        <main
          slot="content"
          class="page-content ${this.selected === 'home' ? 'page-content--home' : ''}">
          ${this.#renderSelected(this.selected)}
          ${this.loaded ? html`<custom-footer></custom-footer>` : ''}
        </main>
      </dimac-drawer>

      <a
        aria-label="Chat on WhatsApp"
        href="https://wa.me/32473711123">
        <custom-icon-button
          class="wa-mobile-button ${this.selected === 'contact' ? 'is-hidden' : ''}"
          icon="whatsapp"></custom-icon-button>
      </a>
    `
  }
}
customElements.define('dimac-shell', DimacShell)
