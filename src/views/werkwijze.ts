import { html, LiteElement } from '@vandeurenglenn/lite'
import premiumStyles from './../elements/styles/premium-page.css' with { type: 'css' }

export default customElements.define(
  'werkwijze-view',
  class extends LiteElement {
    static styles = [premiumStyles]
    private loadedResolve!: (value: boolean) => void
    loaded = new Promise<boolean>((resolve) => {
      this.loadedResolve = resolve
    })

    stappen = [
      {
        title: 'Kennismaking of woningscan',
        text: 'We bespreken uw woning, plannen en verwachtingen en bekijken of een woningscan zinvol is.'
      },
      {
        title: 'Analyse en advies',
        text: 'We bekijken de toestand, mogelijkheden en beperkingen van de woning en bepalen prioriteiten.'
      },
      {
        title: 'Offerte en planning',
        text: 'U ziet welke werken inbegrepen zijn, welke keuzes nog openstaan en hoe de uitvoering wordt opgebouwd.'
      },
      {
        title: 'Uitvoering',
        text: 'Eén projectverantwoordelijke stemt vakmensen en leveringen af en houdt u op de hoogte.'
      },
      {
        title: 'Oplevering',
        text: 'We controleren het uitgevoerde werk en overlopen de aansluitingen en laatste punten samen met u.'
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
            padding-bottom: 72px;
          }

          main {
            width: 100%;
            max-width: var(--page-max-width);
            display: grid;
            gap: 0;
          }

          section {
            padding: clamp(32px, 3vw, 56px) 0;
            display: grid;
            gap: 20px;
          }

          section + section {
            border-top: 1px solid rgba(204, 173, 150, 0.08);
          }

          .hero {
            padding-top: 56px;
            position: relative;
            overflow: hidden;
          }

          .hero::after {
            content: '';
            position: absolute;
            top: -80px;
            right: -80px;
            width: 420px;
            height: 420px;
            border-radius: 50%;
            background: radial-gradient(circle, rgba(168, 84, 39, 0.12), transparent 65%);
            pointer-events: none;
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
            line-height: 1.04;
            letter-spacing: var(--hero-title-letter-spacing);
          }

          h1 {
            font-size: clamp(1.95rem, 2.8vw, 2.9rem);
          }
          h2 {
            font-size: clamp(1.4rem, 2vw, 2rem);
          }
          h3 {
            font-size: 1.05rem;
            font-weight: 700;
          }

          p {
            margin: 0;
            line-height: 1.75;
            color: var(--md-sys-color-on-surface-variant);
          }

          .cta-row {
            display: flex;
            flex-wrap: wrap;
            gap: 12px;
          }

          .btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-height: 50px;
            border-radius: 10px;
            padding: 0 22px;
            text-decoration: none;
            font-weight: 700;
            transition:
              transform 160ms ease,
              opacity 160ms ease;
          }

          .btn:hover {
            transform: translateY(-2px);
            opacity: 0.9;
          }

          .btn-primary {
            background: var(--md-sys-color-primary);
            color: var(--md-sys-color-on-primary);
          }

          .btn-secondary {
            border: 1px solid rgba(168, 84, 39, 0.24);
            color: var(--md-sys-color-on-surface);
          }

          /* Timeline */
          .timeline {
            display: grid;
            grid-template-columns: 80px 1fr;
            gap: 0;
          }

          .tl-spine {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 0;
          }

          .tl-num {
            width: 48px;
            height: 48px;
            border-radius: 50%;
            background: var(--md-sys-color-primary);
            color: var(--md-sys-color-on-primary);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 0.95rem;
            font-weight: 900;
            font-family: var(--font-display);
            flex-shrink: 0;
            position: relative;
            z-index: 1;
            box-shadow: 0 4px 12px rgba(120, 57, 24, 0.35);
          }

          .tl-line {
            width: 2px;
            flex: 1;
            background: rgba(168, 84, 39, 0.35);
            margin: 6px 0;
            min-height: 32px;
          }

          .tl-steps {
            display: flex;
            flex-direction: column;
          }

          .tl-step {
            display: grid;
            gap: 6px;
            padding: 12px 0 36px;
          }

          .tl-step:last-child {
            padding-bottom: 0;
          }

          @media (max-width: 600px) {
            .timeline {
              grid-template-columns: 56px 1fr;
            }
            .tl-num {
              width: 36px;
              height: 36px;
              font-size: 0.78rem;
            }
          }
        </style>

        <main>
          <section class="hero">
            <span class="eyebrow">Werkwijze</span>
            <h1>Van eerste vraag tot verzorgde oplevering.</h1>
            <p>
              U weet wie beslist, wie uitvoert en wat de volgende stap is. Zo blijft uw renovatie
              beheersbaar, ook wanneer verschillende vakmensen na elkaar aan het werk zijn.
            </p>
          </section>

          <section>
            <h2>De 5 stappen van Dimac</h2>
            <div class="timeline">
              <div class="tl-spine">
                ${this.stappen.map(
                  (_, i) => html`
                    <span class="tl-num">${i + 1}</span>
                    ${i < this.stappen.length - 1 ? html`<div class="tl-line"></div>` : ''}
                  `
                )}
              </div>
              <div class="tl-steps">
                ${this.stappen.map(
                  (item) => html`
                    <div class="tl-step">
                      <h3>${item.title}</h3>
                      <p>${item.text}</p>
                    </div>
                  `
                )}
              </div>
            </div>
          </section>

          <section>
            <h2>Niet zeker waar te beginnen?</h2>
            <p>De gratis Quickscan geeft online een eerste inzicht. Voor een beoordeling van de zichtbare toestand is er de woningscan ter plaatse.</p>
            <p>Heeft u uw plannen al duidelijk, dan kunt u meteen een offerte aanvragen.</p>
            <div class="cta-row">
              <a
                class="btn btn-primary"
                href="./woningscan.html"
                >Plan uw woningscan</a
              >
              <a
                class="btn btn-secondary"
                href="./contact.html"
                >Vraag een offerte aan</a
              >
            </div>
          </section>
        </main>
      `
    }
  }
)
