export const reportReferencePattern = /^QS-\d{8}-[A-Z0-9]{8}$/

export function reportReference(value: string | null | undefined): string | undefined {
  return value && reportReferencePattern.test(value) ? value : undefined
}

export function woningscanLink(path: string, reference?: string): string {
  const target = new URL(path, 'https://dimac.be')
  if (target.origin !== 'https://dimac.be' || !['/woningscan', '/woningscan.html'].includes(target.pathname)) {
    throw new Error('Onbekende link in Quickscan-rapport')
  }
  const params = new URLSearchParams(target.search)
  const ref = reportReference(reference) ?? reportReference(params.get('rapport'))
  params.delete('rapport')
  if (ref) params.set('rapport', ref)
  if (target.hash === '#pakketten') params.set('sectie', 'pakketten')
  if (target.hash === '#aanvraag') params.set('sectie', 'aanvraag')
  const query = params.toString()
  return `./woningscan.html${query ? `?${query}` : ''}`
}

export function currentScanParams(): URLSearchParams {
  return new URLSearchParams(location.search)
}
