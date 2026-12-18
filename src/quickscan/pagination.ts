import { activeAnswers, isComplete, SKIP, visibleQuestions, type Answers, type Question } from './engine.js'

const QUESTIONS_PER_PAGE = 4

export function questionPage(visible: readonly Question[], currentId: string): Question[] {
  const start = visible.findIndex((question) => question.id === currentId)
  if (start < 0) throw new Error('Huidige vraag ontbreekt')
  const step = visible[start].step
  return visible.slice(start, start + QUESTIONS_PER_PAGE).filter((question) => question.step === step)
}

export function previousPageStart(visible: readonly Question[], currentId: string): string | null {
  const index = visible.findIndex((question) => question.id === currentId)
  if (index < 0) throw new Error('Huidige vraag ontbreekt')
  if (index === 0) return null
  const step = visible[index - 1].step
  let start = index - 1
  while (start > 0 && visible[start - 1].step === step && index - start < QUESTIONS_PER_PAGE) start--
  return visible[start].id
}

export function pageCanAdvance(questions: readonly Question[], answers: Answers): boolean {
  return questions.length > 0 && questions.every((question) => {
    const value = answers[question.id]
    return (value !== undefined && value !== SKIP) || Boolean(question.optional && !question.safety)
  })
}

export function canAutoAdvancePage(
  questions: readonly Question[],
  answers: Answers,
  selectedQuestion: Question
): boolean {
  return !selectedQuestion.multi && pageCanAdvance(questions, answers)
}

export type PageAdvance =
  | { kind: 'refresh'; answers: Answers }
  | { kind: 'next'; answers: Answers; currentId: string; catchUp: boolean }
  | { kind: 'preview'; answers: Answers }

export function advanceQuestionPage(rawAnswers: Answers, currentId: string, catchUp: boolean): PageAdvance {
  const active = activeAnswers(rawAnswers)
  const currentPage = questionPage(visibleQuestions(active), currentId)
  if (!pageCanAdvance(currentPage, active)) throw new Error('Beantwoord alle verplichte vragen')

  const withSkipped = { ...active }
  for (const question of currentPage) {
    if (withSkipped[question.id] === undefined && question.optional && !question.safety) {
      withSkipped[question.id] = SKIP
    }
  }

  const answers = activeAnswers(withSkipped)
  const visible = visibleQuestions(answers)
  const updatedPage = questionPage(visible, currentId)
  if (updatedPage.some((question) => answers[question.id] === undefined)) {
    return { kind: 'refresh', answers }
  }

  if (!catchUp) {
    const lastId = updatedPage[updatedPage.length - 1].id
    const next = visible[visible.findIndex((question) => question.id === lastId) + 1]
    if (next) return { kind: 'next', answers, currentId: next.id, catchUp: false }
  }

  const missing = visible.find((question) => answers[question.id] === undefined)
  if (missing) return { kind: 'next', answers, currentId: missing.id, catchUp: true }
  if (isComplete(answers)) return { kind: 'preview', answers }
  throw new Error('Onvolledige vragenlijst')
}
