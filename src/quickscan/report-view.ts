import { html } from '@vandeurenglenn/lite'
import { CATEGORIES } from './engine.js'
import { woningscanLink } from './links.js'
import { presentReport234, premiumLink234, recommendationScope234, REPORT_INFORMATION_TITLE } from './presentation234.js'
import { isModernReport, type StoredReport } from './snapshot.js'
import { ICONS, ILLUSTRATIONS, svgPath, type Shape } from './pdf/art.js'
import type { IconId, LinkNode } from './report.js'
import { formatScanPrice } from '../woningscan-catalog.js'

export function barometer(level: number | null, label: string, text: string, showGeneralNote = true) {
  const compactLabels = ['Beperkt', 'Enkele', 'Verhoogd', 'Prioritair']
  return html`
    <div class="barometer" role="img" aria-label=${`Renovatiebarometer: ${label}`}>
      ${CATEGORIES.map((category, index) => html`
        <div class=${level === index ? 'barometer-item active' : 'barometer-item'}>
          <span></span>
          <small class="barometer-label-full">${category.label}</small>
          <small class="barometer-label-compact">${compactLabels[index]}</small>
        </div>
      `)}
    </div>
    <p class="barometer-title">${label}</p>
    <p class="barometer-copy">${text}</p>
    ${showGeneralNote ? html`<p class="barometer-note muted">De barometer geeft de signalen weer die u zelf opgeeft, niet een bewezen renovatienoodzaak.</p>` : ''}
  `
}

export function safetyAlerts(items: { id: string; title: string; text: string }[]) {
  if (!items.length) return null
  return html`
    <div class="safety-list" role="alert">
      ${items.map((item) => html`
        <div class="safety">
          <strong>${item.title}</strong>
          <p>${item.text}</p>
        </div>
      `)}
    </div>
  `
}

function list(values: string[], ordered = false) {
  return ordered
    ? html`<ol>${values.map((value) => html`<li>${value}</li>`)}</ol>`
    : html`<ul>${values.map((value) => html`<li>${value}</li>`)}</ul>`
}

function artSource(shapes: Shape[], viewBox: string, color: string): string {
  const paths = shapes.map((shape) => {
    const stroke = shape.accent ? '#da611b' : color
    const style = `stroke="${stroke}" stroke-width="${shape.w ?? 1.4}"${shape.dash ? ' stroke-dasharray="2 2"' : ''}${shape.fill ? ` fill="${stroke}"` : ''}`
    return shape.k === 'c'
      ? `<circle cx="${shape.x}" cy="${shape.y}" r="${shape.r}" ${style}/>`
      : `<path d="${svgPath(shape)}" ${style}/>`
  }).join('')
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" fill="none" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`)}`
}

function icon(id: IconId) {
  return html`<img class="report-icon" src=${artSource(ICONS[id], '0 0 24 24', '#da611b')} alt="" aria-hidden="true" />`
}

function diagram(nodes: LinkNode[]) {
  const positions = nodes.length === 3 ? [[50, 14], [16, 70], [84, 70]] : [[22, 40], [78, 40]]
  const lines = positions.map((point, index) => {
    if (positions.length === 2 && index === 1) return ''
    const next = positions[(index + 1) % positions.length]
    return `<line x1="${point[0]}" y1="${point[1]}" x2="${next[0]}" y2="${next[1]}"/>`
  }).join('')
  const lineSource = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 80" fill="none" stroke="#da611b" stroke-width=".4" stroke-dasharray="1.5 1.5">${lines}</svg>`)}`
  return html`
    <div class=${nodes.length === 3 ? 'report-diagram report-diagram-triangle' : 'report-diagram'}>
      <img class="report-diagram-lines" src=${lineSource} alt="" aria-hidden="true" />
      ${nodes.map((node, index) => html`
        <div class="report-diagram-node" style=${`left:${positions[index][0]}%;top:${positions[index][1] / 80 * 100}%`}>
          <span class="report-diagram-circle">${icon(node.icon)}</span>
          <strong>${node.label}</strong><small>${node.caption}</small>
        </div>
      `)}
    </div>
  `
}

