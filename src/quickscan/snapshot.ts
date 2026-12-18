import type { QuickscanReport } from './engine.js'
import type { StoredQuickscanReport23 } from './report.js'
import { reportReference, woningscanLink } from './links.js'
import { ICONS, ILLUSTRATIONS } from './pdf/art.js'

export interface ReportMeta {
  reportNumber: string
  name: string
  municipality: string
  date: string
}

type LegacyApartment = Omit<NonNullable<QuickscanReport['apartment']>, 'groups' | 'syndic'> & {
  groups?: NonNullable<QuickscanReport['apartment']>['groups']
  syndic?: string[]
}

export type StoredLegacyReport = Omit<QuickscanReport, 'apartment' | 'nextStep' | 'energy' | 'notices' | 'safety' | 'unknown'> & {
  apartment?: LegacyApartment | null
  nextStep?: QuickscanReport['nextStep']
  energy?: string[]
  notices?: QuickscanReport['notices']
  safety: { id: string; title: string; text: string }[]
  unknown: Omit<QuickscanReport['unknown'], 'skipped'> & { skipped?: QuickscanReport['unknown']['skipped'] }
  packageAdvice?: { text: string }
}

export type StoredReport = (StoredLegacyReport | StoredQuickscanReport23) & { meta: ReportMeta }

const record = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

const strings = (value: Record<string, unknown>, ...keys: string[]) =>
  keys.every((key) => typeof value[key] === 'string')

const items = (value: unknown, ...keys: string[]): value is Record<string, unknown>[] =>
  Array.isArray(value) && value.every((item) => record(item) && strings(item, ...keys))

const stringList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string')

const optionalText = (value: unknown) => value === undefined || value === null || typeof value === 'string'

const iconItems = (value: unknown) => Array.isArray(value) && value.every((item) =>
  record(item) && typeof item.icon === 'string' && Object.hasOwn(ICONS, item.icon)
)

function sources(value: unknown): boolean {
  return Array.isArray(value) && value.every((source) => {
    if (!record(source) || !strings(source, 'label', 'url')) return false
    try {
      return new URL(String(source.url)).protocol === 'https:'
    } catch {
      return false
    }
  })
}

function scanPath(value: unknown): boolean {
  if (typeof value !== 'string') return false
  try {
    woningscanLink(value)
    return true
  } catch {
    return false
  }
}

function apartment(value: unknown): boolean {
  if (value === undefined || value === null) return true
  if (!record(value) || !strings(value, 'title') || !items(value.items, 'label', 'value') ||
      !stringList(value.signals) || (value.syndic !== undefined && !stringList(value.syndic)) ||
      !stringList(value.notes)) return false
  return value.groups === undefined || (Array.isArray(value.groups) && value.groups.every((group) =>
    record(group) && strings(group, 'title') && items(group.items, 'label', 'value') && stringList(group.signals)
  ))
}

export function isModernReport(report: StoredReport): report is StoredQuickscanReport23 & { meta: ReportMeta } {
  return 'v23' in report && !!report.v23
}

