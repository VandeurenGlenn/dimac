import { html, LiteElement } from '@vandeurenglenn/lite'
import premiumStyles from './../elements/styles/premium-page.css' with { type: 'css' }

export default customElements.define(
  'nieuwbouw-view',
  class extends LiteElement {
    static styles = [premiumStyles]
    private loadedResolve!: (value: boolean) => void
    loaded = new Promise<boolean>((resolve) => {
      this.loadedResolve = resolve
    })

    fases = [
      {
        title: 'Voorbereiding en vergunning',
        text: 'We stemmen uitvoeringskeuzes af op de plannen, vergunning, informatie van de architect en voorwaarden van de bevoegde instanties.'
      },
      {
        title: 'Ruwbouw en stabilisatie',
        text: 'Funderingen, draagstructuur en dak vormen de bouwkundige basis voor alle volgende fases.'
      },
      {
        title: 'Technieken',
        text: 'Tracés en aansluitpunten voor elektriciteit, sanitair en HVAC worden vooraf gecoördineerd.'
      },
      {
        title: 'Isolatie en afwerking',
        text: 'Isolatie, luchtdichtheid en binnenafwerking volgen op een gecontroleerde gebouwschil.'
      }
    ]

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
            padding-bottom: 48px;
          }

          main {
            width: 100%;
            max-width: var(--page-max-width);
            display: grid;
            gap: 26px;
          }

          section {
            background: var(--md-sys-color-surface);
            border: var(--surface-border);
            border-radius: var(--panel-radius);
            box-shadow: var(--card-shadow);
            padding: clamp(24px, 3.2vw, 42px);
            display: grid;
            gap: 14px;
          }

          .hero {
            background:
              radial-gradient(circle at right top, rgba(168, 84, 39, 0.2), transparent 44%),
              var(--md-sys-color-surface);
          }

          .eyebrow {
            display: inline-flex;
            width: fit-content;
            padding: 7px 12px;
            border-radius: 10px;
            background: rgba(168, 84, 39, 0.12);
            color: var(--md-sys-color-primary);
            text-transform: uppercase;
            letter-spacing: 0.12em;
            font-size: 11px;
            font-weight: 800;
          }

          h1,
          h2,
          h3 {
            margin: 0;
            color: var(--md-sys-color-on-surface);
          }

          h1,
          h2 {
            font-family: var(--font-display);
            line-height: 1.02;
            letter-spacing: var(--hero-title-letter-spacing);
          }

          h1 {
            font-size: clamp(2rem, 3.1vw, 3.1rem);
            max-width: 22ch;
          }

          h2 {
            font-size: clamp(1.5rem, 2.15vw, 2.2rem);
          }

          h3 {
            font-size: 1.05rem;
            font-weight: 800;
          }

          p,
          li {
            margin: 0;
            color: var(--md-sys-color-on-surface-variant);
            line-height: 1.75;
          }

          ul {
            margin: 0;
            padding-left: 18px;
            display: grid;
            gap: 8px;
          }

          .cta-row {
            display: flex;
            flex-wrap: wrap;
            gap: 12px;
            margin-top: 6px;
          }

          .btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-height: 50px;
            border-radius: 10px;
            padding: 0 22px;
            text-decoration: none;
            font-weight: 800;
          }

          .btn-primary {
            background: var(--md-sys-color-primary);
            color: var(--md-sys-color-on-primary);
          }

          .btn-secondary {
            border: 1px solid rgba(168, 84, 39, 0.24);
            color: var(--md-sys-color-on-surface);
            background: var(--surface-soft);
          }

          .grid-2 {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 14px;
          }

          .card {
            border-radius: 12px;
            border: 1px solid #e2e2dd;
            padding: 18px;
            background: #ffffff;
            display: grid;
            gap: 8px;
          }

          @media (max-width: 640px) {
            .grid-2 {
              grid-template-columns: 1fr;
            }
          }
        </style>

        <main>
          <section class="hero">
            <span class="eyebrow">Nieuwbouw · regio Diest</span>
            <h1>Van bouwplan naar een woning die klopt.</h1>
            <p>
              We vertalen plannen en keuzes naar een uitvoerbare woning, met aandacht voor
              energieprestaties, technieken, materiaalovergangen en een verzorgde oplevering.
            </p>
            <div class="cta-row">
              <a
                class="btn btn-primary"
                href="./contact.html"
                >Vraag een offerte aan</a
              >
              <a
                class="btn btn-secondary"
                href="./realizations.html"
                >Bekijk realisaties</a
              >
            </div>
            <img class="hero-image" src="./assets/__realizations/turnhoutsebaan okselaar/IMG_8025_1200x900.webp" alt="Residentieel bouwproject uitgevoerd door Dimac" loading="eager" fetchpriority="high" decoding="async" />
          </section>

          <section>
            <h2>Beslissingen die op de werf blijven kloppen</h2>
            <p>
              We toetsen plannen aan de uitvoering, bewaken de volgorde op de werf en stemmen
              technieken af vóór vloeren, wanden en maatwerk worden geplaatst.
            </p>
            <p>Indien gewenst kunnen wij ook instaan voor de afwerking rondom de woning.</p>
          </section>

          <section>
            <h2>Hoe verloopt een nieuwbouwproject?</h2>
            <div class="grid-2">
              ${this.fases.map(
                (item) =>
                  html`<article class="card">
                    <h3>${item.title}</h3>
                    <p>${item.text}</p>
                  </article>`
              )}
            </div>
          </section>

          <section>
            <h2>Wat Dimac biedt</h2>
            <ul>
              <li>Samenwerking met uw architect of aanbeveling van een architect in de regio</li>
              <li>Afstemming op vergunning, EPB-verslaggeving en bevoegde instanties</li>
              <li>Volledige coördinatie van ruwbouw tot afwerking</li>
              <li>Een offerte met afgebakende werken en keuzes</li>
              <li>Coördinatie tussen de betrokken uitvoerders</li>
              <li>Energiezuinige uitvoering conform EPB-eisen</li>
            </ul>
          </section>

          <section>
            <h2>Klaar om te starten?</h2>
            <p>
              Bezorg ons uw plannen, locatie en gewenste timing. We bekijken de uitvoerbaarheid en
              bespreken welke informatie nog nodig is voor een gerichte offerte.
            </p>
            <div class="cta-row">
              <a
                class="btn btn-primary"
                href="./contact.html"
                >Neem contact op</a
              >
              <a
                class="btn btn-secondary"
                href="./services.html"
                >Bekijk alle diensten</a
              >
            </div>
          </section>
        </main>
      `
    }
  }
)
