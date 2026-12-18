import { html, LiteElement } from '@vandeurenglenn/lite'
import { repeat } from 'lit-html/directives/repeat.js'
import { functionsUrl, publishableKey } from '../dimac-api.js'
import {
  activeAnswers, buildReport, isComplete, questionOptions, questionText, safetyFlags, SKIP,
  SAFETY_TEXT, STEP_TITLES, stepTitle, visibleQuestions,
  type Answers, type Question
} from '../quickscan/engine.js'
import {
  advanceQuestionPage,
  canAutoAdvancePage,
  pageCanAdvance,
  previousPageStart,
  questionPage
} from '../quickscan/pagination.js'
import { selectAnswer } from '../quickscan/selection.js'
import { clearSession, readSaved, saveSession, type Stage } from '../quickscan/session.js'
import { barometer, reportView, safetyAlerts } from '../quickscan/report-view.js'
import { deliveryMessage, isModernReport, isStoredReport, type StoredReport } from '../quickscan/snapshot.js'

function track(event: string, itemId?: string): void {
  const analytics = window as Window & { dataLayer?: { event: string; item_id?: string }[] }
  analytics.dataLayer ??= []
  analytics.dataLayer.push(itemId ? { event, item_id: itemId } : { event })
}

customElements.define('quickscan-view', class extends LiteElement {
  private loadedResolve!: (value: boolean) => void
  loaded = new Promise<boolean>((resolve) => { this.loadedResolve = resolve })

  private stage: Stage = 'intro'
  private answers: Answers = {}
  private active: Answers = {}
  private visible: Question[] = []
  private index = 0
  private currentId: string | null = null
  private startedAt = 0
  private catchUp = false
  private pageHistory: string[] = []
  private lastSelectedId: string | null = null
  private pageNotice = ''
  private logicError = ''
  private storageWarning = ''
  private final: { report: StoredReport; deliveryStatus: string } | null = null
  private pdfError = ''
  private pdfBusy = false
  private submitting = false
  private robots: HTMLMetaElement | null = null
  private originalRobots: string | null = null
  private createdRobots = false

  beforeRender(): void {
    try {
      const saved = readSaved(sessionStorage)
      if (saved) {
        this.answers = activeAnswers(saved.answers)
        this.active = this.answers
        this.visible = visibleQuestions(this.active)
        this.startedAt = saved.startedAt
        this.catchUp = !!saved.catchUp
        this.pageHistory = saved.pageHistory ?? []
        this.stage = saved.stage === 'report' ? 'intro' : saved.stage
        const missing = this.visible.findIndex((question) => this.active[question.id] === undefined)
        if (this.stage !== 'intro' && this.startedAt <= 0) throw new Error('Ongeldige starttijd')
        const current = saved.currentId ? this.visible.findIndex((question) => question.id === saved.currentId) : -1
        if (this.stage === 'questions') {
          this.index = current >= 0 ? current : missing >= 0 ? missing : Math.min(saved.index, this.visible.length - 1)
          this.currentId = this.visible[this.index]?.id ?? null
        } else if ((this.stage === 'preview' || this.stage === 'form') && missing >= 0) {
          this.stage = 'questions'
          this.catchUp = true
          this.index = missing
          this.currentId = this.visible[missing].id
        } else if (this.stage === 'preview' || this.stage === 'form') {
          this.index = current >= 0 ? current : this.visible.length - 1
          this.currentId = this.visible[this.index]?.id ?? null
        }
      } else {
        this.visible = visibleQuestions(this.answers)
      }
    } catch {
      this.stage = 'intro'
      this.answers = {}
      this.active = {}
      this.visible = []
      this.storageWarning = 'Uw opgeslagen voortgang kon niet worden gelezen. U kunt de Quickscan opnieuw starten.'
    }
    this.updateRobots()
  }

  firstRender(): void {
    this.loadedResolve(true)
    track('quickscan_view')
  }

  disconnectedCallback(): void {
    this.restoreRobots()
    super.disconnectedCallback()
  }

  private updateRobots(): void {
    if (this.stage === 'intro') {
      this.restoreRobots()
      return
    }
    if (!this.robots) {
      this.robots = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]')
      this.createdRobots = !this.robots
      if (!this.robots) {
        this.robots = document.createElement('meta')
        this.robots.name = 'robots'
        document.head.appendChild(this.robots)
      }
      this.originalRobots = this.robots.getAttribute('content')
    }
    this.robots.content = 'noindex, nofollow'
  }

  private restoreRobots(): void {
    if (!this.robots) return
    if (this.createdRobots) this.robots.remove()
    else if (this.originalRobots === null) this.robots.removeAttribute('content')
    else this.robots.content = this.originalRobots
    this.robots = null
    this.createdRobots = false
  }

  private persist(): void {
    try {
      if (this.stage === 'report') clearSession(sessionStorage)
      else saveSession(sessionStorage, {
        stage: this.stage,
        answers: this.active,
        index: this.index,
        currentId: this.currentId,
        catchUp: this.catchUp,
        pageHistory: this.pageHistory,
        startedAt: this.startedAt
      })
      this.storageWarning = ''
    } catch {
      this.storageWarning = this.stage === 'report'
        ? 'De opgeslagen voortgang kon niet worden verwijderd. Sluit dit tabblad of verwijder de browsergegevens.'
        : 'Uw voortgang kan niet in deze browser worden bewaard. U kunt doorgaan, maar hervatten is mogelijk niet beschikbaar.'
    }
  }

  private update(scroll = false): void {
    if (!this.logicError) {
      try {
        this.active = activeAnswers(this.answers)
        this.answers = this.active
        this.visible = visibleQuestions(this.active)
        if (this.stage === 'questions' && !this.visible.some((question) => question.id === this.currentId)) {
          throw new Error('Huidige vraag ontbreekt')
        }
      } catch {
        this.logicError = 'Uw antwoorden konden niet consistent worden verwerkt. Start de Quickscan opnieuw.'
      }
    }
    this.persist()
    this.updateRobots()
    this.requestRender()
    if (scroll) queueMicrotask(() => {
      this.scrollIntoView({ block: 'start' })
      this.shadowRoot?.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true })
    })
  }

  private start = (): void => {
    this.stage = 'questions'
    this.answers = {}
    this.active = {}
    this.index = 0
    this.currentId = visibleQuestions({})[0]?.id ?? null
    this.startedAt = Date.now()
    this.catchUp = false
    this.pageHistory = []
    this.lastSelectedId = null
    this.pageNotice = ''
    this.logicError = ''
    this.final = null
    track('quickscan_start')
    this.update(true)
  }

  private resume = (): void => {
    const missing = this.visible.findIndex((question) => this.active[question.id] === undefined)
    if (missing < 0 && isComplete(this.active)) this.stage = 'preview'
    else {
      this.stage = 'questions'
      this.index = Math.max(0, missing)
      this.currentId = this.visible[this.index]?.id ?? null
    }
    this.pageHistory = []
    this.lastSelectedId = null
    this.pageNotice = ''
    this.update(true)
  }

  private restart = (): void => {
    try {
      clearSession(sessionStorage)
      this.storageWarning = ''
    } catch {
      this.storageWarning = 'De opgeslagen voortgang kon niet worden verwijderd. Controleer uw browserinstellingen.'
    }
    this.stage = 'intro'
    this.answers = {}
    this.active = {}
    this.visible = visibleQuestions({})
    this.index = 0
    this.currentId = null
    this.startedAt = 0
    this.catchUp = false
    this.pageHistory = []
    this.lastSelectedId = null
    this.pageNotice = ''
    this.logicError = ''
    this.final = null
    this.pdfError = ''
    this.updateRobots()
    this.requestRender()
    queueMicrotask(() => this.scrollIntoView({ block: 'start' }))
  }

  private currentQuestion(): Question | undefined {
    return this.visible.find((question) => question.id === this.currentId)
  }

  private select(question: Question, id: string): void {
    try {
      this.answers = selectAnswer(question, this.active, questionOptions(question, this.active), id)
      this.lastSelectedId = question.id
    } catch {
      this.logicError = 'Uw antwoord kon niet worden verwerkt. Start de Quickscan opnieuw.'
    }
    this.update()
    if (this.stage === 'questions' && this.currentId && !this.logicError) {
      const page = questionPage(this.visible, this.currentId)
      if (canAutoAdvancePage(page, this.active, question)) {
        queueMicrotask(() => this.advance())
      }
    }
  }

  private goBack = (): void => {
    try {
      if (!this.currentId) throw new Error('Huidige vraag ontbreekt')
      let previous: string | null = null
      while (this.pageHistory.length && !previous) {
        const candidate = this.pageHistory.pop()
        if (candidate && this.visible.some((question) => question.id === candidate)) previous = candidate
      }
      previous ??= previousPageStart(this.visible, this.currentId)
      if (previous === null) this.stage = 'intro'
      else {
        this.currentId = previous
        this.index = this.visible.findIndex((question) => question.id === previous)
      }
      this.catchUp = false
      this.lastSelectedId = null
      this.pageNotice = ''
    } catch {
      this.logicError = 'Uw antwoorden konden niet consistent worden verwerkt. Start de Quickscan opnieuw.'
    }
    this.update(true)
  }

  private advance = (): void => {
    const question = this.currentQuestion()
    try {
      if (!question || !this.currentId) throw new Error('Huidige vraag ontbreekt')
      const result = advanceQuestionPage(this.active, this.currentId, this.catchUp)
      this.answers = result.answers
      this.lastSelectedId = null
      if (result.kind === 'refresh') {
        this.pageNotice = 'Op basis van uw antwoorden zijn extra vragen verschenen.'
      } else if (result.kind === 'next') {
        const after = visibleQuestions(result.answers)
        const nextIndex = after.findIndex((item) => item.id === result.currentId)
        if (nextIndex < 0) throw new Error('Volgende vraag ontbreekt')
        if (!this.catchUp && !result.catchUp && after[nextIndex].step !== question.step) {
          track('quickscan_step_complete', String(question.step))
        }
        this.pageHistory.push(this.currentId)
        this.index = nextIndex
        this.currentId = result.currentId
        this.catchUp = result.catchUp
        this.pageNotice = ''
      } else {
        this.catchUp = false
        this.pageNotice = ''
        this.stage = 'preview'
        track('quickscan_result_preview')
      }
    } catch {
      this.logicError = 'Uw antwoorden konden niet consistent worden verwerkt. Start de Quickscan opnieuw.'
    }
    this.update(true)
  }

  private submit = async (event: SubmitEvent): Promise<void> => {
    event.preventDefault()
    const form = event.currentTarget as HTMLFormElement
    const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')
    const back = form.querySelector<HTMLButtonElement>('[data-back]')
    const status = form.querySelector<HTMLElement>('[data-status]')
    if (!button || !back || !status || this.submitting) return
    const values = new FormData(form)
    const field = (name: string) => String(values.get(name) ?? '').trim()
    const payload = {
      firstName: field('firstName'),
      lastName: field('lastName'),
      email: field('email'),
      municipality: field('municipality'),
      phone: field('phone'),
      website: field('website'),
      answers: this.active,
      marketingConsent: values.has('marketingConsent'),
      startedAt: this.startedAt
    }
    if (!payload.firstName || !payload.lastName || payload.municipality.length < 2) {
      status.textContent = 'Vul uw naam en een geldige gemeente of postcode in.'
      return
    }
    if (!/^[0-9+()./\s-]*$/.test(payload.phone)) {
      status.textContent = 'Controleer het telefoonnummer.'
      return
    }
    if (!isComplete(payload.answers)) {
      status.textContent = 'Niet alle toepasselijke vragen zijn beantwoord. Ga terug naar de vragenlijst.'
      return
    }
    this.submitting = true
    button.disabled = true
    back.disabled = true
    status.textContent = 'Uw rapport wordt opgemaakt…'
    track('quickscan_lead_submit_attempt')
    try {
      const response = await fetch(`${functionsUrl}/quickscan-submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: publishableKey },
        body: JSON.stringify(payload)
      })
      let result: unknown
      try {
        result = await response.json()
      } catch {
        status.textContent = 'De registratie kon niet worden bevestigd door een onverwacht serverantwoord. Uw gegevens blijven staan; probeer opnieuw.'
        return
      }
      if (!result || typeof result !== 'object' || Array.isArray(result)) {
        status.textContent = 'De registratie kon niet worden bevestigd door een onverwacht serverantwoord. Uw gegevens blijven staan; probeer opnieuw.'
        return
      }
      const data = result as Record<string, unknown>
      if (!response.ok || data.ok !== true) {
        status.textContent = typeof data.error === 'string'
          ? data.error
          : 'De registratie kon niet worden bevestigd. Uw gegevens blijven staan; probeer opnieuw.'
        return
      }
      if (!isStoredReport(data.report)) {
        status.textContent = 'De registratie is bevestigd, maar het rapport kon niet worden weergegeven. Probeer opnieuw of contacteer info@dimac.be.'
        return
      }
      this.final = {
        report: data.report,
        deliveryStatus: typeof data.deliveryStatus === 'string' ? data.deliveryStatus : 'onbekend'
      }
      this.stage = 'report'
      track('quickscan_lead_saved')
      track('quickscan_report_generated')
      this.update(true)
    } catch {
      status.textContent = 'De registratie kon niet worden bevestigd. Ze kan toch zijn opgeslagen. Uw gegevens blijven staan; probeer opnieuw of contacteer info@dimac.be.'
    } finally {
      this.submitting = false
      button.disabled = false
      back.disabled = false
    }
  }

  private download = async (): Promise<void> => {
    if (!this.final || this.pdfBusy) return
    this.pdfBusy = true
    this.pdfError = ''
    this.requestRender()
    try {
      const { buildReportPdf, downloadBlob } = await import('../quickscan/pdf.js')
      const blob = await buildReportPdf(this.final.report)
      downloadBlob(blob, `DIMAC-Quickscan-${this.final.report.meta.reportNumber}.pdf`)
      track('quickscan_report_download')
    } catch {
      this.pdfError = 'Uw PDF kon niet worden gemaakt. Uw rapport blijft hieronder beschikbaar; probeer opnieuw.'
    } finally {
      this.pdfBusy = false
      this.requestRender()
    }
  }

  private print = (): void => {
    const root = this.getRootNode()
    if (!(root instanceof ShadowRoot)) {
      window.print()
      return
    }
    const shell = root.host
    const drawer = root.querySelector('dimac-drawer')
    document.documentElement.setAttribute('data-print-quickscan', '')
    shell.setAttribute('print-quickscan', '')
    drawer?.setAttribute('print-quickscan', '')
    const restore = () => {
      document.documentElement.removeAttribute('data-print-quickscan')
      shell.removeAttribute('print-quickscan')
      drawer?.removeAttribute('print-quickscan')
    }
    window.addEventListener('afterprint', restore, { once: true })
    try {
      window.print()
    } catch (error) {
      window.removeEventListener('afterprint', restore)
      restore()
      throw error
    }
  }

  private renderIntro() {
    const canResume = Object.keys(this.active).length > 0 && this.startedAt > 0
    return html`
      <section class="intro">
        <div class="intro-content">
          <span class="eyebrow">Gratis DIMAC Quickscan</span>
          <h1 tabindex="-1">Hoe staat uw woning ervoor?</h1>
          <p class="lead">Ontdek welke onderdelen van uw woning extra aandacht verdienen.</p>
          <div class="intro-copy">
            <p>Een woning kopen of renoveren? Niet elk aandachtspunt is meteen zichtbaar en niet elke veroudering betekent dat iets vervangen moet worden.</p>
            <p>Beantwoord enkele gerichte vragen over uw woning of appartement en ontdek waar mogelijke renovatieprioriteiten liggen.</p>
            <p>U ontvangt een persoonlijke renovatiebarometer en praktische aanbevelingen, afgestemd op uw antwoorden.</p>
          </div>
          <div class="actions">
            <button type="button" class="btn btn-primary btn-lg" @click=${this.start}>Start mijn gratis Quickscan <span aria-hidden="true">→</span></button>
            ${canResume ? html`<button type="button" class="btn btn-secondary btn-lg" @click=${this.resume}>Verder waar ik was</button>` : ''}
          </div>
          <p class="muted">Gratis · Persoonlijk rapport · De invultijd hangt af van uw woning en antwoorden.</p>
          <p class="fine-print">Voor het volledige rapport vragen we na de vragenlijst uw naam, e-mailadres en gemeente.</p>
        </div>
      </section>
      <section class="benefits">
        <div class="benefits-grid">
          <div class="benefit"><h2>Inzicht in uw woning</h2><p>Een eerste indicatie van mogelijke renovatieaandachtspunten.</p></div>
          <div class="benefit"><h2>Persoonlijke renovatiebarometer</h2><p>Een helder overzicht van de signalen die u zelf aangeeft.</p></div>
          <div class="benefit"><h2>Praktische aanbevelingen</h2><p>Welke onderdelen verdienen verdere beoordeling en welke renovaties bekijkt u best samen?</p></div>
        </div>
      </section>
      <section class="disclaimer">
        <div class="disclaimer-content">
          <p class="disclaimer-lead">De Quickscan is een eerste analyse op basis van uw antwoorden en vervangt geen inspectie ter plaatse.</p>
          <p>Vanuit Diest actief in Limburg en Vlaams-Brabant. Wilt u meteen een inspectie ter plaatse? <a href="./woningscan.html?sectie=pakketten">Bekijk Woningscan en Woningscan Plus</a>.</p>
        </div>
      </section>
    `
  }

  private renderQuestions(questions: Question[]) {
    const first = questions[0]
    const flags = safetyFlags(this.active).map((id) => ({ id, ...SAFETY_TEXT[id] }))
    const unanswered = questions.filter((question) => {
      const answer = this.active[question.id]
      return (answer === undefined || answer === SKIP) && (!question.optional || question.safety)
    })
    const safetyAfter = questions.some((question) => question.id === this.lastSelectedId)
      ? this.lastSelectedId
      : first.id
    return html`
      <section class="question-section">
        <div class="content question-content">
        <ol class="steps" aria-label="Voortgang">
          ${STEP_TITLES.map((label, index) => html`
            <li aria-current=${first.step === index + 1 ? 'step' : 'false'} class=${index + 1 <= first.step ? 'active' : ''}>
              <span></span><small>${label}</small>
            </li>
          `)}
        </ol>
        ${this.catchUp ? html`<p class="notice" role="status">Door uw latere antwoorden zijn enkele eerdere vragen nu relevant. Beantwoord ze nog, daarna ziet u uw resultaat.</p>` : ''}
        ${this.pageNotice ? html`<p class="notice" role="status">${this.pageNotice}</p>` : ''}
        <span class="eyebrow">Stap ${first.step} van 4</span>
        <h1 tabindex="-1">${stepTitle(first.step, this.active)}</h1>
        <p class="question-intro">Beantwoord de vragen hieronder. De vragen passen zich aan uw antwoorden aan.</p>
        ${repeat(questions, (question) => question.id, (question) => {
          const value = this.active[question.id]
          const title = questionText(question, this.active)
          return html`
            <div class="question-block" data-question-id=${question.id}>
              <h2>${title}</h2>
              ${question.help ? html`<p class="question-help">${question.help}</p>` : ''}
              ${question.multi && !question.help?.includes('Meerdere antwoorden mogelijk.') ? html`<p class="question-help muted">Meerdere antwoorden mogelijk.</p>` : ''}
              ${question.optional && !question.safety ? html`<p class="question-optional muted">Optioneel. Laat leeg om over te slaan; dit telt als ontbrekende informatie.</p>` : ''}
              <fieldset class="options">
                <legend class="sr-only">${title}</legend>
                ${repeat(questionOptions(question, this.active), (option) => option.id, (option) => {
                  const selected = Array.isArray(value) ? value.includes(option.id) : value === option.id
                  return html`<label class=${selected ? 'option selected' : 'option'}>
                    <input type=${question.multi ? 'checkbox' : 'radio'} name=${`answer-${question.id}`} value=${option.id}
                      .checked=${selected} @change=${() => this.select(question, option.id)} />
                    <span>${option.label}</span>
                    ${selected ? html`<svg class="option-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>` : ''}
                  </label>`
                })}
              </fieldset>
              ${question.id === safetyAfter ? safetyAlerts(flags) : ''}
            </div>
          `
        })}
        <div class="actions question-actions">
          <button type="button" class="btn btn-secondary btn-ghost" @click=${this.goBack}><span aria-hidden="true">←</span> Vorige</button>
          <div class="actions">
            <button type="button" class="btn btn-primary" ?disabled=${!pageCanAdvance(questions, this.active)} @click=${this.advance}>Volgende <span aria-hidden="true">→</span></button>
          </div>
        </div>
        <p class="question-hint muted" role="status" aria-live="polite">
          ${unanswered.length
            ? `Nog ${unanswered.length} verplichte ${unanswered.length === 1 ? 'vraag' : 'vragen'} op deze pagina. Eerst te beantwoorden: ${questionText(unanswered[0], this.active)}`
            : 'Alle verplichte vragen op deze pagina zijn beantwoord.'}
        </p>
        </div>
      </section>
    `
  }

  private renderPreview() {
    const preview = buildReport(this.active)
    return html`
      <section>
        <div class="content preview-content">
        <span class="eyebrow">Gratis DIMAC Quickscan</span>
        <h1 tabindex="-1">Uw eerste resultaten zijn klaar.</h1>
        ${safetyAlerts(preview.safety)}
        <div class="report-card">${barometer(preview.level, preview.category.label, preview.category.text)}</div>
        <div class="detail-block"><h3>${preview.preview.headline}</h3><p>${preview.preview.nuance}</p></div>
        <p class="preview-copy">Uw volledige woninganalyse bevat relevante aandachtspunten, ontbrekende informatie en praktische renovatieaanbevelingen.</p>
        <div class="actions">
          <button type="button" class="btn btn-primary btn-lg" @click=${() => { this.stage = 'form'; track('quickscan_lead_form_view'); this.update(true) }}>Ontvang mijn volledige gratis rapport <span aria-hidden="true">→</span></button>
          <button type="button" class="btn btn-secondary btn-ghost" @click=${() => {
            this.stage = 'questions'
            if (!this.currentQuestion()) {
              this.index = this.visible.length - 1
              this.currentId = this.visible[this.index]?.id ?? null
            }
            this.update(true)
          }}><span aria-hidden="true">←</span> Antwoorden aanpassen</button>
        </div>
        </div>
      </section>
    `
  }

  private renderForm() {
    return html`
      <section>
        <div class="content form-content">
        <span class="eyebrow">Uw persoonlijke woninganalyse is klaar</span>
        <h1 tabindex="-1">Ontvang uw persoonlijk woningrapport</h1>
        <p>Vul uw gegevens in en bekijk meteen uw volledige gratis rapport online. U kunt het ook als PDF downloaden.</p>
        <form @submit=${this.submit}>
          <label>Voornaam *<input name="firstName" autocomplete="given-name" maxlength="80" required /></label>
          <label>Achternaam *<input name="lastName" autocomplete="family-name" maxlength="80" required /></label>
          <label class="wide">E-mailadres *<input name="email" type="email" autocomplete="email" maxlength="255" required /></label>
          <label>Gemeente of postcode van de woning *<input name="municipality" minlength="2" maxlength="100" required /></label>
          <label>Telefoonnummer (optioneel)<input name="phone" type="tel" autocomplete="tel" maxlength="30" /></label>
          <label class="honeypot" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off" /></label>
          <p class="wide">We gebruiken uw gegevens om uw persoonlijke woningrapport op te maken, te bewaren en beschikbaar te stellen. Lees de <a href="./quickscan-info.html" target="_blank" rel="noopener">privacyverklaring en Quickscan-voorwaarden</a>.</p>
          <label class="checkbox wide"><input type="checkbox" name="marketingConsent" /><span>Ja, uitsluitend DIMAC mag mij vrijblijvend contacteren per e-mail of telefoon over mijn renovatieplannen en passende DIMAC-diensten. Dit is vrijwillig en niet nodig voor mijn rapport. Ik kan mijn toestemming intrekken via info@dimac.be.</span></label>
          <p class="wide feedback" data-status role="status" aria-live="polite"></p>
          <div class="actions wide">
            <button type="submit" class="btn btn-primary btn-lg">Toon mijn volledige rapport</button>
            <button type="button" class="btn btn-secondary btn-ghost" data-back @click=${() => { this.stage = 'preview'; this.update(true) }}>Terug</button>
          </div>
        </form>
        </div>
      </section>
    `
  }

  private renderFinal() {
    if (!this.final) return null
    const { report, deliveryStatus } = this.final
    return html`
      <section class="final-section">
        <div class=${isModernReport(report) ? 'content final-content final-content-modern' : 'content final-content'}>
          <span class="eyebrow">DIMAC Quickscan · Rapport ${report.meta.reportNumber}</span>
          <h1 tabindex="-1">Uw woningrapport is klaar.</h1>
          <p>${report.meta.name} · ${report.meta.municipality} · ${new Date(report.meta.date).toLocaleDateString('nl-BE')}</p>
          <p role="status"><strong>Registratie bevestigd.</strong> ${deliveryMessage(deliveryStatus)}</p>
          <p class="muted">Bewaar uw PDF: het rapport wordt niet in uw browser opgeslagen.</p>
          <div class="actions no-print">
            <button type="button" class="btn btn-primary" ?disabled=${this.pdfBusy} @click=${this.download}>${this.pdfBusy ? 'PDF wordt gemaakt…' : 'Download mijn PDF'}</button>
            <button type="button" class="btn btn-secondary" @click=${this.print}>Rapport printen</button>
            <button type="button" class="btn btn-secondary btn-ghost" @click=${this.restart}>Nieuwe Quickscan</button>
          </div>
          ${this.pdfError ? html`<p class="warning" role="alert">${this.pdfError}</p>` : ''}
          <div class="report-output">${reportView(report)}</div>
        </div>
      </section>
    `
  }

  render() {
    const question = this.currentQuestion()
    return html`
      <style>
        @font-face { font-family: QuickscanInter; src: url('./quickscan-assets/fonts/Inter-Regular.ttf') format('truetype'); font-weight: 400; font-display: swap; }
        @font-face { font-family: QuickscanInter; src: url('./quickscan-assets/fonts/Inter-SemiBold.ttf') format('truetype'); font-weight: 600 800; font-display: swap; }
        @font-face { font-family: QuickscanDisplay; src: url('./quickscan-assets/fonts/PlayfairDisplay-Regular.ttf') format('truetype'); font-weight: 400; font-display: swap; }
        @font-face { font-family: QuickscanDisplay; src: url('./quickscan-assets/fonts/PlayfairDisplay-SemiBold.ttf') format('truetype'); font-weight: 600 800; font-display: swap; }
        :host { display: block; width: 100%; padding-bottom: 72px; background: #fff; color: #202124; font-family: QuickscanInter, Arial, sans-serif; }
        main { width: 100%; max-width: 1120px; min-width: 0; margin: auto; }
        section { display: grid; gap: 18px; padding: clamp(52px, 7vw, 92px) 0; }
        section + section { border-top: 1px solid rgba(32, 33, 36, .12); }
        .content, .intro-content, .disclaimer-content { width: min(100% - 48px, 850px); margin: auto; }
        .intro { padding-top: clamp(64px, 9vw, 128px); padding-bottom: clamp(56px, 7vw, 96px); border-top: 0 !important; }
        .intro-copy { display: grid; gap: 12px; max-width: 690px; margin-top: 30px; }
        .intro-copy p { margin: 0; color: #65676b; font-size: 17px; line-height: 1.8; }
        .benefits { padding: clamp(56px, 7vw, 96px) max(24px, calc((100% - 1120px) / 2)); background: #f7f5f1; }
        .benefits-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 28px; width: 100%; }
        .benefit { border-top: 1px solid #da611b; padding-top: 24px; }
        .benefit h2 { max-width: none; font-size: clamp(1.35rem, 2.1vw, 1.8rem); line-height: 1.2; letter-spacing: -.025em; }
        .benefit p { margin-top: 12px; color: #65676b; font-size: 13px; line-height: 1.8; }
        .disclaimer { border-top: 0 !important; }
        .disclaimer-content { display: grid; gap: 16px; max-width: 760px; color: #65676b; }
        .disclaimer-lead { color: #202124; }
        h1, h2, h3, p { margin: 0; }
        h1, h2, h3 { color: #202124; font-family: QuickscanDisplay, Georgia, serif; font-weight: 400; line-height: 1.12; letter-spacing: -.025em; }
        h1 { max-width: 18ch; font-size: clamp(3rem, 5vw, 4.5rem); line-height: 1.03; }
        h2 { max-width: 20ch; font-size: clamp(1.8rem, 3vw, 2.8rem); }
        h3 { font-family: QuickscanInter, Arial, sans-serif; font-size: 1rem; line-height: 1.4; font-weight: 600; }
        p, li { color: #65676b; line-height: 1.7; }
        ul, ol { margin: 0; padding-left: 22px; }
        li + li { margin-top: 5px; }
        a { color: #da611b; }
        .eyebrow { display: inline-flex; align-items: center; gap: 12px; width: fit-content; color: #da611b; font-size: 10px; font-weight: 600; letter-spacing: .22em; line-height: 1.4; text-transform: uppercase; }
        .eyebrow::before { width: 28px; height: 1px; background: currentColor; content: ''; }
        .lead { margin-top: 22px; color: #202124; font-family: QuickscanDisplay, Georgia, serif; font-size: clamp(1.35rem, 2.4vw, 1.9rem); }
        .muted, small { font-size: .86rem; color: #65676b; }
        .fine-print { margin-top: -6px; font-size: 12px; line-height: 1.7; }
        .question-content, .preview-content { max-width: 688px; }
        .form-content { max-width: 592px; }
        .final-content { max-width: 688px; }
        .final-content-modern { width: min(100% - 48px, 944px); max-width: 944px; }
        .question-section { min-height: 70vh; padding: 80px 0; box-sizing: border-box; }
        .question-content .steps { margin-bottom: 40px; }
        .question-content .eyebrow, .final-content > .eyebrow { display: block; font-size: 12px; font-weight: 400; line-height: 16px; letter-spacing: .24em; }
        .question-content .eyebrow::before, .final-content > .eyebrow::before { display: none; }
        .question-content h1 { max-width: none; margin-top: 12px; font-size: 36px; line-height: 1.25; letter-spacing: normal; }
        .question-intro { margin-top: 12px; font-size: 14px; }
        .question-block { margin-top: 32px; }
        .question-block + .question-block { padding-top: 32px; border-top: 1px solid rgba(32, 33, 36, .12); }
        .question-block h2 { max-width: none; font-size: clamp(1.45rem, 2.7vw, 1.9rem); line-height: 1.25; letter-spacing: normal; }
        .question-help { margin-top: 12px; font-size: 14px; }
        .question-content .options { margin-top: 24px; }
        .question-content .safety-list { margin-top: 24px; }
        .question-content .question-actions { margin-top: 40px; }
        .question-actions .btn { gap: 8px; }
        .question-actions > .btn { padding-right: 8px; padding-left: 8px; }
        .question-actions > .actions { gap: 8px; }
        .question-actions > .actions .btn { padding-right: 12px; padding-left: 12px; }
        .question-optional { margin-top: 12px; font-size: 12px; }
        .question-hint { margin-top: 32px; font-size: 12px; }
        .question-content .notice { margin: -16px 0 24px; }
        .preview-content > .eyebrow, .form-content > .eyebrow { margin-bottom: 20px; }
        .preview-content > h1, .form-content > h1, .final-content > h1 { max-width: 24ch; font-size: clamp(2.25rem, 3.8vw, 3rem); line-height: 1; }
        .preview-content > .safety-list { margin-top: 32px; }
        .preview-content > .report-card { display: block; margin-top: 40px; padding: 32px; }
        .preview-content > .detail-block { margin-top: 24px; }
        .preview-copy, .preview-content > .actions { margin-top: 32px; }
        .form-content > p { margin-top: 20px; }
        .form-content > form { margin-top: 40px; }
        .final-content > h1 { margin-top: 20px; }
        .final-content > p { margin-top: 12px; }
        .final-content > .actions { margin-top: 32px; }
        .report-output { margin-top: 40px; }
        .report-section h2 { font-size: clamp(1.5rem, 2.5vw, 1.9rem); }
        .actions { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
        .btn { display: inline-flex; align-items: center; justify-content: center; gap: 14px; box-sizing: border-box; min-height: 48px; border: 1px solid #da611b; border-radius: 0; padding: 12px 21px; font: 500 14px QuickscanInter, Arial, sans-serif; letter-spacing: .025em; text-decoration: none; cursor: pointer; transition: background .2s, color .2s, border-color .2s; }
        .btn-lg { min-height: 56px; padding-right: 36px; padding-left: 36px; font-size: 15px; }
        .btn-primary { border-color: #da611b; background: #da611b; color: #fff; }
        .btn-primary:hover { border-color: #a84718; background: #a84718; }
        .btn-secondary { border-color: rgba(32, 33, 36, .8); background: transparent; color: #202124; }
        .btn-secondary:hover { border-color: #da611b; background: #fbf0e9; }
        .btn-ghost { border-color: transparent; }
        .btn-ghost:hover { border-color: transparent; }
        .btn:disabled { opacity: .48; cursor: not-allowed; }
        :focus-visible { outline: 2px solid #da611b; outline-offset: 3px; }
        .steps { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; padding: 0; list-style: none; }
        .steps li { min-width: 0; margin: 0; }
        .steps span, .barometer-item span { display: block; margin-bottom: 8px; background: #e2e2dd; }
        .steps span { height: 4px; }
        .barometer-item span { height: 8px; }
        .steps .active span, .barometer-item.active span { background: #da611b; }
        .steps small, .barometer-item small { font-size: .72rem; line-height: 1.3; display: block; }
        .steps small { color: #65676b; font-size: 11px; }
        .steps [aria-current='step'] small { color: #202124; font-weight: 400; }
        .options { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; border: 0; margin: 0; padding: 0; }
        .option { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 56px; box-sizing: border-box; padding: 16px 20px; border: 1px solid rgba(28, 30, 34, .1); border-radius: 0; background: #fff; cursor: pointer; color: rgba(28, 30, 34, .9); line-height: 24px; transition: border-color .2s, background .2s; }
        .option:hover { border-color: rgba(32, 33, 36, .4); }
        .option.selected { border-color: #da611b; background: rgba(253, 243, 236, .4); color: #1c1e22; }
        .option-check { flex: none; width: 16px; height: 16px; color: #da611b; }
        .option:focus-within { outline: 3px solid #a85427; outline-offset: 2px; }
        .option input { position: absolute; width: 1px; height: 1px; opacity: 0; }
        .question-actions { justify-content: space-between; }
        .notice { border-left: 2px solid #da611b; padding: 14px 16px; background: #fbf0e9; }
        .safety-list { display: grid; gap: 12px; }
        .safety { display: grid; gap: 6px; border: 1px solid #bf5555; border-left: 4px solid #ae3030; border-radius: 0; padding: 16px; background: #fff5f5; color: #861f1f; }
        .warning, .feedback { color: #a32424; }
        .feedback:empty { display: none; }
        .barometer { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }
        .barometer-item.active small { font-weight: 600; color: #202124; }
        .barometer-label-compact { display: none !important; }
        .barometer-title { margin-top: 24px; color: #202124; font-family: QuickscanDisplay, Georgia, serif; font-size: 30px; line-height: 1.2; }
        .barometer-copy, .barometer-note { margin-top: 8px; }
        .barometer-note { font-size: 12px; line-height: 1.4; }
        .report-cards { display: grid; gap: 12px; }
        .card-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
        .report-card { display: grid; gap: 10px; padding: 20px; border: 1px solid rgba(32, 33, 36, .12); border-radius: 0; background: #fff; min-width: 0; }
        .card-heading { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px; }
        .status { color: #da611b; font-size: .8rem; font-weight: 600; }
        .detail-block { display: grid; gap: 8px; border-left: 2px solid #da611b; padding-left: 16px; }
        .price { color: #202124; font-size: 1.6rem; font-weight: 600; }
        details { border-top: 1px solid #e2e2dd; padding-top: 14px; }
        details p { margin-top: 10px; }
        summary { cursor: pointer; font-weight: 600; }
        .report23 { color: #202124; }
        .report23 h2, .report23 h3, .report23 h4 { max-width: none; font-family: QuickscanDisplay, Georgia, serif; font-weight: 400; }
        .report23 p, .report23 li { line-height: 1.6; }
        .report23 ul, .report23 ol { margin: 0; }
        .report23 .report-page { display: block; margin: 0 0 40px; padding: 0; border: 1px solid rgba(32, 33, 36, .12); background: #fff; box-shadow: 0 20px 60px -40px rgba(32, 33, 36, .35); }
        .report-page-header, .report-page-footer { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 24px 40px 16px; border-bottom: 1px solid rgba(32, 33, 36, .12); }
        .report-page-footer { padding: 16px 40px; border-top: 1px solid rgba(32, 33, 36, .12); border-bottom: 0; color: #65676b; font-size: 10px; letter-spacing: .2em; text-transform: uppercase; }
        .report-brand, .report-page-number { display: flex; align-items: center; gap: 12px; }
        .report-brand img { width: 40px; height: 40px; object-fit: contain; }
        .report-brand span { width: 32px; height: 1px; background: #da611b; }
        .report-page-number { gap: 24px; color: #65676b; font-size: 10px; letter-spacing: .22em; text-transform: uppercase; }
        .report-page-body { padding: 40px; }
        .report234 .report-page { margin: 0; border: 0; box-shadow: none; }
        .report234 .report-page-header, .report234 .report-page-footer { display: none; }
        .report234 .report-page:first-of-type .report-page-header { display: flex; padding: 0 0 24px; }
        .report234 .report-page:first-of-type .report-brand img { width: 64px; height: 64px; }
        .report234 .report-page-number { display: none; }
        .report234 .report-page-body { padding: 32px 0; border-top: 1px solid rgba(32, 33, 36, .12); }
        .report234 .report-page:first-of-type .report-page-body { border-top: 0; }
        .report234 h2, .report234 h3, .report234 h4 { letter-spacing: 0; }
        .report-eyebrow, .report-label { color: #da611b; font-size: 11px; font-weight: 600; letter-spacing: .24em; line-height: 1.4; text-transform: uppercase; }
        .report-label { color: #65676b; }
        .report-safety { margin-bottom: 40px; }
        .report-safety .safety-list { margin-top: 12px; }
        .report-cover { display: grid; grid-template-columns: 1.05fr 1fr; align-items: end; gap: 32px; }
        .report-cover h2 { margin-top: 16px; font-size: 60px; line-height: .98; }
        .report-facts { margin-top: 20px; font-size: 14px; }
        .report-cover-copy { max-width: 448px; margin-top: 20px; color: #404247; }
        .report-cover figure { min-width: 0; margin: 0; }
        .report-cover-art { display: grid; grid-template-columns: 1.4fr 1fr; align-items: end; gap: 12px; padding: 24px 8px; background: linear-gradient(145deg, #fff 40%, #f0f0f3 40%, #f9f9fb 68%, #fff 68%); }
        .report-cover-art img, .report-illustration { display: block; width: 100%; height: auto; object-fit: contain; }
        .report-cover figcaption { margin-top: 8px; color: #65676b; font-size: 10px; letter-spacing: .2em; text-transform: uppercase; }
        .report-motto { margin-top: 24px; padding: 16px 0; background: linear-gradient(90deg, #fbf0e9, #fff); font-size: 14px; }
        .report-motto span { color: #da611b; }
        .report-panel { margin-top: 40px; padding: 32px; border: 1px solid rgba(32, 33, 36, .12); background: #f9f9fb; }
        .report234 .report-panel { margin-top: 32px; padding: 32px 0 0; border-right: 0; border-bottom: 0; border-left: 0; background: transparent; }
        .report-panel > h3 { margin-top: 12px; font-size: 30px; line-height: 1.2; }
        .report-panel > h3 + p, .report-panel > p + p { margin-top: 12px; }
        .report-panel > ul { margin-top: 16px; }
        .report-barometer .barometer { margin-top: 16px; }
        .report-block { margin-top: 40px; }
        .report234 .report-block { margin-top: 32px; }
        .report-heading-row { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; }
        .report-heading-row h3, .report-block > h3 { font-size: 24px; }
        .report-heading-row > span { color: #65676b; font-size: 10px; letter-spacing: .2em; text-transform: uppercase; }
        .report-highlights { display: grid; grid-template-columns: 1fr; gap: 16px; margin-top: 20px !important; padding: 0; list-style: none; }
        .report-highlights.count-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .report-highlights.count-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        .report-highlights li, .report-domains li, .report-actions li, .report-document-actions li, .report-documents li { min-width: 0; margin: 0; }
        .report-highlight { display: flex; flex-direction: column; padding: 20px; border: 1px solid rgba(32, 33, 36, .12); }
        .report-highlight-safety { border-color: rgba(174, 48, 48, .5) !important; }
        .report-highlight-title { display: flex; align-items: flex-start; gap: 12px; }
        .report-highlight-title strong { display: block; color: #202124; line-height: 1.35; }
        .report-highlight p { flex: 1; margin-top: 16px; color: #404247; font-size: 14px; }
        .report-icon { display: block; flex: none; width: 36px; height: 36px; }
        .report-number { display: block; color: #da611b; font-family: QuickscanDisplay, Georgia, serif; font-size: 20px; line-height: 1.2; font-variant-numeric: tabular-nums; }
        .report-accent-line { display: block; width: 32px; height: 2px; margin-top: 16px; background: #da611b; }
        .report-conclusion { margin-top: 40px; padding-left: 20px; border-left: 2px solid #da611b; }
        .report234 .report-conclusion { margin-top: 32px; }
        .report-conclusion > p:last-child { margin-top: 8px; color: #202124; font-family: QuickscanDisplay, Georgia, serif; font-size: 24px; line-height: 1.4; }
        .report-section-lead { display: grid; grid-template-columns: 1.2fr 1fr; align-items: end; gap: 24px; }
        .report-section-lead h2 { margin-top: 12px; font-size: 48px; line-height: 1.2; }
        .report-section-lead > p { font-size: 14px; }
        .report-domains, .report-actions, .report-document-actions { display: grid; gap: 12px; margin-top: 32px !important; padding: 0; list-style: none; }
        .report-domain { display: grid; grid-template-columns: 40px minmax(0, 1fr) auto; align-items: start; gap: 8px 16px; padding: 20px; border: 1px solid rgba(32, 33, 36, .12); }
        .report-domain strong, .report-action strong, .report-document-actions strong { color: #202124; font-weight: 600; }
        .report-domain p, .report-action p, .report-document-actions p { margin-top: 4px; color: #404247; font-size: 14px; }
        .report-domain p.muted, .report-action p.muted { color: #65676b; font-size: 12px; }
        .report-status { display: inline-flex; align-items: center; gap: 8px; padding-top: 4px; color: #202124; font-size: 12px; }
        .report-status-dot { flex: none; width: 10px; height: 10px; box-sizing: border-box; border: 2px solid #777; border-radius: 50%; }
        .status-beperkt { background: #ddd; }
        .status-duidelijk { border-color: #da611b; background: #da611b; }
        .status-ernstig { border-color: #ae3030; background: #ae3030; }
        .status-onvoldoende { border-style: dashed; }
        .report-connection { display: grid; grid-template-columns: 1.1fr 1fr; align-items: center; gap: 32px; margin-top: 32px; }
        .report-connection strong { color: #202124; }
        .report-connection p { margin-top: 8px; font-size: 14px; }
        .report-diagram { position: relative; width: 100%; max-width: 320px; aspect-ratio: 5 / 4; margin: 0 auto; }
        .report234 .report-diagram { aspect-ratio: 2 / 1; }
        .report234 .report-diagram-triangle { aspect-ratio: 5 / 4; margin: 24px auto; }
        .report-diagram-lines { position: absolute; inset: 0; width: 100%; height: 100%; }
        .report-diagram-node { position: absolute; display: flex; width: 112px; flex-direction: column; align-items: center; text-align: center; transform: translate(-50%, -50%); }
        .report-diagram-circle { display: grid; width: 56px; height: 56px; place-items: center; border: 1px solid #da611b; border-radius: 50%; background: #fff; }
        .report-diagram-circle .report-icon { width: 28px; height: 28px; }
        .report-diagram-node strong { margin-top: 8px; font-size: 14px; line-height: 1.2; }
        .report-diagram-node small { margin-top: 2px; font-size: 11px; line-height: 1.25; }
        .report-icon-list, .report-premiums ul, .report-benefits { padding: 0; list-style: none; }
        .report-icon-list li, .report-benefits li { display: flex; align-items: flex-start; gap: 8px; font-size: 14px; }
        .report-icon-list .report-icon { width: 20px; height: 20px; }
        .report-legal { margin-top: 20px; padding-left: 16px; border-left: 2px solid #da611b; }
        .report-legal strong { color: #202124; }
        .report-legal p, .report-legal li { margin-top: 4px; font-size: 14px; }
        .report-legal p.muted, .report-panel > p.muted { font-size: 12px; }
        .report-premiums li { margin-top: 8px; font-size: 14px; }
        .report-premiums li p { font-size: 12px; }
        .report-unknown p { margin-top: 8px; font-size: 14px; }
        .report-notices, .report-apartment { margin-top: 32px; }
        .report-apartment { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; }
        .report-apartment .card-grid { min-width: 0; }
        .report-apartment .report-card { grid-template-columns: minmax(0, 1fr); }
        .report-card-title { display: flex; align-items: center; gap: 12px; }
        .report-card-title .report-icon { width: 28px; height: 28px; }
        .report23 .report-apartment > h2 { font-size: 30px; }
        .report23 .report-apartment > h3 { font-size: 24px; }
        .report23 .report-card-title h3, .report23 .report-apartment .detail-block h3, .report23 .report-apartment > .report-apartment-checklist { min-width: 0; overflow-wrap: anywhere; font-family: QuickscanInter, Arial, sans-serif; font-size: 16px; font-weight: 500; line-height: 1.5; }
        .report23 .report-apartment .report-card p { font-size: 14px; }
        .report23 .report-apartment .report-card p.muted { font-size: 12px; }
        .report-action { display: grid; grid-template-columns: 48px 40px minmax(0, 1fr); align-items: start; gap: 16px; padding: 20px; border: 1px solid rgba(32, 33, 36, .12); }
        .report-action .report-number { font-size: 30px; }
        .report-phases > ol { display: grid; gap: 24px; margin-top: 24px; padding: 0; list-style: none; }
        .report-phases > ol > li { display: grid; grid-template-columns: 40px minmax(0, 1fr); gap: 16px; }
        .report-phases .report-number { font-size: 30px; }
        .report-phases li p, .report-phases li li { margin-top: 4px; font-size: 14px; }
        .report-document-actions { margin-top: 16px !important; }
        .report-document-actions li { display: grid; grid-template-columns: 32px minmax(0, 1fr); gap: 12px; padding: 16px; border: 1px solid rgba(32, 33, 36, .12); }
        .report-document-actions .report-icon { width: 28px; height: 28px; }
        .report-documents > ul { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px 32px; margin-top: 24px; padding: 0; list-style: none; }
        .report-documents li { display: grid; grid-template-columns: 24px minmax(0, 1fr); gap: 12px; }
        .report-documents .report-icon { width: 20px; height: 20px; }
        .report-document-heading { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; font-size: 14px; }
        .report-document-heading span { padding: 2px 8px; border: 1px solid #ddd; color: #65676b; font-size: 11px; }
        .report-documents li p { margin-top: 4px; font-size: 12px; }
        .report-documents > p.muted { margin-top: 20px; }
        .report-recommendation > p:not(.report-eyebrow) { margin-top: 16px; }
        .report-benefits { display: grid; gap: 8px; margin-top: 20px !important; }
        .report-benefits span { color: #da611b; }
        .report-recommendation .price { margin-top: 24px; font-family: QuickscanDisplay, Georgia, serif; font-size: 30px; font-weight: 400; }
        .report-recommendation details { margin-top: 20px; }
        .report-recommendation .actions { margin-top: 24px; }
        .report-limits p + p { margin-top: 8px; font-size: 12px; }
        form { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; }
        form label:not(.checkbox) { display: grid; gap: 8px; color: #202124; font-size: 14px; font-weight: 400; }
        form input:not([type='checkbox']) { box-sizing: border-box; width: 100%; min-height: 48px; padding: 12px 16px; border: 1px solid rgba(32, 33, 36, .14); border-radius: 0; background: #fff; color: #202124; font: 16px QuickscanInter, Arial, sans-serif; }
        form textarea { box-sizing: border-box; width: 100%; padding: 11px 12px; border: 1px solid rgba(32, 33, 36, .14); border-radius: 0; background: #fff; color: #202124; font: 13px QuickscanInter, Arial, sans-serif; resize: vertical; }
        .wide { grid-column: 1 / -1; }
        .checkbox { display: flex; align-items: flex-start; gap: 10px; color: #65676b; font-size: 14px; line-height: 1.6; }
        .checkbox input { margin-top: 6px; }
        .honeypot, .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
        @media (max-width: 767px) {
          .content, .intro-content, .disclaimer-content { width: min(100% - 16px, 850px); }
          .final-content-modern { width: min(100% - 16px, 944px); }
        }
        @media (max-width: 639px) {
          .options, .card-grid, form { grid-template-columns: minmax(0, 1fr); }
          main > section:not(.intro):not(.benefits):not(.disclaimer) { padding-top: 80px; }
          .question-section { padding: 80px 0 48px; }
          .question-content h1 { font-size: 30px; }
          .question-block h2 { font-size: 24px; }
          .preview-content > h1, .form-content > h1, .final-content > h1 { line-height: 1.1; }
          .preview-content > .report-card { padding: 24px; }
          .barometer-title { font-size: 24px; }
          .barometer-label-full { display: none !important; }
          .barometer-label-compact { display: block !important; }
          .benefits-grid { grid-template-columns: 1fr; gap: 0; }
          .benefit + .benefit { margin-top: 24px; }
          .steps small { display: none; }
          .steps span { margin-bottom: 0; }
          .barometer-item small { font-size: .63rem; }
          .question-actions { align-items: stretch; }
          .question-actions .actions { justify-content: flex-end; }
          .report-page-header, .report-page-footer { padding-right: 24px; padding-left: 24px; }
          .report-page-number span:first-child, .report-brand span, .report-heading-row > span { display: none; }
          .report-page-body { padding: 32px 24px; }
          .report-cover, .report-section-lead, .report-connection { grid-template-columns: 1fr; }
          .report-cover h2 { font-size: 48px; }
          .report234 h2 { font-size: 40px; line-height: 1.1; }
          .report234 h3 { font-size: 28px; }
          .report-highlights.count-2, .report-highlights.count-3, .report-documents > ul { grid-template-columns: 1fr; }
          .report-domain { grid-template-columns: 40px minmax(0, 1fr); }
          .report-status { grid-column: 2; }
          .report-action { grid-template-columns: 28px minmax(0, 1fr); gap: 12px; }
          .report-action > .report-icon { display: none; }
        }
        @media print {
          :host { display: block; padding: 0; }
          section { padding: 18px 0; }
          .no-print { display: none; }
          .report-card, .detail-block, .safety { break-inside: avoid; }
          .report23 .report-page { break-inside: auto; }
          .report23 .report-highlight, .report23 .report-domain, .report23 .report-action { break-inside: avoid; }
        }
      </style>
      <main>
        ${this.storageWarning ? html`<p class="notice" role="status">${this.storageWarning}</p>` : ''}
        ${this.logicError ? html`<section><h1 tabindex="-1">Quickscan tijdelijk onderbroken</h1>
          <p class="warning" role="alert">${this.logicError}</p>
          <button type="button" class="btn btn-primary" @click=${this.restart}>Opnieuw beginnen</button>
        </section>` : this.stage === 'intro' ? this.renderIntro() :
          this.stage === 'questions' && question ? this.renderQuestions(questionPage(this.visible, question.id)) :
          this.stage === 'preview' ? this.renderPreview() :
          this.stage === 'form' ? this.renderForm() :
          this.stage === 'report' ? this.renderFinal() : html`<section><p role="alert">De vragenlijst kon niet worden geladen.</p><button type="button" class="btn btn-primary" @click=${this.restart}>Opnieuw beginnen</button></section>`}
      </main>
    `
  }
})
