import { registerHooks } from 'node:module'
import { test } from 'node:test'
import assert from 'node:assert/strict'

const sourceRoot = new URL('../src/', import.meta.url).href
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (context.parentURL?.startsWith(sourceRoot) && specifier.startsWith('.') && specifier.endsWith('.js')) {
      return nextResolve(`${specifier.slice(0, -3)}.ts`, context)
    }
    return nextResolve(specifier, context)
  }
})

const engine = await import('../src/quickscan/engine.ts')
const { composeReport } = await import('../src/quickscan/report.ts')
const { presentReport234 } = await import('../src/quickscan/presentation234.ts')
const { selectAnswer } = await import('../src/quickscan/selection.ts')
const { advanceQuestionPage, canAutoAdvancePage, pageCanAdvance, previousPageStart, questionPage } = await import('../src/quickscan/pagination.ts')
const { SESSION_KEY, readSaved, saveSession, clearSession } = await import('../src/quickscan/session.ts')
const { reportReference, woningscanLink } = await import('../src/quickscan/links.ts')
const { isStoredReport, deliveryMessage } = await import('../src/quickscan/snapshot.ts')
globalThis.HTMLElement ??= class {}
globalThis.customElements ??= { get: () => undefined, define: () => {} }
const { barometer, reportView } = await import('../src/quickscan/report-view.ts')

function templateText(value) {
  if (value === null || value === undefined || value === false) return ''
  if (Array.isArray(value)) return value.map(templateText).join('')
  if (typeof value === 'object' && Array.isArray(value.strings) && Array.isArray(value.values)) {
    return value.strings.map((part, index) => part + templateText(value.values[index])).join('')
  }
  return String(value)
}

function completeAnswers(forced) {
  let answers = {}
  for (let count = 0; count < 300; count++) {
    const active = engine.activeAnswers(answers)
    const visible = engine.visibleQuestions(active)
    const question = visible.find((item) => active[item.id] === undefined)
    if (!question) return active
    const options = engine.questionOptions(question, active)
    const chosen = forced[question.id] ?? options.find((option) => option.id === 'onbekend')?.id ?? options[0]?.id
    assert.ok(chosen, `No answer for ${question.id}`)
    answers = { ...active, [question.id]: question.multi && !Array.isArray(chosen) ? [chosen] : chosen }
  }
  throw new Error('Questionnaire did not complete')
}

function storage(initial = {}) {
  const values = new Map(Object.entries(initial))
  return {
    values,
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key)
  }
}

function completeInPages(forced) {
  let answers = {}
  let currentId = engine.visibleQuestions(answers)[0].id
  let catchUp = false
  let clicks = 0
  for (let count = 0; count < 150; count++) {
    for (let changes = 0; changes < 50; changes++) {
      const active = engine.activeAnswers(answers)
      const page = questionPage(engine.visibleQuestions(active), currentId)
      const question = page.find((item) =>
        active[item.id] === undefined && (!(item.optional && !item.safety) || forced[item.id] !== undefined)
      )
      if (!question) break
      const options = engine.questionOptions(question, active)
      const chosen = forced[question.id] ?? options.find((option) => option.id === 'onbekend')?.id ?? options[0]?.id
      assert.ok(chosen, `No answer for ${question.id}`)
      for (const id of Array.isArray(chosen) ? chosen : [chosen]) {
        answers = selectAnswer(question, engine.activeAnswers(answers), engine.questionOptions(question, answers), id)
      }
    }
    const result = advanceQuestionPage(answers, currentId, catchUp)
    clicks++
    answers = result.answers
    if (result.kind === 'preview') return { answers, clicks }
    if (result.kind === 'next') {
      currentId = result.currentId
      catchUp = result.catchUp
    }
  }
  throw new Error('Grouped questionnaire did not complete')
}

