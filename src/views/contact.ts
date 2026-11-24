import { html, LiteElement, property } from '@vandeurenglenn/lite'
import '@material/web/textfield/outlined-text-field.js'
import '@material/web/select/outlined-select.js'
import '@material/web/select/select-option.js'
import { MdOutlinedSelect } from '@material/web/select/outlined-select.js'
import { MdOutlinedTextField } from '@material/web/textfield/outlined-text-field.js'
import './../elements/section.js'
export default customElements.define(
  'contact-view',
  class extends LiteElement {
    @property({ type: Boolean }) accessor sending = false
    @property({ type: String }) accessor feedback = ''

    #onViewportResize = () => {
      const active = this.shadowRoot?.activeElement as HTMLElement | null
      if (active?.matches('md-outlined-text-field, md-outlined-select')) {
        active.scrollIntoView({ block: 'nearest' })
      }
    }

    firstRender(): void {
      window.visualViewport?.addEventListener('resize', this.#onViewportResize)
    }

    disconnectedCallback() {
      window.visualViewport?.removeEventListener('resize', this.#onViewportResize)
      super.disconnectedCallback()
    }

    #send = async () => {
      if (this.sending) return
      this.feedback = ''
      const inputs = this.shadowRoot?.querySelectorAll(
        'md-outlined-text-field, md-outlined-select'
      ) as NodeListOf<MdOutlinedSelect | MdOutlinedTextField> | undefined
      if (!inputs) return
      let valid = true
      let firstInvalid: MdOutlinedSelect | MdOutlinedTextField | undefined
      const data: Record<string, string> = {}
      for (const input of inputs) {
        if (typeof input.value === 'string') input.value = input.value.trim()
        input.setCustomValidity('')
        if (input.required && !input.value) input.setCustomValidity('Vul dit veld in.')
        else if (input.validity.typeMismatch) input.setCustomValidity('Vul een geldig e-mailadres in.')
        if (!input.reportValidity()) {
          valid = false
          firstInvalid ??= input
        } else {
          const key = input.dataset.label
          if (key) data[key] = input.value
        }
      }
      if (!valid) {
        this.feedback = 'Controleer de aangeduide velden voordat u uw aanvraag verstuurt.'
        firstInvalid?.focus()
        return
      }
      if (valid) {
        this.sending = true
        this.feedback = 'Uw aanvraag wordt verzonden…'
        try {
        const response = await fetch('https://keepit.dimac.be/api/contact', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(data)
        })
        if (!response.ok) {
          this.feedback = 'Verzenden is niet gelukt. Uw gegevens blijven staan. Probeer opnieuw of mail naar info@dimac.be.'
          return
        }
        inputs.forEach((input) => {
          input.value = ''
        })
        this.feedback = 'Bedankt! Uw aanvraag is verzonden. We nemen contact met u op om de volgende stap te bespreken.'
        } catch {
          this.feedback = 'Er kon geen verbinding worden gemaakt. Uw gegevens blijven staan. Probeer opnieuw of bel 013 33 53 35.'
        } finally {
          this.sending = false
        }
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
            padding-bottom: 56px;
          }

          main {
            width: 100%;
            max-width: var(--page-max-width);
            display: grid;
            gap: 30px;
          }

          .contact-shell {
            display: grid;
            grid-template-columns: minmax(320px, 0.78fr) minmax(560px, 1.22fr);
            gap: clamp(44px, 7vw, 96px);
            align-items: stretch;
            padding: clamp(42px, 6vw, 80px) 0;
          }

          .intro,
          .form-panel,
          .map-panel {
            position: relative;
            overflow: visible;
            background: transparent;
            border: 0;
            border-radius: 0;
            box-shadow: none;
          }

          .intro,
          .form-panel {
            padding: 0;
          }

          .intro > *,
          .form-panel > *,
          .map-panel > * {
            position: relative;
            z-index: 1;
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

          h5 {
            margin: 20px 0 14px;
            font-family: var(--font-display);
            font-size: clamp(2.2rem, 3.35vw, 3.35rem);
            line-height: 0.98;
            color: var(--md-sys-color-on-surface);
          }

          .map-copy h2 {
            margin: 0;
            font-size: 1.08rem;
            font-weight: 800;
            color: var(--md-sys-color-primary);
          }

          p,
          small {
            color: var(--md-sys-color-on-surface-variant);
            line-height: 1.75;
          }

          .intro-lead {
            margin: 0;
            font-size: 1.04rem;
            line-height: 1.8;
            max-width: 40ch;
          }

          .contact-links {
            display: grid;
            gap: 12px;
            margin-top: 30px;
          }

          .contact-links a {
            display: grid;
            grid-template-columns: auto minmax(0, 1fr);
            align-items: center;
            gap: 12px;
            min-height: 64px;
            padding: 10px 0;
            border-radius: 0;
            text-decoration: none;
            color: var(--md-sys-color-on-surface);
            background: transparent;
            border: 0;
            border-top: 1px solid #d9d9d4;
            transition: color 160ms ease;
          }

          .contact-links a:hover {
            transform: none;
            border-color: #d9d9d4;
            box-shadow: none;
            color: var(--md-sys-color-primary);
          }

          .contact-links custom-icon {
            font-size: 19px;
            color: var(--md-sys-color-on-surface);
          }

          .contact-links .link-copy {
            display: grid;
            gap: 2px;
          }

          .contact-links .link-label {
            color: var(--md-sys-color-primary);
            font-size: 0.7rem;
            font-weight: 800;
            letter-spacing: 0.12em;
            text-transform: uppercase;
          }

          .contact-links .link-value {
            color: var(--md-sys-color-on-surface);
            font-size: 0.96rem;
            font-weight: 700;
            line-height: 1.25;
          }

          .row {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 18px;
          }

          .column {
            display: flex;
            flex-direction: column;
            gap: 12px;
            width: 100%;
          }

          .form-panel {
            display: grid;
            align-content: start;
            gap: 18px;
          }

          .form-header {
            display: grid;
            gap: 12px;
            margin-bottom: 6px;
          }

          .form-header p {
            margin: 0;
            max-width: 62ch;
          }

          .form-meta {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
          }

          .form-meta span {
            display: inline-flex;
            align-items: center;
            min-height: 34px;
            padding: 0;
            border-radius: 0;
            background: transparent;
            border: 0;
            color: var(--md-sys-color-on-surface);
            font-size: 0.76rem;
            font-weight: 700;
            letter-spacing: 0.04em;
          }

          iframe {
            width: 100%;
            min-height: 420px;
            border: none;
            border-radius: 0 0 var(--panel-radius) var(--panel-radius);
          }

          md-outlined-text-field,
          md-outlined-select,
          data-input {
            width: 100%;
            margin-top: 0;
            margin-bottom: 0;
            --md-outlined-field-container-shape: 4px;
            --md-outlined-text-field-container-shape: 4px;
            --md-outlined-select-text-field-container-shape: 4px;
            --md-outlined-text-field-input-text-font: var(--font-body);
            --md-outlined-text-field-label-text-font: var(--font-body);
            --md-outlined-text-field-supporting-text-font: var(--font-body);
            --md-outlined-text-field-supporting-text-size: 0.75rem;
            --md-outlined-select-text-field-input-text-font: var(--font-body);
            --md-outlined-select-text-field-label-text-font: var(--font-body);
            --md-outlined-text-field-outline-color: #cfd1cf;
            --md-outlined-text-field-hover-outline-color: #aeb2b1;
            --md-outlined-text-field-focus-outline-color: var(--md-sys-color-primary);
            --md-outlined-text-field-input-text-color: var(--md-sys-color-on-surface);
            --md-outlined-text-field-label-text-color: #6c7478;
            --md-outlined-text-field-focus-label-text-color: var(--md-sys-color-primary);
            --md-outlined-text-field-hover-label-text-color: #343a3e;
            --md-outlined-select-text-field-input-text-color: var(--md-sys-color-on-surface);
            --md-outlined-select-text-field-label-text-color: #6c7478;
            --md-outlined-select-text-field-focus-label-text-color: var(--md-sys-color-primary);
            --md-outlined-select-text-field-outline-color: #cfd1cf;
            --md-outlined-select-text-field-hover-outline-color: #aeb2b1;
            --md-outlined-select-text-field-focus-outline-color: var(--md-sys-color-primary);
            --md-outlined-select-text-field-container-color: #ffffff;
            --md-outlined-text-field-container-color: #ffffff;
          }

          md-outlined-select {
            --md-menu-container-color: #ffffff;
            --md-menu-container-shape: 4px;
            --md-menu-container-elevation: 3;
            --md-menu-item-container-color: #ffffff;
            --md-menu-item-label-text-color: #20282b;
            --md-menu-item-label-text-font: var(--font-body);
            --md-menu-item-label-text-size: 0.95rem;
            --md-menu-item-selected-container-color: #fbede5;
            --md-menu-item-selected-label-text-color: #b94412;
            --md-menu-item-hover-state-layer-color: #d35218;
            --md-menu-item-focus-state-layer-color: #d35218;
          }

          md-outlined-text-field[textarea] {
            min-height: 154px;
          }

          .field-block {
            display: grid;
            gap: 18px;
            padding: 22px;
            border-radius: 0;
            background: transparent;
            border: 0;
            border-top: 1px solid #d9d9d4;
            padding-left: 0;
            padding-right: 0;
          }

          .submit-row {
            margin-top: 8px;
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            gap: 14px;
          }

          .submit-button {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-height: 54px;
            padding: 0 24px;
            border: none;
            border-radius: 4px;
            background: var(--md-sys-color-primary);
            color: var(--md-sys-color-on-primary);
            font-weight: 800;
            cursor: pointer;
            box-shadow: none;
            transition:
              transform 160ms ease,
              box-shadow 160ms ease;
          }

          .submit-button:hover {
            transform: translateY(-1px);
            background: #b94412;
            box-shadow: none;
          }

          .submit-button:disabled { opacity: 0.65; cursor: wait; }
          .submit-button:focus-visible { outline: 2px solid currentColor; outline-offset: 4px; }
          .submit-row { flex-wrap: wrap; }
          .form-feedback { flex-basis: 100%; margin: 0; line-height: 1.6; }

          .map-panel {
            overflow: hidden;
          }

          .map-copy {
            padding: 30px 32px 18px;
            display: grid;
            gap: 12px;
          }

          .map-copy p {
            margin: 0;
            max-width: 62ch;
          }

          .map-badges {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
          }

          .map-badges span {
            display: inline-flex;
            align-items: center;
            min-height: 34px;
            padding: 0;
            border-radius: 0;
            background: transparent;
            border: 0;
            color: var(--md-sys-color-on-surface);
            font-size: 0.76rem;
            font-weight: 700;
            letter-spacing: 0.04em;
          }

          @media (max-width: 1200px) {
            .contact-shell {
              grid-template-columns: 1fr;
            }

            h5 {
              font-size: clamp(1.95rem, 6.8vw, 2.85rem);
            }
          }

          @media (max-width: 800px) {
            .row {
              grid-template-columns: 1fr;
            }

            .intro,
            .form-panel {
              padding: 24px;
            }

            .map-copy {
              padding: 24px 24px 16px;
            }
          }
        </style>
        <main>
          <section class="contact-shell">
            <custom-section
              type="hero"
              title="Vertel ons waar u naartoe wil."
              subtitle="Een goede eerste inschatting begint met de juiste informatie."
              description="Beschrijf kort uw woning, de gewenste werken, uw locatie en wanneer u wil starten. Ook als uw plannen nog pril zijn of u eerst een technische vraag hebt, bent u welkom. We bekijken uw aanvraag en nemen contact op om de volgende stap af te spreken."
              eyebrow="Contact">
              <div
                class="contact-links"
                slot="content">
                <a href="tel:013335335"
                  ><custom-icon icon="call"></custom-icon>
                  <span class="link-copy"
                    ><span class="link-label">Telefonisch</span
                    ><span class="link-value">013 33 53 35</span></span
                  ></a
                >
                <a href="mailto:info@dimac.be"
                  ><custom-icon icon="mail"></custom-icon>
                  <span class="link-copy"
                    ><span class="link-label">E-mail</span
                    ><span class="link-value">info@dimac.be</span></span
                  ></a
                >
                <a href="https://wa.me/32473711123"
                  ><custom-icon icon="whatsapp"></custom-icon>
                  <span class="link-copy"
                    ><span class="link-label">WhatsApp</span
                    ><span class="link-value">Stuur ons direct een bericht</span></span
                  ></a
                >
              </div>
            </custom-section>

            <custom-section
              type="hero"
              eyebrow="Formulier">
              <div
                class="field-block"
                slot="content"
                style="margin-top: 0; margin-bottom: 12px;">
                <span class="row">
                  <md-outlined-text-field
                    label="Naam"
                    autocomplete="name"
                    data-label="name"
                    required></md-outlined-text-field>
                  <md-outlined-text-field
                    label="Adres"
                    data-label="address"
                    autocomplete="street-address"
                    required
                    ></md-outlined-text-field>
                </span>

                <span class="row">
                  <md-outlined-text-field
                    data-label="phoneNumber"
                    label="Telefoon"
                    type="tel"
                    autocomplete="tel"
                    required></md-outlined-text-field>
                  <md-outlined-text-field
                    label="E-mail"
                    data-label="email"
                    type="email"
                    autocomplete="email"
                    required></md-outlined-text-field>
                </span>
                <span class="row">
                  <md-outlined-select
                    label="Type project"
                    data-label="projectType"
                    required>
                    <md-select-option value="nieuwbouw">Nieuwbouw</md-select-option>
                    <md-select-option value="renovatie">Renovatie</md-select-option>
                    <md-select-option value="automatisatie">Automatisatie</md-select-option>
                    <md-select-option value="projectontwikkeling"
                      >Projectontwikkeling</md-select-option
                    >
                    <md-select-option value="overig">Overig</md-select-option>
                  </md-outlined-select>
                  <md-outlined-select
                    label="Onderwerp"
                    data-label="subject"
                    required>
                    <md-select-option value="offerte">Offerte</md-select-option>
                    <md-select-option value="vraag">Vraag</md-select-option>
                    <md-select-option value="samenwerking">Samenwerking</md-select-option>
                    <md-select-option value="overig">Overig</md-select-option>
                  </md-outlined-select>
                </span>
                <md-outlined-text-field
                  label="Bericht"
                  supporting-text="Welke werken overweegt u en wanneer wilt u starten?"
                  data-label="message"
                  type="textarea"
                  required
                  textarea></md-outlined-text-field>
              </div>
              <span
                class="submit-row"
                slot="footer">
                <button
                  class="submit-button"
                  type="button"
                  .disabled=${this.sending}
                  @click=${this.#send}>
                  ${this.sending ? 'Bezig met verzenden…' : 'Verstuur mijn aanvraag'}
                </button>
                <p class="form-feedback" role="status" aria-live="polite">${this.feedback}</p>
              </span>
            </custom-section>
          </section>

          <section class="map-panel">
            <div class="map-copy">
              <h2>Regio Diest</h2>
              <p>
                We werken in en rond Diest. Wanneer een plaatsbezoek zinvol is, bekijken we de
                woning, bereikbaarheid en technische aandachtspunten ter plaatse.
              </p>
              <div class="map-badges">
                <span>Lokale werfopvolging</span>
                <span>Praktisch advies</span>
                <span>Rechtstreeks contact</span>
              </div>
            </div>
            <iframe
              title="Locatie van Dimac in Diest"
              loading="lazy"
              src="https://maps.google.com/maps?q=Dimac schansstraat&t=&z=17&ie=UTF8&iwloc=&output=embed"></iframe>
          </section>
        </main>
      `
    }
  }
)
