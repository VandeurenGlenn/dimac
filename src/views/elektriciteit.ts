import { html, LiteElement } from '@vandeurenglenn/lite'
import premiumStyles from './../elements/styles/premium-page.css' with { type: 'css' }

export default customElements.define(
  'elektriciteit-view',
  class extends LiteElement {
    static styles = [premiumStyles]
    private loadedResolve!: (value: boolean) => void
    loaded = new Promise<boolean>((resolve) => {
      this.loadedResolve = resolve
    })

    diensten = [
      {
        title: 'Nieuwe elektrische installatie',
        text: 'Volledige bekabeling en installatie voor nieuwbouw of volledig gerenoveerde woningen.'
      },
      {
        title: 'Herkabeling bestaande woning',
        text: 'Verouderde bekabeling en componenten worden vervangen en aangepast aan het huidige gebruik.'
      },
      {
        title: 'Uitbreiding en aanpassing',
        text: 'Extra groepen, stopcontacten, verlichtingspunten of aanpassingen aan de bestaande installatie.'
      },
      {
        title: 'Zekeringkast en teller',
        text: 'Plaatsing of vervanging van zekeringkasten, aardingssysteem en digitale teller.'
      },
      {
        title: 'Domotica en slimme installaties',
        text: 'Integratie van slimme verlichting, bediening en energiemanagement.'
      },
      {
        title: 'Keuring en conformiteitsattest',
        text: 'We voeren de installatie uit volgens de geldende AREI-voorschriften en bereiden schema’s en documentatie voor de elektrische keuring voor.'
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

          .grid-3 {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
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

          @media (max-width: 900px) {
            .grid-3 {
              grid-template-columns: repeat(2, minmax(0, 1fr));
            }
          }

          @media (max-width: 640px) {
            .grid-3 {
              grid-template-columns: 1fr;
            }
          }
        </style>

        <main>
          <section class="hero">
            <span class="eyebrow">Elektriciteit · renovatie en nieuwbouw</span>
            <h1>Elektriciteit klaar voor vandaag én morgen.</h1>
            <p>
              Van basisinstallatie en verlichting tot uitbreiding en vernieuwing. We denken vooruit
              over gebruik, keuring en toekomstige noden, en stemmen alles af met de andere werken.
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
            <img class="hero-image" src="./assets/__realizations/koning albertstraat diest/IMG_2283_1200x900.webp" alt="Afgewerkt interieur met geïntegreerde elektriciteit door Dimac" loading="eager" fetchpriority="high" decoding="async" />
          </section>

          <section>
            <h2>Doordacht geplaatst, veilig aangesloten</h2>
            <p>
              Elektriciteit is een essentieel onderdeel van elke woning, maar staat nooit op
              zichzelf. Binnen een bouw- of renovatieproject moet de installatie correct afgestemd
              zijn op indeling, technieken en afwerking. We werken volgens de geldende
              AREI-voorschriften en houden rekening met de vereisten voor keuring en
              conformiteitsattest.
            </p>
            <p>Dimac zorgt ervoor dat dit naadloos gebeurt binnen het volledige project.</p>
            <p>
              Wilt u later verlichting, klimaat, energie of beveiliging automatiseren? Dan voorzien
              we van bij de elektrische installatie de juiste bekabeling, meetpunten en componenten
              voor integratie met Home Assistant.
            </p>
          </section>

          <section>
            <h2>Onze elektrische diensten</h2>
            <div class="grid-3">
              ${this.diensten.map(
                (item) =>
                  html`<article class="card">
                    <h3>${item.title}</h3>
                    <p>${item.text}</p>
                  </article>`
              )}
            </div>
          </section>

          <section>
            <h2>Elektriciteit als onderdeel van uw renovatie</h2>
            <p>
              Plant u een totaalrenovatie of badkamer- of keukenrenovatie? Dan worden de elektrische
              werken ideaal geïntegreerd in het ruimere renovatietraject. Geen aparte aannemer —
              alles bij Dimac.
            </p>
            <a
              class="btn btn-secondary"
              href="./totaalrenovatie.html"
              >Meer over totaalrenovatie</a
            >
            <a
              class="btn btn-secondary"
              href="./automatisatie.html"
              >Meer over automatisatie</a
            >
          </section>

          <section>
            <h2>Vrijblijvend uw project bespreken?</h2>
            <p>
              Vertel ons over uw situatie. Dimac geeft u een duidelijk beeld van de aanpak en maakt
              een transparante offerte op maat.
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
