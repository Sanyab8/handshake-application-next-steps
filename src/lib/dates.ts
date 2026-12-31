/**
 * The demo runs on a fixed date. The sample deadlines are in early January
 * 2027, so using the real clock would turn every row overdue a week later and
 * reviewers would each see a different screen.
 */
export const DEMO_TODAY = '2027-01-02'

const DAY = 86_400_000
// Dates are plain calendar days. Parsing as UTC avoids off-by-one time zone bugs.
const toUtc = (iso: string) => Date.parse(`${iso}T00:00:00Z`)

export const isIsoDate = (value: unknown): value is string =>
  typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(toUtc(value))

export const daysUntil = (iso: string, today = DEMO_TODAY) => Math.round((toUtc(iso) - toUtc(today)) / DAY)

/** 2027-01-05 becomes 1/5/2027, the format the tracker already uses. */
export function formatDate(iso: string) {
  const [year, month, day] = iso.split('-').map(Number)
  return `${month}/${day}/${year}`
}

export type Urgency = 'overdue' | 'soon' | 'later'

export function describeDeadline(iso: string): { urgency: Urgency; label: string } {
  const days = daysUntil(iso)
  if (days < 0) return { urgency: 'overdue', label: days === -1 ? 'Overdue by 1 day' : `Overdue by ${-days} days` }
  if (days === 0) return { urgency: 'soon', label: 'Due today' }
  if (days === 1) return { urgency: 'soon', label: 'Due tomorrow' }
  return { urgency: days <= 3 ? 'soon' : 'later', label: `In ${days} days` }
}
