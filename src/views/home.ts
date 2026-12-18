import { html, LiteElement, property } from '@vandeurenglenn/lite'
import './../elements/eyebrow.js'
import { PRODUCTS } from '../quickscan/catalog.js'
import { formatScanPrice, dronePrice, scanPackages } from '../woningscan-catalog.js'
import { woningscanLink } from '../quickscan/links.js'
export default customElements.define(
  'home-view',
  class extends LiteElement {
    @property({ type: Number }) accessor googleRating: number | null = null
    @property({ type: Number }) accessor googleRatingCount: number | null = null

    private loadedResolve!: (value: boolean) => void
    loaded = new Promise<boolean>((resolve) => {
      this.loadedResolve = resolve
    })

    async firstRender() {
      this.loadedResolve(true)
      // Pull live Google rating for the trust bar.
      try {
        const res = await fetch('./reviews.json', { cache: 'no-cache' })
        if (res.ok) {
          const data = await res.json()
          if (typeof data.rating === 'number') this.googleRating = data.rating
          if (typeof data.ratingCount === 'number') this.googleRatingCount = data.ratingCount
        }
      } catch {
        /* silent — fall back to default trust item */
      }
    }

    render() {
      return html`
        <style>
          :host {
            display: flex;
            flex-direction: column;
            align-items: center;
            width: 100%;
            color: var(--md-sys-color-on-background);
          }

          *,
          *::before,
          *::after {
            box-sizing: border-box;
          }

          main {
            display: flex;
            flex-direction: column;
            gap: clamp(48px, 6vw, 82px);
            width: 100%;
            max-width: var(--page-max-width);
            min-width: 0;
          }

          /* ── Hero ─────────────────────────────────── */
          .hero {
            display: grid;
            grid-template-columns: repeat(12, minmax(0, 1fr));
            gap: clamp(38px, 5vw, 88px);
            align-items: center;
            min-height: 0;
            padding: clamp(28px, 4vw, 56px) 0 24px;
          }

          .hero-copy h1, .scans h2 {
            font-family: var(--font-editorial);
            font-weight: 400;
            line-height: 1.12;
          }
          .scan-link, .scans a {
            color: #983d15;
            font-weight: 700;
            font-size: .93rem;
            text-underline-offset: 4px;
          }
          .scans {
            background: #eee9df;
            padding: clamp(20px, 3vw, 44px);
            border-radius: 6px;
          }
          .scans h2 { margin: 0 0 26px; font-size: clamp(1.9rem, 3vw, 3rem); }
          .scan-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
            gap: 12px;
          }
          .scan-grid article {
            display: flex;
            flex-direction: column;
            gap: 12px;
            padding: 22px 18px;
            background: #fffdf9;
            border-top: 2px solid #bc5728;
          }
          .scan-grid h3 { margin: 0; font-size: 1.05rem; }
          .scan-grid strong { font: 1.85rem var(--font-editorial); }
          .scan-grid p { margin: 0 0 auto; line-height: 1.55; }
          .scans small { display: block; margin-top: 18px; line-height: 1.6; }
          .hero-copy {
            display: flex;
            flex-direction: column;
            padding-top: 0;
            grid-column: span 6;
          }

          custom-eyebrow {
            margin-bottom: 14px;
          }

          h1 {
            margin: 0 0 20px;
            font-family: var(--font-display);
            max-width: 15ch;
            font-size: clamp(2.75rem, 4.1vw, 4.6rem);
            font-weight: 700;
            line-height: 1.06;
            letter-spacing: var(--hero-title-letter-spacing);
            color: var(--md-sys-color-on-surface);
          }

          .lead {
            margin: 0 0 32px;
            font-size: 1.06rem;
            line-height: 1.78;
            color: var(--md-sys-color-on-surface-variant);
            max-width: 54ch;
          }

          .cta-group {
            display: flex;
            flex-wrap: wrap;
            gap: 12px;
            margin-bottom: 28px;
          }

          .cta,
          .secondary-cta {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-height: 56px;
            padding: 0 28px;
            border-radius: 4px;
            text-decoration: none;
            font-weight: 700;
            font-size: 0.97rem;
            transition:
              transform 160ms ease,
              opacity 160ms ease;
          }

          .cta {
            background: var(--md-sys-color-primary);
            color: var(--md-sys-color-on-primary);
            box-shadow: none;
          }

          .secondary-cta {
            min-height: 44px;
            padding: 0 4px;
            border: 0;
            border-radius: 0;
            background: transparent;
            color: var(--md-sys-color-primary);
            box-shadow: inset 0 -1px transparent;
          }

          .secondary-cta:hover {
            box-shadow: inset 0 -1px currentColor;
            color: var(--md-sys-color-on-surface);
          }

          .cta:hover,
          .secondary-cta:hover {
            transform: none;
            opacity: 0.9;
          }

          a:focus-visible {
            outline: 3px solid rgba(211, 82, 24, 0.3);
            outline-offset: 3px;
          }

          .trust-bar {
            display: flex;
            flex-wrap: wrap;
            gap: 0;
            padding: 22px 0;
            border-top: 1px solid #d9d9d4;
            border-bottom: 1px solid #d9d9d4;
          }

          .trust-item {
            display: inline-flex;
            align-items: baseline;
            gap: 6px;
            padding: 0 24px;
            border-right: 1px solid #d9d9d4;
            text-decoration: none;
            color: inherit;
            font-size: 0.86rem;
          }

          .trust-item:first-child { padding-left: 0; }
          .trust-item:last-child { border-right: 0; }

          a.trust-item:hover {
            color: var(--md-sys-color-primary);
          }

          .trust-item strong {
            font-size: inherit;
            font-weight: 750;
            color: var(--md-sys-color-on-surface);
          }

          .trust-item > span {
            color: var(--md-sys-color-on-surface-variant);
          }

          /* ── Media ─────────────────────────────────── */
          .hero-media {
            display: flex;
            flex-direction: column;
            position: relative;
            gap: 0;
            grid-column: span 6;
          }

          .project-figure {
            margin: 0;
            width: 100%;
          }

          .project-figure img {
            display: block;
            width: 100%;
            height: auto;
            aspect-ratio: 4 / 3;
            object-fit: cover;
            border-radius: 4px;
          }

          .media-label {
            position: static;
            display: flex;
            align-items: center;
            gap: 12px;
            padding-top: 12px;
          }

          .media-kicker {
            display: inline-flex;
            padding: 0;
            background: transparent;
            color: var(--md-sys-color-primary);
            font-size: 12px;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: 0.1em;
            white-space: nowrap;
          }

          .media-location {
            font-size: 0.88rem;
            color: var(--md-sys-color-on-surface-variant);
          }

          .section-heading {
            display: flex;
            align-items: end;
            justify-content: space-between;
            gap: 24px;
            margin-bottom: 20px;
          }

          .section-heading h2,
          .process-copy h2 {
            margin: 0;
            max-width: 19ch;
            font-family: var(--font-display);
            font-size: clamp(2rem, 2.8vw, 3rem);
            font-weight: 700;
            line-height: 1.02;
            letter-spacing: -0.035em;
          }

          .section-heading p {
            max-width: 44ch;
            margin: 0 0 5px;
            color: var(--md-sys-color-on-surface-variant);
            line-height: 1.65;
          }

          /* ── Services grid ──────────────────────────── */
          .services-grid {
            display: grid;
            grid-template-columns: 1fr;
            gap: 0;
            margin-top: 0;
          }

          .svc-tile {
            display: grid;
            grid-template-columns: 40px minmax(0, 0.85fr) minmax(0, 1.4fr) 24px;
            align-items: center;
            gap: 24px;
            min-height: 96px;
            padding: 22px 4px;
            border-top: 1px solid #d9d9d4;
            border-radius: 0;
            background: transparent;
            text-decoration: none;
            color: var(--md-sys-color-on-surface);
            transition:
              background 180ms ease,
              border-color 180ms ease,
              transform 180ms ease;
          }

          .svc-tile:hover {
            background: transparent;
            transform: none;
            color: var(--md-sys-color-primary);
          }

          .svc-number {
            color: var(--md-sys-color-primary);
            font-size: 0.78rem;
            font-weight: 750;
            letter-spacing: 0.08em;
          }

          .svc-label {
            font-size: 1.18rem;
            font-weight: 700;
            line-height: 1.3;
          }

          .svc-detail {
            color: var(--md-sys-color-on-surface-variant);
            font-size: 0.94rem;
            line-height: 1.55;
          }

          .svc-arrow {
            color: var(--md-sys-color-primary);
            font-size: 1.2rem;
            transition: transform 180ms ease;
          }

          .svc-tile:hover .svc-arrow {
            transform: translateX(4px);
          }

          .featured-project {
            display: grid;
            grid-template-columns: minmax(280px, 0.82fr) minmax(420px, 1.18fr);
            align-items: stretch;
            min-height: 560px;
            background: #191a18;
            color: #ffffff;
          }

          .featured-copy {
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            gap: 36px;
            padding: clamp(36px, 5vw, 68px);
          }

          .featured-copy custom-eyebrow {
            --md-sys-color-primary: #f2763f;
          }

          .featured-copy h2 {
            max-width: 11ch;
            margin: 0;
            font-family: var(--font-display);
            font-size: clamp(2.4rem, 3.8vw, 4.1rem);
            font-weight: 700;
            line-height: 1;
            letter-spacing: -0.045em;
            color: #ffffff;
          }

          .featured-copy p {
            max-width: 38ch;
            margin: 20px 0 0;
            color: #b9bbb5;
            line-height: 1.7;
          }

          .project-scope {
            display: flex;
            flex-wrap: wrap;
            gap: 8px 18px;
            padding-top: 22px;
            border-top: 1px solid #393a36;
            color: #d5d6d1;
            font-size: 0.78rem;
            font-weight: 650;
          }

          .featured-link {
            display: inline-flex;
            align-items: center;
            gap: 10px;
            width: fit-content;
            color: #ffffff;
            font-weight: 700;
            text-decoration: none;
          }

          .featured-link span {
            color: #f2763f;
            transition: transform 180ms ease;
          }

          .featured-link:hover span { transform: translateX(4px); }

          .featured-copy > div:last-child {
            display: grid;
            gap: 20px;
          }

          .featured-image {
            margin: 0;
            min-width: 0;
            min-height: 100%;
            overflow: hidden;
          }

          .featured-image img {
            display: block;
            width: 100%;
            height: 100%;
            min-height: 560px;
            object-fit: cover;
            object-position: center;
            transition: transform 500ms cubic-bezier(0.22, 1, 0.36, 1);
          }

          .featured-project:hover .featured-image img { transform: scale(1.015); }

          .project-selection {
            display: grid;
            gap: 22px;
          }

          .project-grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: clamp(22px, 3vw, 38px);
          }

          .project-card {
            display: flex;
            min-width: 0;
            flex-direction: column;
            overflow: hidden;
            color: #ffffff;
            text-decoration: none;
            background: #191a18;
            transition: transform 240ms ease, box-shadow 240ms ease;
          }

          .project-card:hover {
            transform: translateY(-3px);
            box-shadow: 0 22px 48px rgba(25, 26, 24, 0.16);
          }

          .project-card figure {
            margin: 0;
            overflow: hidden;
            aspect-ratio: 16 / 10;
            background: #e7e5df;
          }

          .project-card img {
            display: block;
            width: 100%;
            height: 100%;
            object-fit: cover;
            object-position: center;
            transition: transform 420ms cubic-bezier(0.22, 1, 0.36, 1);
          }

          .project-card:hover img { transform: scale(1.018); }

          .project-card-copy {
            display: flex;
            flex: 1;
            flex-direction: column;
            justify-content: space-between;
            gap: 30px;
            padding: clamp(26px, 3vw, 42px);
          }

          .project-card-copy > div {
            display: grid;
            gap: 14px;
          }

          .project-meta {
            display: flex;
            justify-content: space-between;
            gap: 18px;
          }

          .project-meta span {
            color: #f2763f;
            font-size: 0.75rem;
            font-weight: 800;
            letter-spacing: 0.09em;
            text-transform: uppercase;
          }

          .project-meta small {
            color: #b9bbb5;
            font-size: 0.82rem;
          }

          .project-card h3 {
            margin: 0;
            font-family: var(--font-display);
            font-size: clamp(1.65rem, 2.5vw, 2.45rem);
            line-height: 1.03;
            letter-spacing: -0.035em;
            color: #ffffff;
          }

          .project-card p {
            margin: 0;
            max-width: 54ch;
            color: #b9bbb5;
            font-size: 0.94rem;
            line-height: 1.65;
          }

          .project-card-footer {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 18px;
            padding-top: 20px;
            border-top: 1px solid #393a36;
            color: #ffffff;
            font-size: 0.88rem;
            font-weight: 750;
          }

          .project-card-footer span:last-child {
            color: #f2763f;
            font-size: 1.1rem;
            transition: transform 180ms ease;
          }

          .project-card:hover .project-card-footer span:last-child {
            transform: translateX(4px);
          }

          .process {
            display: grid;
            grid-template-columns: 0.72fr 1.28fr;
            gap: clamp(32px, 6vw, 88px);
            padding: clamp(44px, 6vw, 76px) 0;
            border-top: 1px solid #d9d9d4;
            border-bottom: 1px solid #d9d9d4;
            border-radius: 0;
            background: transparent;
          }

          .process-copy {
            display: grid;
            align-content: start;
            gap: 20px;
          }

          .process-copy p {
            margin: 0;
            max-width: 42ch;
            color: var(--md-sys-color-on-surface-variant);
            line-height: 1.7;
          }

          .text-link {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            width: fit-content;
            color: var(--md-sys-color-on-surface);
            font-weight: 800;
            text-decoration: none;
          }

          .steps {
            display: grid;
            gap: 0;
          }

          .step {
            display: grid;
            grid-template-columns: 52px 1fr;
            gap: 18px;
            padding: 22px 0;
            border-bottom: 1px solid #d8d8d2;
          }

          .step:first-child { padding-top: 0; }
          .step:last-child { padding-bottom: 0; border-bottom: 0; }
          .step-number { color: var(--md-sys-color-primary); font-weight: 800; }
          .step strong { display: block; margin-bottom: 5px; font-size: 1.05rem; }
          .step p { margin: 0; color: var(--md-sys-color-on-surface-variant); line-height: 1.55; }

          .closing-cta {
            display: grid;
            grid-template-columns: 1fr auto;
            align-items: end;
            gap: 32px;
            padding: clamp(38px, 6vw, 72px) 0 12px;
            border-top: 1px solid #d9d9d4;
          }

          .closing-cta h2 {
            max-width: 13ch;
            margin: 0;
            font-family: var(--font-display);
            font-size: clamp(2.35rem, 4vw, 4.2rem);
            font-weight: 700;
            line-height: 1;
            letter-spacing: -0.045em;
          }

          .closing-action {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-height: 54px;
            padding: 0 24px;
            border-radius: 4px;
            background: var(--md-sys-color-primary);
            color: #ffffff;
            font-weight: 700;
            text-decoration: none;
          }

          .faq {
            display: grid;
            grid-template-columns: 0.72fr 1.28fr;
            gap: clamp(32px, 6vw, 88px);
          }

          .faq-list details { border-bottom: 1px solid #d9d9d4; }
          .faq-list summary {
            padding: 22px 0;
            cursor: pointer;
            font-size: 1.05rem;
            font-weight: 650;
            line-height: 1.5;
          }
          .faq-list summary::marker { color: var(--md-sys-color-primary); }
          .faq-list summary:focus-visible {
            outline: 2px solid var(--md-sys-color-primary);
            outline-offset: 4px;
          }
          .faq-list details[open] summary { color: var(--md-sys-color-primary); }
          .faq-list p {
            margin: 0;
            padding: 0 0 22px;
            max-width: 62ch;
            line-height: 1.7;
            color: var(--md-sys-color-on-surface-variant);
          }
          .closing-copy {
            max-width: 48ch;
            margin: 20px 0 0;
            line-height: 1.7;
            color: var(--md-sys-color-on-surface-variant);
          }

          /* ── Responsive ─────────────────────────────── */

          @media (max-width: 1100px) {
            .hero {
              grid-template-columns: 1fr;
              gap: 32px;
            }

            .hero-media {
              width: 100%;
              grid-column: 1;
            }

            .hero { min-height: auto; }

            .hero-copy { grid-column: 1; max-width: 720px; }

            .process, .faq { grid-template-columns: 1fr; }

            .closing-cta { grid-template-columns: 1fr; align-items: start; }

            .featured-project { grid-template-columns: 1fr; }
            .featured-image { order: -1; }
            .featured-image img { min-height: 0; aspect-ratio: 16 / 9; }

            .section-heading { align-items: start; flex-direction: column; }

            h1 { max-width: 12ch; }

            .services-grid {
              grid-template-columns: 1fr;
            }

            .project-grid { grid-template-columns: 1fr; }
          }

          @media (max-width: 600px) {
            .trust-bar {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 10px 16px;
              padding: 18px 0;
            }

            .trust-item {
              display: flex;
              flex-direction: column;
              gap: 2px;
              padding: 0;
              border-right: 0;
              font-size: 0.75rem;
            }

            main {
              gap: 36px;
            }

            .hero {
              padding-top: 16px;
              gap: 18px;
            }

            .hero-copy {
              padding-top: 0;
            }

            .lead {
              font-size: 0.96rem;
              line-height: 1.65;
              margin-bottom: 20px;
            }

            .cta-group {
              margin-bottom: 24px;
              flex-direction: row;
              flex-wrap: nowrap;
              gap: 10px;
            }

            .cta {
              width: auto;
              min-height: 52px;
              padding: 0 18px;
            }

            .secondary-cta {
              width: auto;
              min-height: 52px;
              padding: 0;
              border: 0;
              background: transparent;
              color: var(--md-sys-color-primary);
            }

            .cta,
            .secondary-cta {
              flex: 0 1 auto;
              white-space: nowrap;
              font-size: 0.88rem;
            }

            custom-eyebrow {
              margin-bottom: 14px;
            }

            .services-grid {
              gap: 0;
              margin-top: 0;
            }

            .svc-tile {
              grid-template-columns: 32px 1fr 24px;
              gap: 12px;
              min-height: 78px;
              padding: 16px 2px;
            }

            .svc-label {
              font-size: 1rem;
            }

            .svc-detail {
              display: block;
              grid-column: 2;
              grid-row: 2;
              font-size: 0.86rem;
            }
            .svc-arrow { grid-column: 3; grid-row: 1 / span 2; }
            .svc-number { align-self: start; padding-top: 3px; }

            .featured-project { min-height: 0; }
            .featured-copy { padding: 28px 22px 32px; gap: 28px; }
            .featured-copy h2 { font-size: clamp(2rem, 9vw, 2.65rem); }
            .featured-image img { aspect-ratio: 4 / 3; }

            .project-card figure { aspect-ratio: 16 / 11; }
            .project-card-copy { padding: 28px 22px 30px; }
            .project-card h3 { font-size: clamp(1.8rem, 8vw, 2.25rem); }

            .closing-cta h2 { font-size: clamp(2rem, 9vw, 2.65rem); }
            .closing-action { width: fit-content; }

            h1 {
              max-width: 15ch;
              font-size: clamp(2.3rem, 9.4vw, 2.75rem);
              line-height: 1.04;
              letter-spacing: -0.045em;
              margin-bottom: 18px;
            }

            .section-heading h2,
            .process-copy h2 {
              max-width: 16ch;
              font-size: clamp(1.8rem, 7.8vw, 2.2rem);
              line-height: 1.04;
            }

            .section-heading p,
            .process-copy p {
              font-size: 0.94rem;
            }

            .media-label { left: 12px; bottom: 12px; }
          }

          @media (prefers-reduced-motion: reduce) {
            .featured-image img,
            .featured-link span,
            .svc-arrow { transition: none; }
          }
        </style>

        <main>
          <div class="hero">
            <div class="hero-copy">
              <custom-eyebrow>Renovatie & vastgoed · regio Diest</custom-eyebrow>
              <h1>Renoveren met overzicht.</h1>
              <p class="lead">
                Van een nieuwe badkamer tot een volledige renovatie. Eén team plant en
                coördineert de werken, van de eerste leidingen tot de laatste afwerking.
              </p>
              <div class="cta-group">
                <a
                  class="cta"
                  href="./contact.html"
                  >Offerte aanvragen</a
                >
                <a
                  class="secondary-cta"
                  href="./quickscan.html"
                  >Gratis Quickscan</a
                >
              </div>
              <a class="scan-link" href="./woningscan.html">Woningscan ter plaatse vanaf ${formatScanPrice(Math.min(...scanPackages.map(item => item.price)))} incl. btw →</a>
            </div>

            <div class="hero-media">
              <figure class="project-figure">
                <img
                  src="./assets/__realizations/postbaan schaffen/badkamer_lot3_1200x900.webp"
                  alt="Nieuwe badkamer door Dimac in Schaffen"
                  width="1200"
                  height="900"
                  loading="eager"
                  fetchpriority="high"
                  decoding="async" />
              </figure>
              <div class="media-label">
                <span class="media-kicker">Badkamer</span>
                <span class="media-location">Schaffen</span>
              </div>
            </div>
          </div>

          <div class="trust-bar" aria-label="Waarom klanten voor Dimac kiezen">
            <span class="trust-item"><strong>20+ jaar</strong><span>bouwervaring</span></span>
            <a class="trust-item" href="./reviews.html"><strong>${this.googleRating ? `${this.googleRating.toLocaleString('nl-BE')} / 5` : 'Google'}</strong><span>${this.googleRatingCount ? `${this.googleRatingCount} reviews` : 'klantreviews'}</span></a>
            <span class="trust-item"><strong>Regio Diest</strong><span>van dichtbij opgevolgd</span></span>
            <span class="trust-item"><strong>Eén verantwoordelijke</strong><span>voor uw hele project</span></span>
          </div>

          <section class="scans" aria-labelledby="scan-title">
            <custom-eyebrow>Voor aankoop of renovatie</custom-eyebrow>
            <h2 id="scan-title">Wat heeft uw woning nodig?</h2>
            <div class="scan-grid">
              ${PRODUCTS.map(product => html`
                <article>
                  <h3>${product.shortTitle}</h3>
                  <strong>${product.price ? formatScanPrice(product.price) : 'Gratis'}</strong>
                  <p>${product.summary}</p>
                  ${product.availability === 'available' && product.ctaTo
                    ? html`<a href=${product.id === 'quickscan' ? './quickscan.html' : woningscanLink(product.ctaTo)}>${product.cta} →</a>`
                    : html`<span>Binnenkort beschikbaar</span>`}
                </article>
              `)}
            </div>
            <small>Alle prijzen zijn inclusief 21% btw. Bij een bezoek kunt u een drone-dakscreening aanvragen voor ${formatScanPrice(dronePrice)} extra.</small>
          </section>

          <section class="services" aria-labelledby="services-title">
            <div class="section-heading">
              <h2 id="services-title">Alles wat uw project nodig heeft.</h2>
              <p>Bij onze eigen vastgoedprojecten stemmen we indeling, technieken en afwerking al op elkaar af vóór de eerste werken. Zo bereiden we ook uw renovatie voor.</p>
              <a class="text-link" href="./vastgoedontwikkeling.html">Bekijk onze aanpak voor vastgoedontwikkeling →</a>
            </div>
            <div class="services-grid">
                ${[
                  { number: '01', label: 'Totaalrenovatie', detail: 'Van technische voorbereiding tot een samenhangende uitvoering.', href: './totaalrenovatie.html' },
                  { number: '02', label: 'Badkamer', detail: 'Van leidingen en waterdichting tot meubels en tegelwerk.', href: './badkamerrenovatie.html' },
                  { number: '03', label: 'Keuken', detail: 'Een praktische indeling met correct geïntegreerde technieken.', href: './keukenrenovatie.html' },
                  { number: '04', label: 'Elektriciteit', detail: 'Nieuwe installaties, uitbreidingen en vernieuwing volgens de norm.', href: './elektriciteit.html' },
                  { number: '05', label: 'Sanitair', detail: 'Leidingen, toestellen en verwarming zorgvuldig geïnstalleerd.', href: './sanitair.html' },
                  { number: '06', label: 'Automatisatie', detail: 'Verlichting, klimaat, energie en beveiliging samen in Home Assistant.', href: './automatisatie.html' },
                  { number: '07', label: 'Hernieuwbare energie', detail: 'Energieoplossingen afgestemd op isolatie, verbruik en bestaande technieken.', href: './hernieuwbare-energie.html' },
                  { number: '08', label: 'Binnenafwerking', detail: 'Gyproc, schilderwerken en vloeren als verzorgd sluitstuk van de werken.', href: './afwerking.html' },
                  { number: '09', label: 'Nieuwbouw', detail: 'Van bouwplan en ruwbouw tot technieken, afwerking en oplevering.', href: './nieuwbouw.html' }
                ].map(
                  (s) => html`
                    <a
                      class="svc-tile"
                      href="${s.href}">
                      <span class="svc-number">${s.number}</span>
                      <span class="svc-label">${s.label}</span>
                      <span class="svc-detail">${s.detail}</span>
                      <span class="svc-arrow" aria-hidden="true">&#8594;</span>
                    </a>
                  `
                )}
            </div>
          </section>

          <section class="featured-project" aria-labelledby="featured-title">
            <div class="featured-copy">
              <div>
                <custom-eyebrow>Uitgelicht project · Diest</custom-eyebrow>
                <h2 id="featured-title">Een leefruimte waarin alles samenkomt.</h2>
                <p>In deze woning brachten we keuken, technieken, verlichting, vloer en afwerking samen in één consequente uitvoering.</p>
              </div>
              <div>
                <div class="project-scope" aria-label="Onderdelen van het project">
                  <span>Keuken</span><span>Badkamer</span><span>Technieken</span><span>Afwerking</span>
                </div>
                <a class="featured-link" href="./realizations.html">Bekijk onze realisaties <span aria-hidden="true">&#8594;</span></a>
              </div>
            </div>
            <figure class="featured-image">
              <img src="./assets/__realizations/sintjansstraat diest/IMG_1345_1200x900.webp" alt="Afgewerkte open keuken en leefruimte door Dimac" width="1200" height="900" loading="lazy" decoding="async" />
            </figure>
          </section>

          <section class="project-selection" aria-label="Meer realisaties">
            <div class="project-grid">
              <a class="project-card" href="./realizations.html">
                <figure>
                  <img src="./assets/__realizations/oudebaan schulen/IMG-20201207-WA0019_1200x900.webp" alt="Afgewerkte badkamerrenovatie door Dimac in Schulen" width="1200" height="900" loading="lazy" decoding="async" />
                </figure>
                <div class="project-card-copy">
                  <div>
                    <div class="project-meta"><span>Badkamer</span><small>Schulen</small></div>
                    <h3>Een badkamer die rust brengt.</h3>
                    <p>Sanitair, verlichting, tegelwerk en maatmeubilair vormen één rustig en onderhoudsvriendelijk geheel.</p>
                  </div>
                  <div class="project-card-footer"><span>Bekijk onze realisaties</span><span aria-hidden="true">&#8594;</span></div>
                </div>
              </a>
              <a class="project-card" href="./realizations.html">
                <figure>
                  <img src="./assets/__realizations/oudebaan schulen/IMG_7618_1200x900.webp" alt="Uitgebreide en gerenoveerde woning door Dimac in Schulen" width="1200" height="900" loading="lazy" decoding="async" />
                </figure>
                <div class="project-card-copy">
                  <div>
                    <div class="project-meta"><span>Woninguitbreiding</span><small>Schulen</small></div>
                    <h3>Meer ruimte, één geheel.</h3>
                    <p>De bestaande woning, nieuwe uitbreiding en technieken werden in één uitvoerbare werfplanning samengebracht.</p>
                  </div>
                  <div class="project-card-footer"><span>Bekijk onze realisaties</span><span aria-hidden="true">&#8594;</span></div>
                </div>
              </a>
            </div>
          </section>

          <section class="process" aria-labelledby="process-title">
            <div class="process-copy">
              <custom-eyebrow>Van idee tot oplevering</custom-eyebrow>
              <h2 id="process-title">Zo pakken we het aan.</h2>
              <p>Een goede renovatie begint met inzicht in de woning, de technische mogelijkheden en de juiste volgorde van werken.</p>
              <a class="text-link" href="./werkwijze.html">Ontdek onze werkwijze <span aria-hidden="true">&#8594;</span></a>
            </div>
            <div class="steps">
              <div class="step"><span class="step-number">01</span><div><strong>We luisteren</strong><p>We bespreken uw woning, plannen, budget en verwachtingen.</p></div></div>
              <div class="step"><span class="step-number">02</span><div><strong>We maken een duidelijk plan</strong><p>Keuzes, timing en vakmensen worden afgestemd op wat technisch mogelijk is.</p></div></div>
              <div class="step"><span class="step-number">03</span><div><strong>We voeren uit en volgen op</strong><p>Eén verantwoordelijke bewaakt de werf, communiceert en levert verzorgd op.</p></div></div>
            </div>
          </section>

          <section class="faq" aria-labelledby="faq-title">
            <div class="process-copy">
              <custom-eyebrow>Voor u begint</custom-eyebrow>
              <h2 id="faq-title">Veelgestelde vragen.</h2>
              <p>U hoeft nog niet alles beslist of uitgetekend te hebben om contact op te nemen.</p>
            </div>
            <div class="faq-list">
              <details>
                <summary>Doen jullie ook kleinere werken?</summary>
                <p>Ja. Een badkamer, keuken, elektriciteit, sanitair of binnenafwerking kan ook apart. Stuur ons kort door wat er moet gebeuren. Dan laten we weten of het binnen onze aanpak en planning past.</p>
              </details>
              <details>
                <summary>Wat hebben jullie nodig om mijn vraag te bekijken?</summary>
                <p>Het adres, enkele foto’s en een korte uitleg zijn meestal genoeg voor een eerste gesprek. Hebt u al plannen, afmetingen of een gewenste startdatum? Stuur die gerust mee.</p>
              </details>
              <details>
                <summary>Mijn plannen zijn nog vaag. Heeft contact opnemen al zin?</summary>
                <p>Zeker. De gratis Quickscan geeft online een eerste inzicht op basis van uw antwoorden. Voor een beoordeling van zichtbare onderdelen ter plaatse kunt u een woningscan aanvragen.</p>
                <p><a class="text-link" href="./woningscan.html">Meer over de woningscan</a></p>
              </details>
            </div>
          </section>

          <section class="closing-cta" aria-labelledby="closing-title">
            <div>
              <custom-eyebrow>Uw project</custom-eyebrow>
              <h2 id="closing-title">Uw project bespreken?</h2>
              <p class="closing-copy">Of u nu een woning wilt kopen of renoveren: vertel ons wat u wilt bereiken. Samen bekijken we welke eerste stap past.</p>
            </div>
            <a class="closing-action" href="./contact.html">Vertel ons over uw project</a>
          </section>
        </main>
      `
    }
  }
)