test('woning en appartement volgen afzonderlijke routes en worden volledig', () => {
  const house = completeAnswers({ Q01: 'eigenaar', Q02: 'open' })
  const flat = completeAnswers({ Q01: 'koper', Q02: 'appartement' })
  assert.equal(engine.isComplete(house), true)
  assert.equal(engine.isComplete(flat), true)
  assert.ok('Q04' in house)
  assert.ok(!('Q04A' in house))
  assert.ok('Q04A' in flat)
  assert.ok(!('Q04' in flat))
  assert.ok(engine.buildReport(flat).apartment)
})

test('meerdere vragen per scherm verminderen het aantal vervolgstappen voor woningen en appartementen', () => {
  const firstPage = questionPage(engine.visibleQuestions({}), 'Q01')
  assert.deepEqual(firstPage.slice(0, 3).map((question) => question.id), ['Q01', 'Q02', 'Q03'])
  assert.equal(pageCanAdvance(firstPage, {}), false)

  const house = completeInPages({ Q01: 'eigenaar', Q02: 'open' })
  const flat = completeInPages({ Q01: 'koper', Q02: 'appartement', Q30: 'groot', SC01: 'beide', Q41: 'rook' })
  assert.equal(engine.isComplete(house.answers), true)
  assert.equal(engine.isComplete(flat.answers), true)
  const houseQuestions = engine.visibleQuestions(house.answers)
  const lastFirstStep = houseQuestions.filter((question) => question.step === 1).at(-1)
  assert.deepEqual(questionPage(houseQuestions, lastFirstStep.id).map((question) => question.id), [lastFirstStep.id])
  assert.ok(house.clicks <= 12, `Woning: ${house.clicks} keer verder`)
  assert.ok(flat.clicks <= 16, `Appartement: ${flat.clicks} keer verder`)
  assert.ok('Q04' in house.answers)
  assert.ok('Q04A' in flat.answers)
  assert.ok(engine.safetyFlags(flat.answers).includes('SAFE-02'))
  assert.ok(engine.safetyFlags(flat.answers).includes('SAFE-03'))
})

test('gewone keuzevragen lopen automatisch door zodra een volledige pagina is beantwoord', () => {
  const questions = [
    engine.QUESTIONS[0],
    engine.QUESTIONS[1]
  ]
  assert.equal(canAutoAdvancePage(questions, { Q01: 'eigenaar' }, questions[0]), false)
  assert.equal(canAutoAdvancePage(questions, { Q01: 'eigenaar', Q02: 'open' }, questions[1]), true)
  assert.equal(canAutoAdvancePage([
    { ...questions[0], multi: true }
  ], { Q01: 'eigenaar' }, { ...questions[0], multi: true }), false)
})

test('vragen en antwoordopties hebben unieke sleutels voor dynamische weergave', () => {
  const ids = engine.QUESTIONS.map((question) => question.id)
  assert.equal(new Set(ids).size, ids.length)
  for (const question of engine.QUESTIONS) {
    const options = engine.questionOptions(question, { H01: ['gas', 'warmtepomp'] })
    assert.equal(new Set(options.map((option) => option.id)).size, options.length, question.id)
  }
})

test('barometerlabels blijven leesbaar op mobiel met behoud van volledige labels op desktop', () => {
  const output = templateText(barometer(0, 'Beperkte renovatiesignalen', 'Eerste indicatie'))
  assert.match(output, /class="barometer-label-full">Beperkte renovatiesignalen/)
  assert.match(output, /class="barometer-label-compact">Beperkt/)
  assert.match(output, /aria-label=Renovatiebarometer: Beperkte renovatiesignalen/)
})

