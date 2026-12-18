import { html, LiteElement } from '@vandeurenglenn/lite'
import premiumStyles from './../elements/styles/premium-page.css' with { type: 'css' }
import { dronePrice, formatScanPrice, scanPackages } from '../woningscan-catalog.js'
import { PRODUCTS } from '../quickscan/catalog.js'
import { functionsUrl, publishableKey } from '../dimac-api.js'
import { currentScanParams, reportReference } from '../quickscan/links.js'

const situationIntro = {
  kopen: {
    title: 'Een woning op het oog?',
    description: 'Krijg vóór uw aankoop zicht op bouwkundige aandachtspunten en mogelijke renovatieprioriteiten. Voor een bezoek hebt u toestemming nodig om de woning te betreden.'
  },
  renoveren: {
    title: 'Waar begint uw renovatie?',
    description: 'Breng in kaart welke werken voorrang hebben en wat samen gepland kan worden. Zo kunt u beslissen welke werken u eerst laat uitvoeren.'
  }
}

export default customElements.define(
  'woningscan-view',
  class extends LiteElement {
    static styles = [premiumStyles]
    private loadedResolve!: (value: boolean) => void
    loaded = new Promise<boolean>((resolve) => {
      this.loadedResolve = resolve
    })

    faq = [
      {
        q: 'Wat kosten de scans?',
        a: `De Quickscan is gratis en gebeurt online. De Woningscan kost ${formatScanPrice(scanPackages[0].price)} en Woningscan Plus ${formatScanPrice(scanPackages[1].price)}, inclusief 21% btw.`
      },
      {
        q: 'Moet ik daarna ook met Dimac werken?',
        a: 'Nee. De woningscan is een zelfstandige dienst. U beslist zelf wat u met het advies doet.'
      },
      {
        q: 'Is een kostenraming inbegrepen?',
        a: 'Nee. De Quickscan geeft geen renovatiebudget. Ook de Woningscan en Woningscan Plus bevatten standaard geen uitgebreide kostenraming.'
      },
      {
        q: 'Vervangt de scan een wettelijke keuring?',
        a: 'Nee. De scan is een visuele, niet-destructieve screening en vervangt geen wettelijke keuring, EPC, asbestattest, stabiliteitsstudie of architectenonderzoek.'
      }
    ]

    private startedAt = Date.now()
    private requestId = ''
    private previousRequest = ''

    private applyReferral = () => {
      const params = currentScanParams()
      const packageId = params.get('pakket')
      const selected = scanPackages.find((item) => item.id === packageId)
      const select = this.shadowRoot?.querySelector<HTMLSelectElement>('[name="packageId"]')
      if (selected && select) {
        select.value = selected.id
        this.updateTotal()
      }
      const section = params.get('sectie')
      if (section === 'pakketten' || section === 'aanvraag') {
        queueMicrotask(() => this.shadowRoot?.querySelector(`#${section}`)?.scrollIntoView({ block: 'start' }))
      }
    }

    private renderIntro() {
      const situation = currentScanParams().get('situatie')
      const intro = situation === 'kopen' || situation === 'renoveren' ? situationIntro[situation] : undefined
      return intro
        ? html`<h1>${intro.title}</h1><p>${intro.description}</p>`
        : html`<h1>Scan uw woning met inzicht.</h1>`
    }

    private choosePackage = (id: string) => {
      const select = this.shadowRoot?.querySelector<HTMLSelectElement>('[name="packageId"]')
      if (!select) return
      select.value = id
      this.updateTotal()
      this.shadowRoot?.querySelector('#aanvraag')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      select.focus({ preventScroll: true })
    }

    private updateTotal = () => {
      const form = this.shadowRoot?.querySelector<HTMLFormElement>('form')
      const total = this.shadowRoot?.querySelector<HTMLElement>('[data-total]')
      if (!form || !total) return
      const status = form.querySelector<HTMLElement>('[data-status]')
      if (status) status.textContent = ''
      const values = new FormData(form)
      const selected = scanPackages.find((item) => item.id === values.get('packageId'))
      total.textContent = selected
        ? `Totaal: ${formatScanPrice(selected.price + (values.has('drone') ? dronePrice : 0))} inclusief 21% btw`
        : 'Kies een pakket om het totaal te zien.'
    }

    private submit = async (event: SubmitEvent) => {
      event.preventDefault()
      const form = event.currentTarget as HTMLFormElement
      const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]')
      const status = form.querySelector<HTMLElement>('[data-status]')
      if (!submit || !status || submit.disabled) return

      const values = new FormData(form)
      const packageId = String(values.get('packageId') || '')
      if (!scanPackages.some((item) => item.id === packageId)) {
        status.textContent = 'Kies een geldig pakket.'
        return
      }
      const request = {
        type: 'woningscan',
        name: String(values.get('name') || '').trim(),
        email: String(values.get('email') || '').trim(),
        phone: String(values.get('phone') || '').trim(),
        address: String(values.get('address') || '').trim(),
        timing: String(values.get('timing') || '').trim(),
        message: String(values.get('message') || '').trim(),
        packageId,
        drone: values.has('drone'),
        reportRef: reportReference(currentScanParams().get('rapport')),
        website: String(values.get('website') || ''),
        startedAt: this.startedAt
      }
      if (!request.name || !request.address) {
        status.textContent = 'Vul uw naam en het adres van de woning in.'
        return
      }
      const signature = JSON.stringify(request)
      if (!this.requestId || this.previousRequest !== signature) {
        this.requestId = crypto.randomUUID()
        this.previousRequest = signature
      }

      submit.disabled = true
      status.textContent = 'Uw aanvraag wordt verzonden…'
      try {
        const response = await fetch(`${functionsUrl}/contact-submit`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', apikey: publishableKey },
          body: JSON.stringify({ ...request, id: this.requestId })
        })
        const result: { ok?: boolean; saved?: boolean; duplicate?: boolean; ownerStatus?: string; confirmationStatus?: string; error?: string } = await response.json()
        if (!response.ok || !result.ok || !result.saved) {
          status.textContent = result.error || 'Uw aanvraag kon niet worden bevestigd. Probeer opnieuw of mail info@dimac.be.'
          return
        }
        form.reset()
        this.updateTotal()
        this.requestId = ''
        this.previousRequest = ''
        this.startedAt = Date.now()
        if (result.duplicate) {
          status.textContent = 'Uw aanvraag was al geregistreerd. De status van de e-mailbevestiging is niet bekend.'
        } else if (result.ownerStatus !== 'accepted') {
          status.textContent = 'Uw aanvraag is geregistreerd, maar de e-mailmelding aan Dimac kon niet worden bevestigd. Neem zo nodig contact op via info@dimac.be.'
        } else if (result.confirmationStatus !== 'accepted') {
          status.textContent = 'Uw aanvraag is geregistreerd, maar de bevestigingsmail kon niet worden verstuurd.'
        } else {
          status.textContent = 'Uw aanvraag is geregistreerd. De bevestigingsmail is aangeboden aan de maildienst; aflevering is nog niet bevestigd.'
        }
      } catch {
        status.textContent = 'Uw aanvraag kon niet worden bevestigd. Uw gegevens blijven staan. Probeer opnieuw of mail info@dimac.be.'
      } finally {
        submit.disabled = false
      }
    }

    async firstRender(): Promise<void> {
      this.applyReferral()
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

          #aanvraag, #pakketten { scroll-margin-top: 88px; }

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
            font-size: 1rem;
            font-weight: 700;
          }

          p,
          li {
            margin: 0;
            line-height: 1.75;
            color: var(--md-sys-color-on-surface-variant);
          }

          ul {
            margin: 0;
            padding: 0;
            list-style: none;
            display: grid;
            gap: 10px;
          }

          ul li::before {
            content: '→';
            color: var(--md-sys-color-primary);
            margin-right: 10px;
            font-weight: 700;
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

          /* Two-col info blocks */
          .two-col {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
          }

          .info-block {
            padding: 24px;
            border-radius: 12px;
            background: #ffffff;
            border: 1px solid #e2e2dd;
            display: grid;
            gap: 12px;
          }

          /* Steps */
          .steps {
            display: grid;
            grid-template-columns: repeat(4, minmax(0, 1fr));
            gap: 14px;
          }

          .step {
            display: grid;
            gap: 10px;
            padding: 20px;
            border-radius: 12px;
            background: #ffffff;
            border: 1px solid rgba(168, 84, 39, 0.18);
            position: relative;
            transition:
              transform 180ms ease,
              border-color 180ms ease,
              background 180ms ease;
          }

          .step:hover {
            transform: translateY(-3px);
            border-color: rgba(168, 84, 39, 0.4);
            background: #fff8f4;
          }

          .step-num {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 40px;
            height: 40px;
            border-radius: 12px;
            background: var(--md-sys-color-primary);
            color: var(--md-sys-color-on-primary);
            font-size: 1rem;
            font-weight: 800;
            font-family: var(--font-display);
            line-height: 1;
            box-shadow: 0 4px 12px rgba(120, 57, 24, 0.35);
          }

          /* FAQ */
          .faq {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
          }

          .faq-item {
            display: grid;
            gap: 6px;
          }

          .package-price {
            color: var(--md-sys-color-on-surface);
            font-size: 1.5rem;
            font-weight: 800;
          }

          button.btn {
            border: 0;
            cursor: pointer;
            width: fit-content;
          }

          form {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 18px;
            max-width: 760px;
          }

          label {
            display: grid;
            gap: 6px;
            color: var(--md-sys-color-on-surface);
            font-weight: 700;
          }

          input:not([type='checkbox']),
          select,
          textarea {
            box-sizing: border-box;
            width: 100%;
            min-height: 48px;
            padding: 12px;
            border: 1px solid #cfcfc9;
            border-radius: 4px;
            background: #fff;
            color: var(--md-sys-color-on-surface);
            font: inherit;
          }

          textarea { resize: vertical; }
          .wide { grid-column: 1 / -1; }
          .checkbox { display: flex; align-items: flex-start; gap: 10px; font-weight: 400; }
          .checkbox input { margin-top: 5px; }
          .honeypot { position: absolute; left: -10000px; }

          @media (max-width: 900px) {
            .two-col,
            .faq {
              grid-template-columns: 1fr;
            }
            .steps {
              grid-template-columns: 1fr 1fr;
            }
          }

          @media (max-width: 560px) {
            .steps, form {
              grid-template-columns: 1fr;
            }
          }
        </style>

        <main>
          <section class="hero">
            <span class="eyebrow">Woningscan</span>
            ${this.renderIntro()}
            <p>
              De gratis Quickscan geeft u online een eerste inzicht op basis van uw antwoorden.
              Bij een Woningscan ter plaatse bekijken we zichtbare bouwkundige en technische
              aandachtspunten en ontvangt u een digitaal rapport met renovatieprioriteiten.
            </p>
            <div class="cta-row">
              <a class="btn btn-primary" href="./quickscan.html">Start de gratis Quickscan</a>
              <a
                class="btn btn-secondary"
                href="./woningscan.html?sectie=pakketten"
                @click=${(event: Event) => { event.preventDefault(); this.shadowRoot?.querySelector('#pakketten')?.scrollIntoView({ behavior: 'smooth' }) }}
                >Bekijk de pakketten</a>
              <a
                class="btn btn-secondary"
                href="./contact.html"
                >Vraag een offerte aan</a
              >
            </div>
          </section>

          <section>
            <h2>Wat krijgt u na een bezoek?</h2>
            <div class="two-col">
              <div class="info-block">
                <h3>Een digitaal rapport</h3>
                <ul>
                  <li>Zichtbare onderdelen van dak, gevel en technieken</li>
                  <li>Aandachtspunten zoals vocht en zichtbare scheuren</li>
                  <li>Renovatieprioriteiten en mogelijke vervolgstappen</li>
                </ul>
              </div>
              <div class="info-block">
                <h3>Geschikt voor</h3>
                <ul>
                  <li>Woningen die u wil renoveren</li>
                  <li>Woningen die u overweegt te kopen, met toestemming voor toegang</li>
                  <li>Projecten waarbij u renovatieprioriteiten wilt bepalen</li>
                  <li>Totaalrenovaties in voorbereiding</li>
                </ul>
              </div>
            </div>
            <p>Een woningscan is een visuele, niet-destructieve inspectie. Wat we kunnen beoordelen hangt af van de zichtbaarheid en bereikbaarheid; verborgen gebreken kunnen niet worden uitgesloten.</p>
          </section>

          <section id="pakketten">
            <h2>Vergelijk de vier mogelijkheden</h2>
            <div class="two-col">
              ${PRODUCTS.filter(product => product.delivery === 'online').map(product => html`
                <div class="info-block">
                  <h3>${product.shortTitle}</h3>
                  <p class="package-price">
                    ${product.price ? html`${formatScanPrice(product.price)} <small>incl. 21% btw</small>` : 'Gratis'}
                  </p>
                  <p>${product.description}</p>
                  ${product.availability === 'available' && product.id === 'quickscan'
                    ? html`<a class="btn btn-primary" href="./quickscan.html">${product.cta}</a>`
                    : html`<p>Binnenkort beschikbaar</p>`}
                </div>
              `)}
              ${scanPackages.map((item) => html`
                <div class="info-block">
                  <h3>${item.name}</h3>
                  <p class="package-price">${formatScanPrice(item.price)} <small>incl. 21% btw</small></p>
                  <p>${item.description}</p>
                  <ul>${item.includes.map((entry) => html`<li>${entry}</li>`)}</ul>
                  <button class="btn btn-primary" type="button" @click=${() => this.choosePackage(item.id)}>Vraag ${item.name} aan</button>
                </div>
              `)}
            </div>
            <p>Optioneel bij beide pakketten: drone-dakscreening voor ${formatScanPrice(dronePrice)} incl. 21% btw. De uitvoering hangt af van het weer, vliegveiligheid, privacy, de geldende droneregels en de bereikbaarheid.</p>
          </section>

          <section>
            <h2>Hoe verloopt een woningscan?</h2>
            <div class="steps">
              ${[
                'Kies uw woningscan',
                'Plan het woningbezoek',
                'Visuele inspectie ter plaatse',
                'Ontvang uw digitaal rapport'
              ].map(
                (title, i) =>
                  html`<div class="step">
                    <span class="step-num">0${i + 1}</span>
                    <h3>${title}</h3>
                  </div>`
              )}
            </div>
          </section>

          <section>
            <h2>Veelgestelde vragen</h2>
            <div class="faq">
              ${this.faq.map(
                (item) => html`
                  <div class="faq-item">
                    <h3>${item.q}</h3>
                    <p>${item.a}</p>
                  </div>
                `
              )}
            </div>
          </section>

          <section>
            <h2 id="aanvraag">Vraag uw woningscan aan</h2>
            <p>Een aanvraag is nog geen afspraak of betaling. Na ontvangst stemmen we het bezoek met u af.</p>
            <form @submit=${this.submit}>
              <label class="wide">Gekozen woningscan *
                <select name="packageId" required @change=${this.updateTotal}>
                  <option value="">Kies een pakket</option>
                  ${scanPackages.map((item) => html`<option value=${item.id}>${item.name} — ${formatScanPrice(item.price)} incl. 21% btw</option>`)}
                </select>
              </label>
              <label class="checkbox wide">
                <input type="checkbox" name="drone" @change=${this.updateTotal} />
                <span>Voeg een drone-dakscreening toe (+${formatScanPrice(dronePrice)} incl. 21% btw).</span>
              </label>
              <p class="wide" data-total aria-live="polite">Kies een pakket om het totaal te zien.</p>
              <label>Naam *<input name="name" autocomplete="name" maxlength="200" required /></label>
              <label>E-mailadres *<input name="email" type="email" autocomplete="email" maxlength="255" required /></label>
              <label>Telefoon<input name="phone" type="tel" autocomplete="tel" maxlength="200" /></label>
              <label>Adres van de woning *<input name="address" maxlength="200" required /></label>
              <label class="wide">Gewenste timing<input name="timing" maxlength="200" /></label>
              <label class="wide">Bericht<textarea name="message" rows="4" maxlength="4000"></textarea></label>
              <label class="honeypot" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off" /></label>
              <p class="wide">Uw gegevens worden gebruikt om uw aanvraag te registreren en te beantwoorden.</p>
              <button class="btn btn-primary" type="submit">Aanvraag verzenden</button>
              <p class="wide" data-status role="status" aria-live="polite"></p>
            </form>
          </section>
        </main>
      `
    }
  }
)
