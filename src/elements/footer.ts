import { html, css, LiteElement } from '@vandeurenglenn/lite'
import styles from './styles/footer.css' with { type: 'css' }
export class CustomFooter extends LiteElement {
  static styles = [styles]

  render() {
    return html`<footer>
      <div class="footer-intro">
        <div class="footer-brand-copy footer-brand-copy--lead">
          <span class="footer-kicker">Dimac BV</span>
          <div class="footer-heading">Eén partner voor uw bouwproject.</div>
          <div class="footer-subtitle">
            Technieken, uitvoering en afwerking op elkaar afgestemd.
          </div>
        </div>
        <div class="footer-copy">
          Van vastgoedontwikkeling en woningscans tot technieken en renovaties: Dimac combineert
          bouwervaring met duidelijke afspraken en een doordachte uitvoering.
        </div>
      </div>

      <div class="footer-content">
        <section class="footer-card">
          <span class="footer-title">Adres</span>
          <div class="footer-stack">
            <span class="footer-contact"
              ><custom-icon icon="road"></custom-icon>Schansstraat 8</span
            >
            <span class="footer-contact"
              ><custom-icon icon="location_city"></custom-icon>3290 Diest</span
            >
          </div>
          <div class="footer-meta">
            <span class="footer-contact footer-contact--meta"
              ><strong class="tax">BTW</strong>BE 0479.917.693</span
            >
          </div>
        </section>

        <section class="footer-card footer-card--contact">
          <span class="footer-title">Contact</span>

          <div class="footer-stack">
            <a
              class="footer-contact"
              href="tel:013335335"
              ><custom-icon icon="call"></custom-icon>013 33 53 35</a
            >
            <a
              class="footer-contact"
              href="mailto:info@dimac.be"
              target="_blank"
              rel="noopener"
              title="Email"
              ><custom-icon icon="mail"></custom-icon>info@dimac.be</a
            >
          </div>

          <div class="footer-meta">
            <a
              class="footer-contact footer-contact--meta"
              href="https://instagram.com/dimac.be"
              target="_blank"
              rel="noopener"
              title="Instagram">
              <custom-icon
                icon="instagram"
                alt="Instagram"></custom-icon>
              @dimac.be
            </a>
          </div>
        </section>
      </div>

      <nav aria-label="Informatie en voorwaarden">
        <a href="./vastgoedontwikkeling.html">Vastgoedontwikkeling</a>
        <a href="./quickscan-info.html">Privacy en voorwaarden Quickscan</a>
        <a href="https://dimac.be/algemene-voorwaarden">Algemene voorwaarden</a>
        <a href="https://dimac.be/privacy">Privacyverklaring</a>
        <a href="https://dimac.be/cookies">Cookiebeleid</a>
        <a href="https://dimac.be/wettelijke-vermeldingen">Wettelijke vermeldingen</a>
      </nav>
      <small>Dimac BV · Algemene technieken, renovatie en afwerking.</small>
    </footer>`
  }
}
customElements.define('custom-footer', CustomFooter)