test('nieuw toepasselijke vragen en veiligheidsvragen mogen niet worden overgeslagen', () => {
  const answers = { Q01: 'eigenaar', Q02: 'open', Q03: '1991-2010' }
  const page = questionPage(engine.visibleQuestions(answers), 'Q01')
  assert.deepEqual(page.map((question) => question.id), ['Q01', 'Q02', 'Q03', 'BJ01'])
  assert.equal(pageCanAdvance(page, answers), false)
  assert.throws(() => advanceQuestionPage(answers, 'Q01', false), /verplichte vragen/)
  const next = advanceQuestionPage({ ...answers, BJ01: 'voor2001' }, 'Q01', false)
  assert.equal(next.kind, 'next')
  assert.equal(next.currentId, 'O01')

  const safetyQuestion = { ...engine.QUESTIONS.find((question) => question.id === 'Q14'), optional: true }
  assert.equal(pageCanAdvance([safetyQuestion], {}), false)
  assert.equal(pageCanAdvance([safetyQuestion], { Q14: engine.SKIP }), false)
})

test('leeggelaten optionele vragen tonen eventuele nieuwe vervolgvragen voordat de scan verdergaat', () => {
  const answers = { Q01: 'eigenaar', Q02: 'open', Q03: 'onbekend', Q24: 'geen', Q30: 'geen' }
  const result = advanceQuestionPage(answers, 'VL01', false)
  assert.equal(result.kind, 'refresh')
  assert.equal(result.answers.VL01, engine.SKIP)
  assert.equal(result.answers.VL02, undefined)
  assert.ok(questionPage(engine.visibleQuestions(result.answers), 'VL01').some((question) => question.id === 'VL02'))
  const floor = engine.QUESTIONS.find((question) => question.id === 'VL01')
  assert.equal(selectAnswer(floor, result.answers, engine.questionOptions(floor, result.answers), 'beton').VL01, 'beton')
  const next = advanceQuestionPage({ ...result.answers, VL02: 'nee' }, 'VL01', false)
  assert.equal(next.kind, 'next')
  assert.equal(previousPageStart(engine.visibleQuestions(next.answers), next.currentId), 'VL01')
})

test('vragen die door latere renovatieplannen actief worden komen terug vóór het resultaat', () => {
  const answers = completeAnswers({ Q01: 'eigenaar', Q02: 'open', Q04: ['geen'], Q24: 'geen', Q46: ['geen'] })
  const active = engine.activeAnswers({ ...answers, Q46: ['isolatie'] })
  const visible = engine.visibleQuestions(active)
  const firstMissing = visible.find((question) => active[question.id] === undefined)
  assert.equal(firstMissing.id, 'V01')
  const result = advanceQuestionPage(active, visible.at(-1).id, false)
  assert.equal(result.kind, 'next')
  assert.equal(result.catchUp, true)
  assert.equal(result.currentId, 'V01')
})

test('meerkeuze sluit exclusieve antwoorden uit en hoofdverwarming volgt de gekozen systemen', () => {
  const question = engine.QUESTION_MAP.H01
  const options = engine.questionOptions(question, {})
  let answers = selectAnswer(question, {}, options, 'gas')
  answers = selectAnswer(question, answers, options, 'warmtepomp')
  assert.deepEqual(answers.H01, ['gas', 'warmtepomp'])
  assert.deepEqual(engine.questionOptions(engine.QUESTION_MAP.H01B, answers).map((option) => option.id), ['gas', 'warmtepomp'])
  answers = selectAnswer(question, answers, options, 'onbekend')
  assert.deepEqual(answers.H01, ['onbekend'])
  answers = selectAnswer(question, answers, options, 'hout')
  assert.deepEqual(answers.H01, ['hout'])
})

