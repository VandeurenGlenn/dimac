import { html, LiteElement } from '@vandeurenglenn/lite'

import './../elements/section.js'
import './../elements/panel.js'
import './../elements/card.js'
export default customElements.define(
  'services-view',
  class extends LiteElement {
    private loadedResolve!: (value: boolean) => void
    loaded = new Promise<boolean>((resolve) => {
      this.loadedResolve = resolve
    })
    async firstRender(): Promise<void> {
      this.loadedResolve(true)
    }

    services = [
      {
        title: 'Totaalrenovatie',
        kicker: 'Renovatie',
        description:
          'Van technische voorbereiding tot uitvoering: één plan waarin indeling, technieken en afwerking op elkaar aansluiten.',
        href: './totaalrenovatie.html',
        icon: 'engineering'
      },
      {
        title: 'Badkamers',
        kicker: 'Interieur',
        description:
          'Badkamers met logische indeling, degelijk sanitair en een afwerking die rust uitstraalt.',
        href: './badkamerrenovatie.html',
        icon: 'bathtub'
      },
      {
        title: 'Keukens',
        kicker: 'Interieur',
        description:
          'Keukens waarin materiaalkeuze, gebruiksgemak en technische integratie samenkomen.',
        href: './keukenrenovatie.html',
        icon: 'kitchen'
      },
      {
        title: 'Uitbreidingen & aanbouw',
        kicker: 'Renovatie',
        description:
          'Meer ruimte creëren met een doordachte uitbreiding die logisch aansluit op uw woning.',
        href: './totaalrenovatie.html',
        icon: 'add_home'
      },
      {
        title: 'Elektriciteit',
        kicker: 'Technieken',
        description:
          'Van nieuwe installaties tot vernieuwing en uitbreiding, helder en veilig uitgevoerd.',
        href: './elektriciteit.html',
        icon: 'bolt'
      },
      {
        title: 'Sanitair',
        kicker: 'Technieken',
        description:
          'Sanitaire installaties en renovaties met aandacht voor comfort, detail en betrouwbare werking.',
        href: './sanitair.html',
        icon: 'water_drop'
      },
      {
        title: 'Automatisatie',
        kicker: 'Slim wonen',
        description:
          'Verlichting, klimaat, energie en beveiliging samengebracht in Home Assistant.',
        href: './automatisatie.html',
        icon: 'settings'
      },
      {
        title: 'Hernieuwbare energie',
        kicker: 'Duurzaamheid',
        description:
          'Energieoplossingen die rendement combineren met een nette technische integratie in het geheel.',
        href: './hernieuwbare-energie.html',
        icon: 'solar_power'
      },
      {
        title: 'Afwerking',
        kicker: 'Afwerking',
        description:
          'Vloeren, schilderwerken en gyproc omkastingen — alle afwerking strak weggewerkt in één traject.',
        href: './afwerking.html',
        icon: 'format_paint'
      }
    ]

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

          *,
          *::before,
          *::after {
            box-sizing: border-box;
          }

          main {
            width: 100%;
            max-width: var(--page-max-width);
            display: grid;
            gap: 28px;
          }

          .intro {
            padding: clamp(36px, 5vw, 72px) 0 clamp(28px, 4vw, 48px);
            display: grid;
            grid-template-columns: minmax(0, 1fr) minmax(360px, 0.82fr);
            align-items: end;
            gap: clamp(48px, 7vw, 112px);
            border-bottom: 1px solid #d9d9d4;
          }

          .intro-copy {
            display: grid;
            gap: 16px;
            align-content: end;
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

          h1 {
            font-family: var(--font-display);
            max-width: 13ch;
            font-size: clamp(2.7rem, 5vw, 4.75rem);
            line-height: 0.98;
            letter-spacing: -0.045em;
            font-weight: 700;
            margin: 0;
            color: var(--md-sys-color-on-surface);
          }

          p {
            margin: 0;
            max-width: 60ch;
            line-height: 1.8;
            color: var(--md-sys-color-on-surface-variant);
          }

          .intro-actions {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 18px;
            margin-top: 12px;
          }

          .intro-cta {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-height: 52px;
            padding: 0 22px;
            border-radius: 4px;
            background: var(--md-sys-color-primary);
            color: var(--md-sys-color-on-primary);
            font-size: 0.94rem;
            font-weight: 750;
            text-decoration: none;
            transition: background-color 180ms ease, transform 180ms ease;
          }

          .intro-cta:hover {
            background: #b94412;
            transform: translateY(-1px);
          }

          .intro-media {
            margin: 0;
            min-width: 0;
          }

          .intro-media img {
            display: block;
            width: 100%;
            height: auto;
            aspect-ratio: 4 / 3;
            object-fit: cover;
            border-radius: 4px;
          }

          .intro-media figcaption {
            display: flex;
            justify-content: space-between;
            gap: 18px;
            padding-top: 12px;
            color: var(--md-sys-color-on-surface-variant);
            font-size: 0.8rem;
          }

          .intro-media figcaption strong {
            color: var(--md-sys-color-primary);
            font-size: 0.75rem;
            letter-spacing: 0.09em;
            text-transform: uppercase;
          }

          .process {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 32px;
            padding: 22px 0 36px;
            border-bottom: 1px solid #d9d9d4;
          }

          .process article {
            display: grid;
            gap: 8px;
          }

          .process strong {
            color: var(--md-sys-color-primary);
            text-transform: uppercase;
            letter-spacing: 0.08em;
            font-size: 12px;
          }

          .card-container {
            display: grid;
            grid-template-columns: 1fr;
            gap: 0;
            width: 100%;
          }

          .svc-card {
            display: grid;
            grid-template-columns: 100px minmax(0, 0.8fr) minmax(0, 1.5fr) 24px;
            align-items: center;
            gap: 28px;
            min-height: 108px;
            padding: 24px 4px;
            border-radius: 0;
            text-decoration: none;
            color: inherit;
            background: transparent;
            border: 0;
            border-top: 1px solid #d9d9d4;
            transition: color 180ms ease, background-color 180ms ease;
          }

          .svc-card:hover {
            background: rgba(255, 255, 255, 0.64);
            color: var(--md-sys-color-primary);
          }

          .svc-card:focus-visible,
          .intro-cta:focus-visible {
            outline: 3px solid rgba(211, 82, 24, 0.3);
            outline-offset: 3px;
          }

          .svc-icon {
            display: none;
          }

          .svc-kicker {
            display: inline-flex;
            width: fit-content;
            padding: 0;
            border-radius: 0;
            background: transparent;
            color: var(--md-sys-color-primary);
            text-transform: uppercase;
            letter-spacing: 0.1em;
            font-size: 12px;
            font-weight: 800;
          }

          .svc-card h2 {
            margin: 0;
            font-family: var(--font-display);
            font-size: 1.3rem;
            font-weight: 700;
            line-height: 1.15;
            color: var(--md-sys-color-on-surface);
          }

          .svc-card p {
            font-size: 0.9rem;
            line-height: 1.6;
            margin: 0;
          }

          .svc-arrow {
            color: var(--md-sys-color-primary);
            font-size: 1.2rem;
            transition: transform 180ms ease;
          }

          .svc-card:hover .svc-arrow,
          .svc-card:focus-visible .svc-arrow {
            transform: translateX(4px);
          }

          @media (max-width: 800px) {
            .intro {
              grid-template-columns: 1fr;
              gap: 28px;
              padding-top: 24px;
            }

            .intro-media img {
              aspect-ratio: 16 / 10;
            }

            .process,
            .card-container {
              grid-template-columns: 1fr;
            }

            .svc-card {
              grid-template-columns: 72px 1fr 24px;
              gap: 14px;
              min-height: 88px;
              padding: 18px 2px;
            }

            .svc-card p { grid-column: 2; grid-row: 2; font-size: 0.86rem; }
            .svc-arrow { grid-column: 3; grid-row: 1 / span 2; }
          }
        </style>
        <main>
          <section class="intro">
            <div class="intro-copy">
              <span class="eyebrow">Onze diensten</span>
              <h1>Van eerste ingreep tot volledige renovatie.</h1>
              <p>Een totaalrenovatie vraagt inzicht, technische voorbereiding en afstemming tussen de werken. Ook voor een afzonderlijke ingreep bekijken we samen wat binnen uw project past.</p>
              <div class="intro-actions">
                <a class="intro-cta" href="./contact.html">Bespreek uw project</a>
              </div>
            </div>
            <figure class="intro-media">
              <img
                src="./assets/__realizations/postbaan schaffen/keuken_lot3_1200x900.webp"
                alt="Afgewerkte keukenrenovatie door Dimac in Schaffen"
                width="1200"
                height="900"
                loading="eager"
                fetchpriority="high"
                decoding="async" />
              <figcaption><strong>Keukenrenovatie</strong><span>Schaffen</span></figcaption>
            </figure>
          </section>

          <section class="process" aria-label="Onze aanpak">
            <article><strong>01 · Bekijken</strong><p>We bespreken uw woning en plannen en bekijken de technische mogelijkheden en beperkingen.</p></article>
            <article><strong>02 · Afstemmen</strong><p>U krijgt duidelijkheid over de werken, de planning en wat binnen de opdracht valt.</p></article>
            <article><strong>03 · Realiseren</strong><p>We stemmen vakmensen en werkzaamheden op elkaar af en overlopen het resultaat samen.</p></article>
          </section>

          <div class="card-container">
            ${this.services.map(
              (s) => html`
                <a
                  class="svc-card"
                  href="${s.href}">
                  <span class="svc-kicker">${s.kicker}</span>
                  <h2>${s.title}</h2>
                  <p>${s.description}</p>
                  <span class="svc-arrow" aria-hidden="true">&#8594;</span>
                </a>
              `
            )}
          </div>
        </main>
      `
    }
  }
)
