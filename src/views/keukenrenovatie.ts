import { html, LiteElement } from '@vandeurenglenn/lite'
import premiumStyles from './../elements/styles/premium-page.css' with { type: 'css' }

export default customElements.define(
  'keukenrenovatie-view',
  class extends LiteElement {
    static styles = [premiumStyles]
    private loadedResolve!: (value: boolean) => void
    loaded = new Promise<boolean>((resolve) => {
      this.loadedResolve = resolve
    })

    onderdelen = [
      {
        title: 'Afbraak en voorbereiding',
        text: 'De bestaande keuken wordt verwijderd en de ruimte klaargezet voor de nieuwe installatie.'
      },
      {
        title: 'Elektriciteit en sanitair',
        text: 'Leidingen en bekabeling worden aangepast aan de indeling van uw nieuwe keuken.'
      },
      {
        title: 'Vloer en wand',
        text: 'Vloer en spatwand worden afgestemd op gebruik, onderhoud en de gekozen keukenmaterialen.'
      },
      {
        title: 'Plaatsing keuken',
        text: 'Keukenmeubels, toestellen en afzuiging worden geplaatst en aangesloten volgens het plan.'
      },
      {
        title: 'Werkblad en afwerking',
        text: 'Werkblad, plinten, voegen en aansluitranden vormen samen één verzorgde afwerking.'
      },
      {
        title: 'Ventilatie',
        text: 'Afvoer en ventilatie worden voorbereid op de gekozen dampkap, de beschikbare ruimte en de geldende ventilatievereisten.'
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
            <span class="eyebrow">Keukenrenovatie · regio Diest</span>
            <h1>Een keuken rond uw dagelijks leven.</h1>
            <p>
              We stemmen indeling, elektriciteit, sanitair, verlichting en afwerking op elkaar af.
              Zo krijgt u een keuken die logisch werkt en rustig aansluit bij de rest van uw woning.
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
            <img class="hero-image" src="./assets/__realizations/postbaan schaffen/keuken_lot3_1200x900.webp" alt="Keukenrenovatie uitgevoerd door Dimac in Schaffen" loading="eager" fetchpriority="high" decoding="async" />
          </section>

          <section>
            <h2>Eerst de ruimte, dan de keuken</h2>
            <p>
              Een goede keuken begint bij looplijnen, licht en gebruiksgemak. Pas daarna leggen we
              aansluitpunten, materialen en toestellen vast. Zo wordt techniek geen beperking, maar
              een vanzelfsprekend onderdeel van het ontwerp.
            </p>
            <p>
              We leggen vooraf vast waar water, stroom, ventilatie en verlichting nodig zijn.
              Daardoor sluiten kasten en toestellen tijdens de plaatsing aan zonder improvisatie.
            </p>
          </section>

          <section>
            <h2>Wat is inbegrepen?</h2>
            <div class="grid-3">
              ${this.onderdelen.map(
                (item) =>
                  html`<article class="card">
                    <h3>${item.title}</h3>
                    <p>${item.text}</p>
                  </article>`
              )}
            </div>
          </section>

          <section>
            <h2>Combineer met andere werken</h2>
            <p>
              Plant u naast de keuken ook andere renovatiewerken? Dimac kan uw keukenrenovatie
              integreren in een ruimer renovatietraject, zodat breekwerk, technieken en afwerking
              maar één keer ingepland hoeven te worden.
            </p>
            <a
              class="btn btn-secondary"
              href="./totaalrenovatie.html"
              >Meer over totaalrenovatie</a
            >
          </section>

          <section>
            <h2>Uw keukenplannen concreet maken?</h2>
            <p>
              Bezorg ons de huidige situatie, uw gewenste indeling en timing. We bekijken welke
              voorbereidende en uitvoerende werken nodig zijn voor een gerichte offerte.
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