test('onbekende en andere vochtlocaties zijn geldige exclusieve antwoorden', () => {
  const house = engine.QUESTION_MAP.Q25
  const flat = engine.QUESTION_MAP.Q25A
  for (const question of [house, flat]) {
    const options = engine.questionOptions(question, { Q24: 'vochtplekken', Q02: question.id === 'Q25A' ? 'appartement' : 'open' })
    assert.ok(options.some((option) => option.id === 'anders'))
    assert.ok(options.some((option) => option.id === 'onbekend' && option.exclusive))
    let answers = selectAnswer(question, {}, options, 'anders')
    answers = selectAnswer(question, answers, options, 'onbekend')
    assert.deepEqual(answers[question.id], ['onbekend'])
  }
  assert.ok(engine.QUESTION_MAP.Q07.options.some((option) => option.id === 'onbekend'))
  assert.ok(engine.QUESTION_MAP.Q07A.options.some((option) => option.id === 'onbekend'))
  assert.equal(engine.activeAnswers({
    Q01: 'eigenaar', Q02: 'open', Q04: ['dak'], Q07: 'onbekend'
  }).Q07, 'onbekend')
  assert.equal(engine.activeAnswers({
    Q01: 'eigenaar', Q02: 'appartement', Q04A: ['ramen'], Q07A: 'onbekend'
  }).Q07A, 'onbekend')
  assert.ok(engine.unknownInformation({ Q04: ['dak'], Q07: 'onbekend' }).items.some((item) => item.id === 'UNK-HERSTELD'))
  assert.ok(engine.unknownInformation({ Q04A: ['ramen'], Q07A: 'onbekend' }).items.some((item) => item.id === 'UNK-HERSTELD-APT'))
  assert.equal(engine.QUESTION_VERSION, 'qs-questions-2.3.5')
  assert.ok(engine.unknownInformation({ Q24: 'vochtplekken', Q25: ['onbekend'] }).items.some((item) => item.id === 'UNK-VOCHT-LOCATIE'))
  assert.ok(engine.unknownInformation({ Q24: 'vochtplekken', Q25A: ['onbekend'] }).items.some((item) => item.id === 'UNK-VOCHT-LOCATIE-APT'))
})

test('gas- en CO-veiligheidsvraag staat los van de aanwezige verwarming', () => {
  const noHeating = { Q01: 'eigenaar', Q02: 'open', H01: ['geen'] }
  assert.ok(engine.visibleQuestions(noHeating).some((question) => question.id === 'Q43'))
  assert.ok(engine.safetyFlags({ ...noHeating, Q43: 'ja' }).includes('SAFE-01'))
  assert.ok(!engine.safetyFlags({ ...noHeating, Q43: 'nee' }).includes('SAFE-01'))

  const gasSignal = { Q01: 'eigenaar', Q02: 'open', H01: ['gas'], Q42: 'gas' }
  assert.ok(!engine.visibleQuestions(gasSignal).some((question) => question.id === 'Q43'))
  assert.ok(engine.safetyFlags(gasSignal).includes('SAFE-01'))

  const collectiveGasSignal = { Q01: 'eigenaar', Q02: 'appartement', H01: ['collectief'], Q42: 'normaal', Q43: 'ja' }
  assert.ok(engine.buildReport(collectiveGasSignal).safety.some((item) => item.id === 'SAFE-01' && item.collective))

  const olderSession = completeAnswers({ Q01: 'eigenaar', Q02: 'open', H01: ['geen'] })
  delete olderSession.Q43
  assert.ok(engine.visibleQuestions(olderSession).some((question) => question.id === 'Q43'))
  assert.equal(engine.isComplete(olderSession), false)
})

test('latere renovatieplannen kunnen een eerdere ontbrekende vraag activeren', () => {
  const base = { Q01: 'eigenaar', Q02: 'open', Q04: ['geen'], Q24: 'geen' }
  const before = engine.visibleQuestions(base).map((question) => question.id)
  const afterAnswers = { ...base, Q46: ['isolatie'] }
  const after = engine.visibleQuestions(afterAnswers).map((question) => question.id)
  assert.equal(before.includes('V01'), false)
  assert.ok(after.includes('V01'))
  assert.ok(after.indexOf('V01') < after.indexOf('Q46'))
  assert.equal(engine.isComplete(afterAnswers), false)
})

test('privatieve en gemeenschappelijke veiligheidssignalen blijven afzonderlijk in het snapshot', () => {
  const answers = completeAnswers({
    Q01: 'koper', Q02: 'appartement', Q30: 'groot', SC01: 'beide', Q41: 'rook'
  })
  const report = engine.buildReport(answers)
  assert.equal(report.safety.filter((item) => item.id === 'SAFE-03').length, 2)
  assert.ok(report.safety.some((item) => item.id === 'SAFE-03' && item.collective))
  assert.ok(report.safety.some((item) => item.id === 'SAFE-03' && !item.collective))
  assert.ok(report.safety.some((item) => item.id === 'SAFE-02'))
})