function reportPage(number: number, reference: string, contents: ReturnType<typeof html>) {
  return html`
    <section class="report-page">
      <header class="report-page-header">
        <div class="report-brand"><img src="./quickscan-assets/dimac-logo.jpg" alt="DIMAC" /><span aria-hidden="true"></span></div>
        <div class="report-page-number"><span>Woningscan / Quickscan</span><span>${String(number).padStart(2, '0')} / 03</span></div>
      </header>
      <div class="report-page-body">${contents}</div>
      <footer class="report-page-footer"><span>Bouwkundige expertise voor een zekere woning</span><span>${reference}</span></footer>
    </section>
  `
}

function apartment(report: StoredReport, embedded = false) {
  const apartment = report.apartment
  if (!apartment) return null
  const modern = isModernReport(report) ? report.v23 : null
  const coOwnership = modern?.coOwnership
  const contents = html`
      <span class="eyebrow">Mede-eigendom</span>
      <h2>Uw appartement en de VME</h2>
      ${coOwnership ? html`
        <div class="card-grid">
          ${coOwnership.cards.map((card) => html`<div class="report-card">
            <div class="report-card-title">${icon(card.icon)}<h3>${card.title}</h3></div><p>${card.text}</p>
            ${card.uncertain ? html`<p class="muted">Nog te verduidelijken</p>` : ''}
          </div>`)}
        </div>
        ${apartment.groups?.filter((group) => group.signals.length && group.title !== 'Financiële onzekerheden').map((group) => html`
          <div class="detail-block"><h3>${group.title}</h3>${list(group.signals)}</div>
        `)}
        ${coOwnership.questions.length ? html`<h3>Vragen voor de verkoper of syndicus</h3>${list(coOwnership.questions, true)}` : ''}
        ${coOwnership.checklist.length ? html`<h3 class="report-apartment-checklist">Aankoopchecklist</h3>${list(coOwnership.checklist)}` : ''}
        <p class="muted">Onbekende documenten zijn niet automatisch onbestaand. Gemeenschappelijke problemen tellen niet mee in de privatieve barometer; veiligheidsadvies blijft van toepassing.</p>
      ` : html`
        ${apartment.groups ? apartment.groups.map((group) => html`
          <div class="detail-block"><h3>${group.title}</h3>
            ${group.items.map((item) => html`<p><strong>${item.label}:</strong> ${item.value}</p>`)}
            ${list(group.signals)}
          </div>
        `) : html`
          ${apartment.items.map((item) => html`<p><strong>${item.label}:</strong> ${item.value}</p>`)}
          ${list(apartment.signals)}
        `}
        ${apartment.syndic?.length ? html`<h3>Vragen voor de syndicus</h3>${list(apartment.syndic)}` : ''}
        ${list(apartment.notes)}
      `}
  `
  return embedded
    ? html`<div class="report-apartment">${contents}</div>`
    : html`<section class="report-section">${contents}</section>`
}

