import { html, LiteElement } from '@vandeurenglenn/lite'
import premiumStyles from './../elements/styles/premium-page.css' with { type: 'css' }

export default customElements.define(
  'automatisatie-view',
  class extends LiteElement {
    static styles = [premiumStyles]
    private loadedResolve!: (value: boolean) => void
    loaded = new Promise<boolean>((resolve) => {
      this.loadedResolve = resolve
    })

    async firstRender(): Promise<void> {
      this.loadedResolve(true)
    }

    render() {
      return html`
        <style>
          :host {
            display: flex;
            flex-direction: column;
            align-items: center;
            width: 100%;
            padding-bottom: 72px;
          }

          main {
            width: 100%;
            max-width: var(--page-max-width);
          }

          section {
            padding: clamp(38px, 5vw, 76px) 0;
          }

          .hero {
            display: grid;
            grid-template-columns: minmax(0, 0.9fr) minmax(360px, 0.75fr);
            gap: clamp(42px, 8vw, 120px);
            align-items: center;
          }

          .copy,
          .stack {
            display: grid;
            gap: 18px;
          }

          .eyebrow {
            color: var(--md-sys-color-primary);
            font-size: 11px;
            font-weight: 800;
            letter-spacing: 0.12em;
            text-transform: uppercase;
          }

          h1,
          h2,
          h3,
          p {
            margin: 0;
          }

          h1,
          h2,
          h3 {
            color: var(--md-sys-color-on-surface);
            font-family: var(--font-display);
          }

          h1 {
            max-width: 14ch;
            font-size: clamp(2.5rem, 5.4vw, 5.25rem);
            line-height: 0.96;
            letter-spacing: var(--hero-title-letter-spacing);
          }

          h2 {
            max-width: 19ch;
            font-size: clamp(1.8rem, 3vw, 3.25rem);
            line-height: 1;
          }

          h3 {
            font-size: 1.05rem;
          }

          p {
            color: var(--md-sys-color-on-surface-variant);
            line-height: 1.7;
          }

          .lead {
            max-width: 62ch;
            font-size: clamp(1.05rem, 1.4vw, 1.25rem);
          }

          .system-card {
            padding: clamp(28px, 4vw, 48px);
            border-radius: 18px;
            color: #fff;
            background: #1d272a;
            box-shadow: 0 24px 60px rgba(23, 31, 33, 0.18);
          }

          .system-card h2,
          .system-card p {
            color: #fff !important;
          }

          .system-card p {
            color: rgba(255, 255, 255, 0.72);
          }

          .system-list,
          .principles {
            display: grid;
            gap: 0;
          }

          .system-item,
          .principle {
            display: grid;
            gap: 6px;
            padding: 18px 0;
            border-top: 1px solid rgba(255, 255, 255, 0.13);
          }

          .system-item:first-child {
            margin-top: 8px;
          }

          .system-item strong {
            font-size: 1rem;
          }

          .grid {
            display: grid;
            grid-template-columns: minmax(260px, 0.72fr) minmax(0, 1.28fr);
            gap: clamp(44px, 8vw, 128px);
          }

          .principles {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 18px 32px;
          }

          .principle {
            border-top-color: #d9d9d4;
          }

          .cta-row {
            display: flex;
            flex-wrap: wrap;
            gap: 12px;
          }

          .btn {
            display: inline-flex;
            min-height: 50px;
            align-items: center;
            justify-content: center;
            padding: 0 22px;
            border-radius: 10px;
            font-weight: 800;
            text-decoration: none;
          }

          .btn-primary {
            color: var(--md-sys-color-on-primary);
            background: var(--md-sys-color-primary);
          }

          .btn-secondary {
            color: var(--md-sys-color-on-surface);
            border: 1px solid #d9d9d4;
          }

          @media (max-width: 900px) {
            .hero,
            .grid {
              grid-template-columns: 1fr;
            }

            .principles {
              grid-template-columns: 1fr;
            }
          }
        </style>

        <main>
          <section class="hero">
            <div class="copy">
              <span class="eyebrow">Automatisatie · Home Assistant</span>
              <h1>Uw woning werkt als één geheel.</h1>
              <p class="lead">
                We brengen verlichting, klimaat, energie en beveiliging samen in Home Assistant.
                Eén overzicht, logische automatisaties en gewone bediening die blijft werken.
              </p>
              <div class="cta-row">
                <a class="btn btn-primary" href="./contact.html">Bespreek uw installatie</a>
                <a class="btn btn-secondary" href="./technieken.html">Bekijk alle technieken</a>
              </div>
            </div>

            <aside class="system-card stack" aria-label="Mogelijke integraties">
              <span class="eyebrow">Eén centrale omgeving</span>
              <h2>Alles wat moet samenwerken.</h2>
              <div class="system-list">
                <div class="system-item"><strong>Verlichting & scènes</strong><p>Van één druk op de knop tot automatische sfeer per moment.</p></div>
                <div class="system-item"><strong>Verwarming & klimaat</strong><p>Regeling per ruimte op basis van aanwezigheid, tijd en temperatuur.</p></div>
                <div class="system-item"><strong>Energie</strong><p>Inzicht in verbruik, zonnepanelen, batterij en laadpunten.</p></div>
                <div class="system-item"><strong>Beveiliging</strong><p>Deuren, sensoren, camera’s en meldingen in één duidelijk overzicht.</p></div>
              </div>
            </aside>
          </section>

          <section class="grid">
            <div class="stack">
              <span class="eyebrow">Geen verzameling losse apps</span>
              <h2>Slim waar het helpt. Eenvoudig waar het moet.</h2>
            </div>
            <div class="principles">
              <article class="principle"><h3>Ook zonder app bedienbaar</h3><p>Schakelaars en basisfuncties blijven logisch voor bewoners en bezoekers.</p></article>
              <article class="principle"><h3>Lokaal waar mogelijk</h3><p>Belangrijke functies zijn niet onnodig afhankelijk van een externe cloud.</p></article>
              <article class="principle"><h3>Vooraf goed gepland</h3><p>Bekabeling, kastindeling, netwerk en meetpunten worden samen met de elektriciteit uitgewerkt.</p></article>
              <article class="principle"><h3>Later uitbreidbaar</h3><p>Nieuwe sensoren, energiemeting of laadsturing kunnen worden toegevoegd zonder alles opnieuw te bouwen.</p></article>
            </div>
          </section>
        </main>
      `
    }
  }
)