test('sessiemigratie bewaart oude antwoorden tot de nieuwe sessie succesvol is opgeslagen', () => {
  const key = 'dimac-quickscan-v2.3.3'
  const store = storage({ [key]: JSON.stringify({
    stage: 'preview', answers: { Q01: 'eigenaar', H01: 'gas' }, index: 4, startedAt: 1
  }) })
  const saved = readSaved(store)
  assert.equal(saved.stage, 'questions')
  assert.deepEqual(saved.answers.H01, ['gas'])
  assert.ok(store.values.has(key))
  saveSession(store, saved)
  assert.ok(store.values.has(SESSION_KEY))
  assert.ok(!store.values.has(key))
  saveSession(store, { ...saved, currentId: 'Q02', pageHistory: ['Q01'] })
  assert.deepEqual(readSaved(store).pageHistory, ['Q01'])
  store.setItem(SESSION_KEY, JSON.stringify({ ...saved, pageHistory: [42] }))
  assert.throws(() => readSaved(store))
  clearSession(store)
  assert.equal(store.values.size, 0)
  assert.throws(() => readSaved(storage({ [SESSION_KEY]: '{ongeldig' })))
})

test('rapportverwijzing blijft beperkt tot geldige nummers en de Woningscan-pagina', () => {
  const reference = 'QS-20261124-ABCD1234'
  const link = woningscanLink('/woningscan?pakket=woningscan-plus#aanvraag', reference)
  const url = new URL(link, 'https://dimac.be')
  const params = url.searchParams
  assert.equal(url.pathname, '/woningscan.html')
  assert.equal(params.get('pakket'), 'woningscan-plus')
  assert.equal(params.get('rapport'), reference)
  assert.equal(params.get('sectie'), 'aanvraag')
  assert.equal(reportReference('persoonlijke-informatie'), undefined)
  assert.throws(() => woningscanLink('https://example.com/woningscan', reference))
})

test('rapportweergave gebruikt opgeslagen snapshots met optionele historische extensies', () => {
  const answers = completeAnswers({ Q01: 'eigenaar', Q02: 'open' })
  const report = {
    ...composeReport(answers),
    meta: { reportNumber: 'QS-20261124-ABCD1234', name: 'Test Persoon', municipality: 'Diest', date: '2026-11-24T12:00:00Z' }
  }
  assert.equal(isStoredReport(report), true)
  const original = structuredClone(report)
  const presented = presentReport234(report)
  assert.deepEqual(report, original)
  assert.equal(presented.v23.recommendation.reasonCode, report.v23.recommendation.reasonCode)
  const historical = structuredClone(report)
  historical.reportVersion = 'qs-report-2.3'
  delete historical.v232
  delete historical.v233
  delete historical.v234
  assert.equal(isStoredReport(historical), true)
  assert.deepEqual(presentReport234(historical), historical)
  const legacy = structuredClone(report)
  legacy.reportVersion = 'qs-report-2026.10-1'
  delete legacy.v23
  delete legacy.v232
  delete legacy.v233
  delete legacy.v234
  delete legacy.nextStep
  delete legacy.energy
  delete legacy.notices
  legacy.packageAdvice = { text: 'Aanbeveling op rapportdatum.' }
  legacy.apartment = { title: 'Appartement', items: [], signals: [], notes: [] }
  legacy.meta.reportNumber = 'QS-20261124-ABCDEF'
  assert.equal(isStoredReport(legacy), true)
  assert.equal(reportReference(legacy.meta.reportNumber), undefined)
  assert.equal(isStoredReport({ ...legacy, reportVersion: 'qs-report-9.0' }), false)
  assert.equal(isStoredReport({ ...report, meta: { ...report.meta, reportNumber: legacy.meta.reportNumber } }), false)
  assert.equal(isStoredReport({ ...report, meta: { ...report.meta, reportNumber: 'bad' } }), false)
  assert.equal(isStoredReport({ ...report, reportVersion: 'qs-report-9.0' }), false)
  assert.equal(isStoredReport({ ...report, v23: { ...report.v23, connections: [{ title: 'X', text: 'X' }] } }), false)
  assert.equal(isStoredReport({ ...report, v23: { ...report.v23, recommendation: { ...report.v23.recommendation, infoPath: 'javascript:alert(1)' } } }), false)
  const invalidIcon = structuredClone(report)
  invalidIcon.v23.domains[0].icon = 'onbekend'
  assert.equal(isStoredReport(invalidIcon), false)
  const invalidDiagram = structuredClone(report)
  invalidDiagram.v23.connections = [{
    id: 'TEST', title: 'Samenhang', text: 'Tekst', nodes: [{ icon: 'roof', label: 'Dak', caption: 'Dak' }]
  }]
  assert.equal(isStoredReport(invalidDiagram), false)
  assert.match(deliveryMessage('accepted'), /nog niet bevestigd/i)
  assert.match(deliveryMessage('onbekend'), /niet bevestigd/i)
})

