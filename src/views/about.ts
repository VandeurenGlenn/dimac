import { html, LiteElement } from '@vandeurenglenn/lite'
import './../elements/section.js'

export default customElements.define(
  'about-view',
  class extends LiteElement {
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

          a {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-height: 52px;
            padding: 0 22px;
            border-radius: 4px;
            font-weight: 800;
            text-decoration: none;
            margin-top: 24px;
            background: var(--md-sys-color-primary);
            color: var(--md-sys-color-on-primary);
            box-shadow: none;
          }

          main {
            width: 100%;
            max-width: var(--page-max-width);
            display: grid;
            gap: 28px;
          }

          .story {
            background: transparent;
            border: 0;
            border-top: 1px solid #d9d9d4;
            border-radius: 0;
            box-shadow: none;
          }

          .hero {
            display: grid;
            grid-template-columns: minmax(0, 1.25fr) minmax(360px, 0.75fr);
            align-items: start;
            gap: 28px;
            overflow: hidden;
            position: relative;
          }

          .eyebrow {
            display: inline-flex;
            width: fit-content;
            padding: 8px 14px;
            border-radius: 999px;
            background: rgba(168, 84, 39, 0.1);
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
            margin: 14px 0 10px;
            color: var(--md-sys-color-on-surface);
          }

          h5 {
            font-size: 1.2rem;
            font-weight: 800;
            margin: 0 0 12px;
            color: var(--md-sys-color-primary);
          }

          .story h2 {
            font-size: 1rem;
            font-weight: 800;
            margin: 0 0 10px;
            text-transform: uppercase;
            letter-spacing: 0.08em;
            color: var(--md-sys-color-on-surface);
          }

          p {
            margin: 0 0 14px;
            line-height: 1.75;
            color: var(--md-sys-color-on-surface-variant);
            max-width: 58ch;
          }

          .story {
            display: grid;
            grid-template-columns: minmax(0, 1.15fr) minmax(320px, 0.85fr);
            gap: 28px;
            padding: clamp(28px, 4vw, 52px) 0;
          }

          .history {
            display: grid;
            grid-template-columns: minmax(240px, 0.7fr) minmax(0, 1.3fr);
            gap: clamp(28px, 6vw, 88px);
            padding: clamp(36px, 5vw, 64px) 0;
            border-top: 1px solid #d9d9d4;
          }

          .history h2 {
            margin: 0;
            max-width: 12ch;
            font-family: var(--font-display);
            font-size: clamp(1.9rem, 3vw, 3rem);
            line-height: 1.05;
            letter-spacing: -0.035em;
          }

          .history-copy {
            display: grid;
            gap: 4px;
          }

          .reasons {
            padding: 16px 0 0;
            display: grid;
            gap: 18px;
          }

          .reasons h2 {
            margin: 0;
            font-family: var(--font-display);
            font-size: 1.6rem;
            font-weight: 800;
            text-transform: none;
            letter-spacing: 0;
            color: var(--md-sys-color-on-surface);
          }

          ul {
            margin: 0;
            padding: 0;
            list-style: none;
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 14px;
          }

          li {
            display: flex;
            align-items: flex-start;
            gap: 14px;
            padding: 18px 0;
            border-radius: 0;
            background: transparent;
            border: 0;
            border-top: 1px solid #d9d9d4;
            transition: color 180ms ease;
          }

          li:hover {
            transform: none;
            color: var(--md-sys-color-primary);
          }

          .reason-icon {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 42px;
            height: 42px;
            border-radius: 0;
            background: transparent;
            color: var(--md-sys-color-primary);
            flex-shrink: 0;
          }

          .reason-icon custom-icon {
            --custom-icon-size: 22px;
            font-size: 22px;
          }

          .reason-text {
            display: flex;
            flex-direction: column;
            gap: 2px;
            min-width: 0;
          }

          .reason-text strong {
            font-size: 1rem;
            color: var(--md-sys-color-on-surface);
            font-weight: 800;
            line-height: 1.25;
          }

          .reason-text span {
            font-size: 0.88rem;
            color: var(--md-sys-color-on-surface-variant);
            line-height: 1.5;
          }

          .stat-card {
            box-sizing: border-box;
            display: grid;
            gap: 14px;
            align-content: start;
            align-self: start;
            justify-self: end;
            width: min(100%, 320px);
            min-height: 0;
            padding: 28px;
            border-radius: 4px;
            background: #20282b;
            border: 0;
          }

          .stat-card strong {
            font-family: var(--font-display);
            font-size: 1.7rem;
            color: #ffffff;
            line-height: 1.08;
          }

          .stat-card strong:not(:first-child) {
            margin-top: 8px;
            padding-top: 22px;
            border-top: 1px solid rgba(255, 255, 255, 0.16);
          }

          .stat-card span {
            line-height: 1.6;
            font-size: 0.95rem;
            color: rgba(255, 255, 255, 0.68);
          }

          @media (max-width: 1200px) {
            .hero,
            .story,
            .history {
              grid-template-columns: 1fr;
            }

            ul {
              grid-template-columns: 1fr;
            }

            .stat-card {
              justify-self: stretch;
              width: 100%;
            }
          }
        </style>
        <main>
          <custom-section
            type="hero"
            eyebrow="Over Dimac"
            title="Vastgoed ontwikkelen. Expertise delen. Waarde creëren."
            subtitle="Doordacht, degelijk en zonder onnodige omwegen.">
            <div
              slot="content"
              class="hero">
              <div>
                <p>
                  Dimac ontwikkelt eigen vastgoedprojecten en deelt die praktijkervaring met
                  kandidaat-kopers en eigenaars via woningscans, renovaties en technieken.
                </p>
                <p>
                  Goed vastgoed begint met inzicht: in de mogelijkheden van een pand, de technische
                  uitdagingen en de keuzes voor later.
                </p>
                <p>
                  U krijgt duidelijke afspraken, rechtstreeks contact en vakmensen die weten wat er
                  vóór en na hun werk moet gebeuren.
                </p>
                <a href="./contact.html">Bespreek uw project</a>
              </div>
              <aside
                class="stat-card"
                slot="content">
                <strong>1 partner</strong>
                <span
                  >Voor renovatie, technieken en afwerking zonder versnipperde communicatie.</span
                >
                <strong>Tijdloze uitvoering</strong>
                <span
                  >Materialen en oplossingen die ook na intensief gebruik goed blijven
                  aanvoelen.</span
                >
              </aside>
            </div>
          </custom-section>
          <section class="history">
            <h2>Van vastgoed naar uitvoering.</h2>
            <div class="history-copy">
              <p>
                Dimac groeide vanuit vastgoed en de realisatie van eigen projecten. Daardoor kijken
                we niet alleen naar het afzonderlijke werk, maar ook naar gebruik, planning,
                onderhoud en de waarde van het volledige gebouw.
              </p>
              <p>
                Die ervaring zetten we vandaag in voor particuliere klanten. We combineren
                bouwkundige werken, technieken en afwerking in één traject, met dezelfde aandacht
                voor betaalbaarheid, duurzaamheid en een hoogwaardig eindresultaat.
              </p>
              <p>
                We realiseren nog steeds eigen projecten én werken rechtstreeks voor klanten in en
                rond Diest. Zo blijven ontwerpkeuzes en uitvoering dicht bij elkaar.
              </p>
            </div>
          </section>
          <section class="story">
            <div>
              <h2>Wat doen we?</h2>
              <p>
                Naast totaalrenovaties, badkamers, keukens, technieken en binnenafwerking bieden we
                woningscans aan kandidaat-kopers en eigenaars in en rond Diest.
              </p>
              <p>
                Doordat we verschillende disciplines samenbrengen, kunnen we de volgorde bewaken en
                vermijden dat de ene ingreep later opnieuw moet worden opengebroken voor de andere.
              </p>
            </div>
            <div>
              <h2>Samenwerken?</h2>
              <p>
                Of u nu een woning overweegt te kopen of wilt renoveren: we bekijken welke eerste
                stap past, van de gratis Quickscan tot een bezoek of gerichte offerte.
              </p>
            </div>
          </section>

          <section class="reasons">
            <h2>Waarom kiezen voor Dimac?</h2>
            <ul>
              ${[
                {
                  icon: 'engineering',
                  title: 'Eigen team van vaklui',
                  text: 'Vaste mensen en vertrouwde partners met praktische bouwervaring.'
                },
                {
                  icon: 'cheer',
                  title: 'Zorgvuldige afwerking',
                  text: 'Aandacht voor materialen, aansluitingen en details.'
                },
                {
                  icon: 'phone_in_talk',
                  title: 'Heldere communicatie',
                  text: 'Duidelijkheid over mogelijkheden, beperkingen en verwachtingen.'
                },
                {
                  icon: 'home_repair_service',
                  title: 'Ontwikkelaar én aannemer',
                  text: 'Praktijkervaring uit eigen projecten, van voorbereiding tot uitvoering.'
                },
                {
                  icon: 'checklist',
                  title: 'Correcte prijzen',
                  text: 'Duidelijke afspraken over werken, kosten en verwachtingen.'
                }
              ].map(
                (r) => html`
                  <li>
                    <span class="reason-icon"><custom-icon icon="${r.icon}"></custom-icon></span>
                    <span class="reason-text">
                      <strong>${r.title}</strong>
                      <span>${r.text}</span>
                    </span>
                  </li>
                `
              )}
            </ul>
          </section>
        </main>
      `
    }
  }
)
