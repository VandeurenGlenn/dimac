import type { Answers, Option, Question } from './engine.js'

export function selectAnswer(question: Question, active: Answers, options: Option[], id: string): Answers {
  const selected = options.find((option) => option.id === id)
  if (!selected) throw new Error('Ongeldige antwoordkeuze')
  if (!question.multi) return { ...active, [question.id]: id }

  const value = active[question.id]
  const current = Array.isArray(value) ? value : []
  let next: string[]
  if (current.includes(id)) next = current.filter((entry) => entry !== id)
  else if (selected.exclusive) next = [id]
  else next = [...current.filter((entry) => !options.find((option) => option.id === entry)?.exclusive), id]
  const answers = { ...active }
  if (next.length) answers[question.id] = next
  else delete answers[question.id]
  return answers
}