test('rapport toont opgeslagen inhoud, illustraties en verbanden zonder historische snapshots te wijzigen', () => {
  const answers = completeAnswers({ Q01: 'eigenaar', Q02: 'open', Q34: 'e' })
  const report = {
    ...composeReport(answers),
    meta: { reportNumber: 'QS-20261124-ABCD1234', name: 'Test Persoon', municipality: 'Diest', date: '2026-11-24T12:00:00Z' }
  }
  report.v233.conclusion = 'Opgeslagen persoonlijke conclusie.'
  report.v23.connections = [{
    id: 'TEST', title: 'Opgeslagen verband', text: 'Opgeslagen toelichting.',
    nodes: [
      { icon: 'roof', label: 'Dak', caption: 'Dak volgens snapshot' },
      { icon: 'leaf', label: 'Isolatie', caption: 'Isolatie volgens snapshot' },
      { icon: 'fan', label: 'Ventilatie', caption: 'Ventilatie volgens snapshot' }
    ]
  }]
  assert.equal(isStoredReport(report), true)
  const original = structuredClone(report)
  const rendered = templateText(reportView(report))
  assert.equal((rendered.match(/class="report-page"/g) ?? []).length, 3)
  assert.match(rendered, /dimac-gebouw\.png/)
  assert.match(rendered, /report-diagram-triangle/)
  assert.match(rendered, /Ventilatie volgens snapshot/)
  assert.match(rendered, /Opgeslagen persoonlijke conclusie\./)
  assert.deepEqual(report, original)

  const historical = structuredClone(report)
  historical.reportVersion = 'qs-report-2.3'
  historical.v23.conclusion = 'Historische conclusie.'
  delete historical.v232
  delete historical.v233
  delete historical.v234
  assert.equal(isStoredReport(historical), true)
  const oldRendered = templateText(reportView(historical))
  assert.match(oldRendered, /Historische conclusie\./)
  assert.match(oldRendered, /report-illustration/)
  assert.doesNotMatch(oldRendered, /dimac-gebouw\.png/)
  assert.doesNotMatch(oldRendered, /Premies en financiering/)

  const flat = {
    ...composeReport(completeAnswers({ Q01: 'koper', Q02: 'appartement', Q30: 'groot', SC01: 'beide', Q41: 'rook' })),
    meta: report.meta
  }
  assert.equal(isStoredReport(flat), true)
  const flatRendered = templateText(reportView(flat))
  assert.match(flatRendered, /Veiligheid eerst/)
  assert.match(flatRendered, /Uw appartement en de VME/)
  assert.match(flatRendered, /Vragen voor de verkoper of syndicus/)
})
