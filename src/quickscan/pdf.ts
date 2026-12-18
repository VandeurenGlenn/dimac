import { jsPDF } from 'jspdf'
import { CATEGORIES } from './engine.js'
import { withReportRef } from './report.js'
import { woningscanLink } from './links.js'
import { isModernReport, type StoredReport } from './snapshot.js'
import { formatScanPrice } from '../woningscan-catalog.js'
import { buildLegacyPdf } from './pdf/legacy.js'
import { renderSnapshotPdf as renderHistorical } from './pdf/historical-frozen.js'
import { renderSnapshotPdf as render233 } from './pdf/render233.js'
import { renderSnapshotPdf as render234 } from './pdf/render234.js'

const asset = (path: string) => new URL(`quickscan-assets/${path}`, document.baseURI).href

async function loadAsset(url: string): Promise<ArrayBuffer> {
  const response = await fetch(url)
  if (!response.ok || response.headers.get('content-type')?.includes('text/html')) {
    throw new Error('PDF-bestand niet beschikbaar')
  }
  return response.arrayBuffer()
}

export async function buildReportPdf(report: StoredReport): Promise<Blob> {
  if (!isModernReport(report)) return buildLegacyPdf(report, report.meta)
  const dependencies = {
    jsPDF,
    categories: CATEGORIES,
    assets: {
      logo: [asset('dimac-logo.jpg')],
      fonts: {
        serif: [asset('fonts/PlayfairDisplay-Regular.ttf'), asset('fonts/PlayfairDisplay-SemiBold.ttf')],
        sans: [asset('fonts/Inter-Regular.ttf'), asset('fonts/Inter-SemiBold.ttf')]
      },
      art: { building: [asset('dimac-gebouw.png')], house: [asset('dimac-woning.png')] }
    },
    absoluteUrl: (path: string) => new URL(woningscanLink(path), document.baseURI).href,
    withReportRef,
    formatEuro: formatScanPrice,
    vatLabel: 'incl. 21% btw'
  }
  const options = { load: loadAsset, strictAssets: true }
  if (report.reportVersion === 'qs-report-2.3.4') return render234(report, report.meta, dependencies, options)
  if (report.reportVersion === 'qs-report-2.3.3') return render233(report, report.meta, dependencies, options)
  if (['qs-report-2.3', 'qs-report-2.3.1', 'qs-report-2.3.2'].includes(report.reportVersion)) {
    return renderHistorical(report, report.meta, dependencies, options)
  }
  throw new Error('Deze rapportversie kan niet als PDF worden weergegeven')
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30_000)
}