export function reportView(report: StoredReport) {
  if (!isModernReport(report)) {
    return html`
      ${safetyAlerts(report.safety)}
      <section class="report-section">
        <h2>Uw woningprofiel</h2>
        <div class="card-grid">${report.profile.map((item) => html`
          <p><strong>${item.label}:</strong> ${item.value}</p>
        `)}</div>
      </section>
      <section class="report-section">
        <h2>Uw renovatiebarometer</h2>${barometer(report.level, report.category.label, report.category.text)}
      </section>
      <section class="report-section">
        <h2>Uw belangrijkste aandachtspunten</h2>
        ${report.points.length ? report.points.map((point) => html`
          <div class="detail-block"><h3>${point.title}</h3><p>${point.text}</p><p class="muted">Volgende stap: ${point.next}</p></div>
        `) : html`<p>Er zijn op basis van uw antwoorden geen uitgesproken aandachtspunten gemeld.</p>`}
      </section>
      ${report.energy?.length ? html`<section class="report-section"><h2>Energetische aandachtspunten</h2>${list(report.energy)}</section>` : ''}
      ${report.notices?.length ? html`<section class="report-section"><h2>Aandachtspunten zonder invloed op de barometer</h2>
        ${report.notices.map((notice) => html`<div class="detail-block"><h3>${notice.title}</h3><p>${notice.text}</p></div>`)}
      </section>` : ''}
      <section class="report-section">
        <h2>Wat weten we nog niet?</h2><h3>${report.unknown.label}</h3><p>${report.unknown.text}</p>
        ${report.unknown.sentence ? html`<p>${report.unknown.sentence}</p>` : ''}
        ${report.unknown.skipped?.length ? html`<p class="muted">Overgeslagen: ${report.unknown.skipped.map((item) => item.label).join('; ')}.</p>` : ''}
      </section>
      ${apartment(report)}
      ${report.combinations.length ? html`<section class="report-section"><h2>Renovaties slim combineren</h2>
        ${report.combinations.map((combination) => html`<div class="detail-block"><h3>${combination.title}</h3><p>${combination.text}</p></div>`)}
      </section>` : ''}
      <section class="report-section"><h2>Samenvatting</h2><p>${report.summary}</p></section>
      ${report.nextStep || report.packageAdvice ? html`<section class="report-section"><h2>Een mogelijke volgende stap</h2>
        ${report.nextStep ? html`<h3>${report.nextStep.title}</h3><p>${report.nextStep.text}</p>` : html`
          <h3>Aanbeveling op rapportdatum</h3><p>${report.packageAdvice?.text}</p>
          <p class="muted">Het aanbod kan sinds de rapportdatum gewijzigd zijn.</p>
        `}
        ${report.droneText ? html`<p>${report.droneText}</p>` : ''}
        <a class="btn btn-secondary no-print" href="./contact.html">Neem vrijblijvend contact op</a>
      </section>` : ''}
      <section class="report-section"><h2>Grenzen van de Quickscan</h2><p>${report.limits}</p></section>
    `
  }

  const stored = report
  const shown = presentReport234(stored)
  const modern = shown.reportVersion === 'qs-report-2.3.4'
  const v = shown.v23
  const x = shown.v232
  const x3 = shown.v233
  const x4 = shown.v234
  const recommendation = v.recommendation
  const documents = x3?.documents ?? x?.documents ?? v.documents
  const technicalActions = x?.actions.technical ?? v.actions
  const reference = stored.meta.reportNumber
  return html`
    <div class=${modern ? 'report23 report234' : 'report23'}>
      ${shown.safety.length ? html`
        <div class="report-safety"><p class="report-eyebrow">Veiligheid eerst</p>${safetyAlerts(shown.safety)}</div>
      ` : ''}
      ${reportPage(1, reference, html`
        <div class="report-cover">
          <div>
            <p class="report-eyebrow">Persoonlijk woningrapport</p>
            <h2>Uw woning<br />in beeld.</h2>
            ${v.facts.length ? html`<p class="report-facts">${v.facts.map((fact) => fact.value).join(' · ')}</p>` : ''}
            <p class="report-cover-copy">Een heldere eerste analyse van uw ${shown.apartment ? 'appartement' : 'woning'}, op basis van uw eigen antwoorden in de DIMAC Quickscan.</p>
          </div>
          <figure>
            ${modern ? html`
              <div class="report-cover-art">
                <img src="./quickscan-assets/dimac-gebouw.png" alt="DIMAC architectuurtekening van een gebouw" />
                <img src="./quickscan-assets/dimac-woning.png" alt="DIMAC architectuurtekening van een woning" />
              </div>
            ` : html`
              <img class="report-illustration" src=${artSource(ILLUSTRATIONS[v.illustration], '0 0 220 150', '#606269')} alt="" aria-hidden="true" />
              <figcaption>Illustratie, geen weergave van uw woning</figcaption>
            `}
          </figure>
        </div>
        ${modern ? html`<p class="report-motto">Vastgoed ontwikkelen. Expertise delen. <span>Waarde creëren.</span></p>` : ''}
        <div class="report-panel report-barometer">
          <p class="report-eyebrow">Uw renovatiebarometer</p>
          ${barometer(shown.level, shown.category.label, shown.category.text, !modern)}
        </div>
        ${v.highlights.length ? html`
          <div class="report-block">
            <div class="report-heading-row"><h3>Dit verdient uw aandacht</h3><span>Op basis van uw antwoorden</span></div>
            <ol class=${`report-highlights count-${v.highlights.length}`}>
              ${v.highlights.map((highlight, index) => html`
                <li class=${highlight.safety ? 'report-highlight report-highlight-safety' : 'report-highlight'}>
                  <div class="report-highlight-title">${icon(highlight.icon)}<div>
                    <span class="report-number">${String(index + 1).padStart(2, '0')}</span><strong>${highlight.title}</strong>
                  </div></div>
                  <p>${highlight.short}</p><span class="report-accent-line" aria-hidden="true"></span>
                </li>
              `)}
            </ol>
          </div>
        ` : ''}
        <div class="report-conclusion">
          <p class="report-label">Eerste conclusie</p>
          <p>${x3?.conclusion ?? v.conclusion}</p>
        </div>
      `)}
      ${reportPage(2, reference, html`
        <div class="report-section-lead">
          <div><p class="report-eyebrow">Analyse per bouwdeel</p><h2>De resultaten in detail.</h2></div>
          <p>${modern
            ? 'Per bouwdeel ziet u de gemelde signalen, ontbrekende informatie en aandachtspunten.'
            : 'Op basis van uw antwoorden geven we per thema een eerste inschatting. Dit is een indicatie en geen technische diagnose. Een lage score bewijst niet dat een onderdeel in orde is.'}</p>
        </div>
        <ul class="report-domains">
          ${v.domains.map((domain) => html`
            <li class="report-domain">
              ${icon(domain.icon)}
              <div><strong>${domain.title}</strong><p>${domain.analysis}</p>
                ${domain.missing ? html`<p class="muted">${domain.missing}</p>` : ''}
                ${domain.scopeNote ? html`<p class="muted">${domain.scopeNote}</p>` : ''}
              </div>
              <span class="report-status"><span class=${`report-status-dot status-${domain.status}`} aria-hidden="true"></span>${domain.statusLabel}</span>
            </li>
          `)}
        </ul>
        ${v.connections.length ? html`
          <div class="report-panel report-connections">
            <p class="report-eyebrow">Wat vertellen uw antwoorden samen?</p>
            <h3>Verbanden die het verschil maken.</h3>
            ${v.connections.map((connection) => html`
              <div class="report-connection">
                ${diagram(connection.nodes)}
                <div><strong>${connection.title}</strong><p>${connection.text}</p>
                  ${!modern ? html`<p class="muted">Een mogelijk verband, geen bewezen oorzaak.</p>` : ''}
                </div>
              </div>
            `)}
          </div>
        ` : ''}
        ${x ? html`
          <div class="report-panel report-energy">
            <p class="report-eyebrow">Energie en mogelijke verplichtingen</p>
            <h3>${x.energy.title}</h3><p>${x.energy.text}</p>
            ${x.energy.points.length ? html`<ul class="report-icon-list">${x.energy.points.map((point) => html`<li>${icon('leaf')}<span>${point}</span></li>`)}</ul>` : ''}
            ${x.legal.map((legal) => html`<div class="report-legal">
              <strong>${legal.title}</strong><p>${legal.text}</p>${list(legal.verify)}
              <p class="muted">Bron: ${legal.sources.map((source, index) => html`
                ${index ? ' · ' : ''}<a href=${source.url} target="_blank" rel="noopener noreferrer">${source.label}</a>
              `)}</p>
            </div>`)}
            ${x.legal.length ? html`<p class="muted">Informatieve context, geen individueel juridisch advies. Gecontroleerd op ${new Date(x.legalVerifiedAt).toLocaleDateString('nl-BE')}.</p>` : ''}
          </div>
        ` : ''}
        ${x4 ? html`
          <div class="report-panel report-premiums">
            <p class="report-eyebrow">Premies en financiering</p>
            <h3>${x4.premiums.title}</h3><p>${x4.premiums.intro}</p>
            ${x4.premiums.relevant.length ? html`<p>Op basis van uw antwoorden kunnen onder meer deze werken in aanmerking komen: ${x4.premiums.relevant.join(', ')}.</p>` : ''}
            <p>${x4.premiums.note}</p>
            <ul>${x4.premiums.sources.map((source) => {
              const link = premiumLink234(source)
              return html`<li><a href=${link.url} target="_blank" rel="noopener noreferrer">${link.label} ↗</a><p class="muted">${link.caption}</p></li>`
            })}</ul>
            <p class="muted">${x4.premiums.closing}</p>
          </div>
        ` : ''}
        ${(x3?.coverage || v.information?.topics.length || shown.unknown.items.length || shown.unknown.skipped?.length) ? html`
          <div class="report-block report-unknown">
            <h3>Wat weten we nog niet?</h3>
            <p><strong>${x3?.coverage?.label ?? shown.unknown.label}.</strong> ${v.information?.sentence ?? shown.unknown.sentence}</p>
            ${shown.unknown.skipped?.length ? html`<p class="muted">Overgeslagen: ${shown.unknown.skipped.map((item) => item.label).join('; ')}.</p>` : ''}
          </div>
        ` : ''}
        ${shown.notices?.length ? html`<div class="report-notices">${shown.notices.map((notice) => html`
          <div class="report-legal"><strong>${notice.title}</strong><p>${notice.text}</p></div>
        `)}</div>` : ''}
        ${apartment(stored, true)}
      `)}
      ${reportPage(3, reference, html`
        <div class="report-section-lead">
          <div><p class="report-eyebrow">Praktisch advies</p><h2>${v.adviceTitle}</h2></div>
          <p>Met deze acties verduidelijkt u de belangrijkste aandachtspunten en onzekerheden.</p>
        </div>
        ${technicalActions.length ? html`
          <ol class="report-actions">${technicalActions.map((action, index) => html`
            <li class=${action.id === 'ACT-VEILIGHEID' ? 'report-action report-highlight-safety' : 'report-action'}>
              <span class="report-number">${String(index + 1).padStart(2, '0')}</span>${icon(action.icon)}
              <div><strong>${action.title}</strong><p>${action.text}</p>
                ${action.next ? html`<p class="muted">Volgende stap: ${action.next}</p>` : ''}
              </div>
            </li>
          `)}</ol>
        ` : html`<p class="report-block">Op basis van uw antwoorden zijn er geen specifieke acties nodig.</p>`}
        ${x?.phases.length ? html`
          <div class="report-panel report-phases">
            <p class="report-eyebrow">Voorlopig digitaal advies</p><h3>Uw voorlopig renovatietraject</h3>
            <ol>${x.phases.map((phase) => html`<li>
              <span class="report-number">${phase.id}</span>
              <div><strong>${phase.title}</strong><p class="muted">${phase.why}</p>${list(phase.items)}
                ${phase.decide ? html`<p class="muted">Beslissing hangt af van: ${phase.decide}</p>` : ''}
              </div>
            </li>`)}</ol>
            ${!modern ? html`<p class="muted">Dit traject is geen uitvoeringsbestek, technische keuring of kostenraming.</p>` : ''}
          </div>
        ` : ''}
        ${x?.actions.documents.length ? html`
          <div class="report-block">
            <h3>Documenten en verplichtingen nagaan</h3>
            <ul class="report-document-actions">${x.actions.documents.map((action) => html`
              <li>${icon(action.icon)}<div><strong>${action.title}</strong><p>${action.text}</p></div></li>
            `)}</ul>
          </div>
        ` : ''}
        ${documents.length ? html`
          <div class="report-panel report-documents">
            <p class="report-eyebrow">Handige documenten</p><h3>Documenten om op te vragen.</h3>
            <ul>${documents.map((document) => html`<li>
              ${icon('doc')}<div><div class="report-document-heading"><strong>${document.label}</strong><span>${document.statusLabel}</span></div>
                ${'contentLabel' in document && document.contentLabel ? html`<p class="muted">${document.contentLabel}</p>` : ''}
                ${document.note ? html`<p class="muted">${document.note}</p>` : ''}
              </div>
            </li>`)}</ul>
            <p class="muted">Een onbekend document is niet automatisch afwezig.</p>
          </div>
        ` : ''}
        <div class="report-panel report-recommendation">
          <p class="report-eyebrow">Uw aanbevolen volgende stap</p>
          ${recommendation.safetyFirst ? html`<p class="warning">Volg eerst het veiligheidsadvies bovenaan dit rapport. Een Woningscan vervangt geen onmiddellijke veiligheidsmaatregel.</p>` : ''}
          <h3>${recommendation.title}</h3><p>${recommendation.motivation}</p>
          ${recommendation.gains ? html`<p>${recommendation.gains}</p>` : ''}
          <ul class="report-benefits">${recommendation.benefits.map((benefit) => html`<li><span aria-hidden="true">✓</span>${benefit}</li>`)}</ul>
          ${recommendation.price !== null ? html`<p class="price">${formatScanPrice(recommendation.price)} <small>incl. 21% btw</small>
            ${recommendation.availability === 'coming_soon' ? html`<small> · Binnenkort beschikbaar</small>` : ''}
          </p>` : ''}
          ${recommendation.drone ? html`<details>
            <summary>Optioneel: drone-dakscreening + ${formatScanPrice(recommendation.drone.price)} incl. 21% btw</summary>
            <p>${recommendation.drone.text}</p><p class="muted">${recommendation.drone.condition} De optie staat standaard uit; u kiest ze zelf in het aanvraagformulier.</p>
          </details>` : ''}
          <div class="actions no-print">
            ${recommendation.ctaPath ? html`<a class="btn btn-primary btn-lg" href=${woningscanLink(recommendation.ctaPath, reference)}>${recommendation.ctaLabel} <span aria-hidden="true">→</span></a>` :
              recommendation.productId ? html`<button class="btn btn-primary btn-lg" type="button" disabled>${recommendation.ctaLabel}</button>` : ''}
            <a class="btn btn-secondary btn-lg" href=${woningscanLink(recommendation.infoPath, reference)}>${recommendation.infoLabel}</a>
          </div>
          ${recommendation.secondary ? html`<p>${recommendation.secondary.text}
            <a href=${woningscanLink(recommendation.secondary.path, reference)}>${recommendation.secondary.name} (${formatScanPrice(recommendation.secondary.price)})</a>
          </p>` : ''}
          ${recommendation.limitation ? html`<p class="muted">${modern ? recommendationScope234(recommendation.limitation) : recommendation.limitation}</p>` : ''}
          ${recommendation.price !== null ? html`<p class="muted">${recommendation.priceNote}</p>` : ''}
        </div>
        <div class="report-block report-limits">
          <p class="report-label">${modern ? REPORT_INFORMATION_TITLE : 'Grenzen van de Quickscan'}</p><p>${shown.limits}</p>
        </div>
      `)}
    </div>
  `
}
