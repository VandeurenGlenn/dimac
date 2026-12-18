import { migrateAnswers, type Answers } from './engine.js'

export type Stage = 'intro' | 'questions' | 'preview' | 'form' | 'report'
export const SESSION_KEY = 'dimac-quickscan-v2.3.4'
const OLD_KEYS = [
  'dimac-quickscan-v2.3.3',
  'dimac-quickscan-v2.3.2',
  'dimac-quickscan-v2.2.1',
  'dimac-quickscan-v2.2',
  'dimac-quickscan-v2.1',
  'dimac-quickscan-v1'
]

export interface Saved {
  stage: Stage
  answers: Answers
  index: number
  startedAt: number
  currentId?: string | null
  catchUp?: boolean
  pageHistory?: string[]
}

function isSaved(value: unknown): value is Saved {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const saved = value as Record<string, unknown>
  if (!['intro', 'questions', 'preview', 'form', 'report'].includes(String(saved.stage))) return false
  if (!saved.answers || typeof saved.answers !== 'object' || Array.isArray(saved.answers)) return false
  if (!Object.values(saved.answers).every((answer) =>
    typeof answer === 'string' || (Array.isArray(answer) && answer.every((item) => typeof item === 'string'))
  )) return false
  return Number.isInteger(saved.index) && Number(saved.index) >= 0 &&
    typeof saved.startedAt === 'number' && Number.isFinite(saved.startedAt) && saved.startedAt >= 0 &&
    (saved.currentId === undefined || saved.currentId === null || typeof saved.currentId === 'string') &&
    (saved.catchUp === undefined || typeof saved.catchUp === 'boolean') &&
    (saved.pageHistory === undefined ||
      (Array.isArray(saved.pageHistory) && saved.pageHistory.every((id) => typeof id === 'string')))
}

export function readSaved(store: Pick<Storage, 'getItem'>): Saved | null {
  for (const key of [SESSION_KEY, ...OLD_KEYS.slice(0, -1)]) {
    const raw = store.getItem(key)
    if (!raw) continue
    const saved: unknown = JSON.parse(raw)
    if (!isSaved(saved)) throw new Error('Ongeldige opgeslagen Quickscan')
    if (key === SESSION_KEY) return saved

    let answers = saved.answers
    if (key === 'dimac-quickscan-v2.2') answers = migrateAnswers(answers, '2.2')
    if (key === 'dimac-quickscan-v2.1') answers = migrateAnswers(answers, '2.1')
    if (typeof answers.H01 === 'string') answers = { ...answers, H01: [answers.H01] }
    return { ...saved, answers, stage: saved.stage === 'intro' ? 'intro' : 'questions', index: 0, currentId: null, pageHistory: [] }
  }
  return null
}

export function saveSession(store: Pick<Storage, 'setItem' | 'removeItem'>, saved: Saved): void {
  store.setItem(SESSION_KEY, JSON.stringify(saved))
  for (const key of OLD_KEYS) store.removeItem(key)
}

export function clearSession(store: Pick<Storage, 'removeItem'>): void {
  for (const key of [SESSION_KEY, ...OLD_KEYS]) store.removeItem(key)
}