export function isStoredReport(value: unknown): value is StoredReport {
  if (!record(value) || !record(value.meta) || !record(value.category) || !record(value.unknown)) return false
  const meta = value.meta
  const currentReference = reportReference(typeof meta.reportNumber === 'string' ? meta.reportNumber : undefined)
  const legacyReference = typeof meta.reportNumber === 'string' && /^QS-\d{8}-[A-Z0-9]{6}$/.test(meta.reportNumber)
  if (!strings(meta, 'reportNumber', 'name', 'municipality', 'date') ||
      (!currentReference && !legacyReference) || Number.isNaN(Date.parse(String(meta.date)))) return false
  if (!strings(value, 'reportVersion', 'summary', 'limits') ||
      !strings(value.category, 'label', 'text') || !strings(value.unknown, 'label', 'text') ||
      !items(value.safety, 'id', 'title', 'text') || !items(value.points, 'title', 'text', 'next') ||
      !items(value.profile, 'label', 'value') || !items(value.combinations, 'title', 'text')) return false
  if (value.nextStep !== undefined && (!record(value.nextStep) || !strings(value.nextStep, 'title', 'text'))) return false
  if (value.packageAdvice !== undefined && (!record(value.packageAdvice) || !strings(value.packageAdvice, 'text'))) return false
  if (value.level !== null && (!Number.isInteger(value.level) || Number(value.level) < 0 || Number(value.level) > 3)) return false
  if (!items(value.unknown.items, 'label') ||
      (value.unknown.skipped !== undefined && !items(value.unknown.skipped, 'label')) ||
      !optionalText(value.unknown.sentence) || !apartment(value.apartment) ||
      (value.energy !== undefined && !stringList(value.energy)) ||
      (value.notices !== undefined && !items(value.notices, 'title', 'text'))) return false
  if (!('v23' in value)) {
    return ['qs-report-2026.10-1', 'qs-report-2.1', 'qs-report-2.2',
      'qs-report-2.2.1', 'qs-report-2.2.2'].includes(String(value.reportVersion))
  }

  if (!currentReference) return false
  if (!['qs-report-2.3', 'qs-report-2.3.1', 'qs-report-2.3.2', 'qs-report-2.3.3', 'qs-report-2.3.4'].includes(String(value.reportVersion))) return false
  const modern = value.v23
  if (!record(modern) || !record(modern.recommendation)) return false
  const recommendation = modern.recommendation
  if (!items(modern.facts, 'label', 'value') || !items(modern.highlights, 'title', 'short') ||
      !items(modern.domains, 'title', 'statusLabel', 'analysis') ||
      !items(modern.connections, 'title', 'text') || !items(modern.actions, 'title', 'text') ||
      !items(modern.documents, 'label', 'statusLabel') ||
      !strings(modern, 'conclusion', 'adviceTitle') ||
      !strings(recommendation, 'title', 'motivation', 'gains', 'ctaLabel', 'infoPath', 'infoLabel', 'limitation', 'priceNote') ||
      !stringList(recommendation.benefits) || !scanPath(recommendation.infoPath) ||
      (recommendation.ctaPath !== null && !scanPath(recommendation.ctaPath)) ||
      (recommendation.price !== null && typeof recommendation.price !== 'number')) return false
  if (typeof modern.illustration !== 'string' || !Object.hasOwn(ILLUSTRATIONS, modern.illustration) ||
      !iconItems(modern.highlights) || !iconItems(modern.domains) || !iconItems(modern.actions) ||
      !modern.domains.every((domain: unknown) => record(domain) &&
        ['geen', 'beperkt', 'duidelijk', 'ernstig', 'onvoldoende'].includes(String(domain.status)))) return false
  if (!modern.connections.every((connection: unknown) => record(connection) &&
      items(connection.nodes, 'label', 'caption') && iconItems(connection.nodes) &&
      [2, 3].includes(connection.nodes.length))) return false
  if (modern.coOwnership !== undefined && modern.coOwnership !== null &&
      (!record(modern.coOwnership) || !items(modern.coOwnership.cards, 'title', 'text') ||
       !iconItems(modern.coOwnership.cards) ||
       !stringList(modern.coOwnership.questions) || !stringList(modern.coOwnership.checklist))) return false
  if (recommendation.drone !== undefined && recommendation.drone !== null &&
      (!record(recommendation.drone) || typeof recommendation.drone.price !== 'number' ||
       !strings(recommendation.drone, 'text', 'condition'))) return false
  if (recommendation.secondary !== undefined && recommendation.secondary !== null &&
      (!record(recommendation.secondary) || !strings(recommendation.secondary, 'name', 'text') ||
       typeof recommendation.secondary.price !== 'number' || !scanPath(recommendation.secondary.path))) return false
  if (value.v232 !== undefined && (!record(value.v232) || !record(value.v232.energy) ||
      !strings(value.v232, 'legalVerifiedAt') || !strings(value.v232.energy, 'title', 'text') ||
      !stringList(value.v232.energy.points) || !Array.isArray(value.v232.legal) ||
      !value.v232.legal.every((legal: unknown) => record(legal) && strings(legal, 'title', 'text') &&
        stringList(legal.verify) && sources(legal.sources)) ||
      !Array.isArray(value.v232.phases) || !value.v232.phases.every((phase: unknown) =>
        record(phase) && strings(phase, 'id', 'title', 'why') && stringList(phase.items) && optionalText(phase.decide)) ||
      !items(value.v232.documents, 'label', 'statusLabel') || !record(value.v232.actions) ||
      !items(value.v232.actions.technical, 'title', 'text') || !iconItems(value.v232.actions.technical) ||
      !items(value.v232.actions.documents, 'title', 'text') || !iconItems(value.v232.actions.documents))) return false
  if (value.v233 !== undefined && (!record(value.v233) || !strings(value.v233, 'conclusion') ||
      !items(value.v233.documents, 'label', 'statusLabel') ||
      (value.v233.coverage !== undefined && (!record(value.v233.coverage) || !strings(value.v233.coverage, 'label'))))) return false
  if (value.v234 !== undefined && (!record(value.v234) || !record(value.v234.premiums) ||
      !strings(value.v234.premiums, 'title', 'intro', 'note', 'closing') ||
      !stringList(value.v234.premiums.relevant) || !sources(value.v234.premiums.sources))) return false
  return true
}

export function deliveryMessage(status: string): string {
  if (status === 'delivered') return 'De afleverdienst heeft de aflevering bevestigd.'
  if (status === 'accepted') return 'De afleverdienst heeft uw e-mail aanvaard. Aflevering is nog niet bevestigd.'
  if (status === 'failed') return 'De e-mail kon voorlopig niet worden verstuurd. U kunt het rapport hieronder bekijken en downloaden.'
  if (status === 'niet_geconfigureerd') return 'E-maillevering is nog niet actief. U kunt het rapport hieronder bekijken en downloaden.'
  if (['pending', 'sending', 'retry_scheduled'].includes(status)) return 'De e-maillevering is in voorbereiding.'
  return 'De status van de e-maillevering is niet bevestigd. U kunt het rapport hieronder bekijken en downloaden.'
}
