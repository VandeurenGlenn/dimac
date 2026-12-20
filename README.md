# dimac

## Dimac Assets

De aparte [mediabibliotheek](https://github.com/VandeurenGlenn/asset-app) beheert foto's voor meerdere
websites. Dimac Realisaties leest de fotolijst op assets.dimac.be of uit de
[GitHub Pages-publicatie](https://vandeurenglenn.github.io/dimac-assets-public/).
De ingebouwde fotolijst blijft beschikbaar bij een storing.

## Navigatie en Quickscan

De build maakt voor elke bestaande pagina een afzonderlijk HTML-bestand in
`www/`, met eigen titel, beschrijving en canonieke URL. Navigatie gebruikt
deze pagina's rechtstreeks. Oude `#!/`-links worden doorverwezen, inclusief
de pakket- en rapportparameters van de Woningscan.

De gratis Quickscan staat op `/quickscan.html`. De vragenlijst, rapportregels,
catalogus en versiegebonden PDF-renderers onder `src/quickscan/` zijn
overgenomen uit `dimac-home-vision/supabase/functions/_shared/quickscan/`.
Houd deze bestanden en de daar gebruikte serverregels bij wijzigingen in
dezelfde versie. Prijzen voor de fysieke scans komen uit de gedeelde catalogus;
de aanvraagserver controleert ze opnieuw.

De server van `quickscan-submit` valideert de antwoorden en bewaart het
rapport als snapshot. De website toont en exporteert dat snapshot zonder de
opgeslagen analyse opnieuw te berekenen. Bestaande rapportversies behouden hun
eigen PDF-renderer. Vragenlijstvoortgang wordt tijdelijk in sessieopslag
bewaard, zonder naam, e-mailadres of het uiteindelijke rapport.

De website toont maximaal vier toepasselijke vragen per scherm. Optionele
vragen die bij het doorgaan leeg blijven, tellen als ontbrekende informatie;
verplichte en veiligheidsvragen moeten beantwoord worden. Bij nieuwe vragen
of antwoordopties moeten client en gedeelde server-engine gelijk worden
bijgewerkt en de vragenversie verhoogd worden. Onbekende informatie mag nooit
stilzwijgend als een gunstig antwoord worden behandeld.

Controleer vóór publieke lancering de leveranciers- en privacyafspraken, de
bewaar- en verwijderingsprocedure en de werkelijke e-mailconfiguratie. Gebruik
voor ontwikkeling en tests uitsluitend gemockte aanvragen met testgegevens.

Controleer de integratie met `npm run test:quickscan` en `npx tsc --noEmit`.
Controleer na de build ook de gegenereerde pagina's met `npm run test:mpa`.
De Quickscan-tests vereisen Node.js 22.18 of nieuwer.
De bestaande productiebuild kan bronafbeeldingen verwerken en verwijderen;
voer `npm run build` daarom uit in een tijdelijke kopie van het project.
 
