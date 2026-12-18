import { html, LiteElement } from '@vandeurenglenn/lite'
import premiumStyles from '../elements/styles/premium-page.css' with { type: 'css' }

customElements.define('quickscan-info-view', class extends LiteElement {
  static styles = [premiumStyles]
  loaded = Promise.resolve(true)

  render() {
    return html`
      <style>
        :host { display: block; width: 100%; padding: 48px 0 72px; }
        main { max-width: 760px; margin: auto; display: grid; gap: 24px; }
        h1, h2 { color: var(--md-sys-color-on-surface); font-family: var(--font-display); margin: 0; }
        h1 { font-size: clamp(2rem, 3vw, 2.8rem); }
        h2 { font-size: 1.4rem; }
        section { display: grid; gap: 12px; }
        p, li { color: var(--md-sys-color-on-surface-variant); line-height: 1.7; margin: 0; }
        ul { margin: 0; padding-left: 24px; }
        a { color: var(--md-sys-color-primary); }
        .notice { border-left: 3px solid var(--md-sys-color-primary); padding: 16px; background: #fff8f4; }
      </style>
      <main>
        <h1>Privacy en voorwaarden voor de Quickscan</h1>
        <p class="notice">Deze informatie is overgenomen uit de Quickscan van DIMAC. De concrete leveranciersafspraken, gegevenslocaties en verwijderingsprocedure moeten vóór publieke lancering nog worden gecontroleerd.</p>
        <section>
          <h2>Wie verwerkt uw gegevens?</h2>
          <p>Dimac BV, Schansstraat 8, 3290 Diest, ondernemingsnummer BE 0479.917.693, is verantwoordelijk voor de verwerking. Vragen of privacyverzoeken kunt u richten aan <a href="mailto:info@dimac.be">info@dimac.be</a>.</p>
        </section>
        <section>
          <h2>Welke gegevens en waarvoor?</h2>
          <p>Voor het gevraagde rapport verwerken we uw naam, e-mailadres, gemeente of postcode, eventueel telefoonnummer, antwoorden, woningkenmerken en het persoonlijke rapport. We bewaren ook de rapportversie, het rapportnummer, uw toestemmingskeuze en technische registratie- en verzendstatussen. Voor misbruikpreventie worden een gehashte afleiding van het IP-adres en een aanvraagteller gebruikt; een hash is niet noodzakelijk anoniem.</p>
          <p>Deze gegevens dienen om de gevraagde gratis rapportdienst uit te voeren, het rapport beschikbaar te stellen en de dienstverlening te beveiligen. De verwerking steunt daarvoor op de uitvoering van de gevraagde dienst en, voor beveiliging, het gerechtvaardigde belang bij een veilige dienstverlening.</p>
          <p>Alleen als u daarvoor vrijwillig toestemming geeft, mag DIMAC u contacteren over uw renovatieplannen en passende DIMAC-diensten. Die toestemming is niet nodig voor uw rapport en kan altijd worden ingetrokken via <a href="mailto:info@dimac.be">info@dimac.be</a>.</p>
        </section>
        <section>
          <h2>Rapport en e-mail</h2>
          <p>Na een bevestigde registratie kunt u het rapport online bekijken en als PDF downloaden. Als e-maillevering is geactiveerd, wordt verzending aangevraagd. Aanvaarding door de maildienst bewijst niet dat de e-mail in uw mailbox is afgeleverd. De werkelijke status wordt bij het rapport weergegeven.</p>
        </section>
        <section>
          <h2>Browseropslag en dienstverleners</h2>
          <p>Uw antwoorden en voortgang worden tijdelijk in de sessieopslag van uw browser bewaard om de vragenlijst te kunnen hervatten. Uw naam, e-mailadres en het uiteindelijke rapport worden daarin niet bewaard. Na een geslaagde registratie of wanneer u opnieuw begint, wordt de voortgang verwijderd. Als bewaren of verwijderen niet lukt, krijgt u een melding.</p>
          <p>Lovable Cloud ondersteunt de gegevensomgeving, Resend kan rapporten en meldingen verzenden en Sky-Lens ondersteunt het platform technisch namens DIMAC. Toegang is bedoeld voor bevoegde personen binnen hun noodzakelijke opdracht; de gegevens zijn niet bedoeld voor eigen commerciële doeleinden van dienstverleners. De toepasselijke verwerkersovereenkomsten, subverwerkers, opslaglocaties en mogelijke doorgiften buiten de EER moeten vóór lancering worden nagegaan.</p>
          <p>De website laadt lettertypen via Google Fonts; daarbij kan Google technische verbindingsgegevens zoals uw IP-adres ontvangen. De noodzakelijkheid, leveranciersvoorwaarden en mogelijke doorgiften moeten vóór lancering worden beoordeeld.</p>
        </section>
        <section>
          <h2>Bewaartermijn</h2>
          <p>Voor Quickscan-leads zonder verdere klantrelatie geldt in het DIMAC-beleid een maximumtermijn van twaalf maanden. Automatische verwijdering is niet aangetoond als actief: een gecontroleerde verwijderingsprocedure voor alle gekoppelde gegevens is vóór publieke lancering nodig. Voor klanten en wettelijke verplichtingen kunnen andere, gerechtvaardigde termijnen gelden.</p>
        </section>
        <section>
          <h2>Uw rechten</h2>
          <p>U kunt, onder de wettelijke voorwaarden, inzage, correctie, verwijdering, beperking of overdracht van uw gegevens vragen en bezwaar maken tegen verwerking of direct marketing. Neem contact op via <a href="mailto:info@dimac.be">info@dimac.be</a>. U kunt ook een klacht indienen bij de <a href="https://www.gegevensbeschermingsautoriteit.be/burger" target="_blank" rel="noopener noreferrer">Gegevensbeschermingsautoriteit</a>.</p>
        </section>
        <section>
          <h2>Voorwaarden van de gratis Quickscan</h2>
          <p>De Quickscan maakt met vaste regels een eerste indicatie op basis van uw eigen antwoorden. Er vindt geen inspectie ter plaatse plaats. Het rapport is geen diagnose, wettelijke keuring, EPC, asbestattest, stabiliteitsstudie, kostenraming of garantie en vervangt geen beoordeling door een bevoegde vakpersoon.</p>
          <p>Onbekende informatie is geen bewijs dat een onderdeel in orde of defect is. Controleer wettelijke verplichtingen en premievoorwaarden bij de bevoegde instantie. Volg veiligheidsadviezen onmiddellijk en wacht bij acuut gevaar niet op een scan.</p>
          <p>Een eventuele fysieke Woningscan is een afzonderlijke dienst. Een aanvraag is geen betaling of bevestigde afspraak.</p>
        </section>
        <a href="./quickscan.html">Terug naar de Quickscan</a>
      </main>
    `
  }
})
