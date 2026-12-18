import { html, LiteElement } from '@vandeurenglenn/lite'
import '../elements/eyebrow.js'

customElements.define('vastgoedontwikkeling-view', class extends LiteElement {
  loaded = Promise.resolve(true)

  render() {
    return html`
      <style>
        :host { width: 100%; color: var(--md-sys-color-on-surface); }
        main { max-width: var(--page-max-width); margin: auto; padding: clamp(32px, 5vw, 72px) 0; }
        header, section { display: grid; gap: clamp(24px, 4vw, 64px); }
        header { grid-template-columns: 1fr 1.15fr; align-items: center; }
        h1, h2 { font-family: var(--font-editorial); font-weight: 400; line-height: 1.12; margin: 16px 0; }
        h1 { font-size: clamp(2.2rem, 4.5vw, 4.6rem); }
        h2 { font-size: 1.75rem; }
        p { line-height: 1.75; color: var(--md-sys-color-on-surface-variant); }
        img { width: 100%; height: auto; border-radius: 4px; }
        section { grid-template-columns: repeat(3, 1fr); margin: 56px 0; }
        article { border-top: 1px solid #bc5728; padding-top: 18px; }
        a { color: #983d15; font-weight: 700; text-underline-offset: 4px; }
        footer { padding: clamp(20px, 4vw, 48px); background: #eee9df; }
        footer a { display: inline-block; margin: 12px 24px 12px 0; }
        @media (max-width: 800px) { header, section { grid-template-columns: 1fr; } }
      </style>
      <main>
        <header>
          <div>
            <custom-eyebrow>Vastgoedontwikkeling · regio Diest</custom-eyebrow>
            <h1>Wat kan een pand worden?</h1>
            <p>Dimac ontwikkelt eigen vastgoedprojecten. Bij een bestaande woning onderzoeken we wat we kunnen behouden, waar extra ruimte zinvol is en welke technieken aan vernieuwing toe zijn.</p>
            <a href="./realizations.html">Bekijk onze realisaties →</a>
          </div>
          <img src="./assets/__realizations/oudebaan schulen/IMG_7618_1200x900.webp"
            alt="Uitgebreide en gerenoveerde woning in Schulen" width="1200" height="900" />
        </header>
        <section aria-label="Onze aanpak">
          <article>
            <custom-eyebrow>01 · Beoordelen</custom-eyebrow>
            <h2>Wat blijft behouden?</h2>
            <p>We bekijken de toestand van het dak, de gevel en de installaties. Zo zien we waar verder onderzoek nodig is vóór we plannen uitwerken.</p>
          </article>
          <article>
            <custom-eyebrow>02 · Ontwerpen</custom-eyebrow>
            <h2>Hoe benutten we de ruimte?</h2>
            <p>Voor een open keuken bekijken we tegelijk de lichtinval, de loopruimte en de plaats van afvoer en ventilatie. Die keuzes bepalen mee de indeling.</p>
          </article>
          <article>
            <custom-eyebrow>03 · Uitvoeren</custom-eyebrow>
            <h2>Wat moet eerst?</h2>
            <p>We plannen de leidingen en aansluitingen vóór de vloeren en wanden dichtgaan. Dimac coördineert de verschillende fasen van uw renovatie.</p>
          </article>
        </section>
        <footer>
          <h2>Een woning op het oog?</h2>
          <p>Laat de zichtbare aandachtspunten beoordelen vóór u koopt. Hebt u al concrete plannen, dan bespreken we graag de uitvoering.</p>
          <a href="./woningscan.html">Vergelijk de woningscans →</a>
          <a href="./contact.html">Bespreek uw project →</a>
        </footer>
      </main>
    `
  }
})
