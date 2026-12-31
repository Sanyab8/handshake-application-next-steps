import type { EmployerStatus } from '../types'
import { describeDeadline, formatDate } from '../lib/dates'

/** Initials instead of real company logos. */
export function CompanyMark({ company }: { company: string }) {
  const initials = company.split(' ').map((word) => word[0]).join('').slice(0, 2)
  return <span className="company-mark" aria-hidden="true">{initials}</span>
}

export const StatusDot = ({ status }: { status: EmployerStatus }) => (
  <span className={`status status-${status.toLowerCase()}`}>{status}</span>
)

export function Deadline({ date, done }: { date: string; done: boolean }) {
  if (done) return <span className="deadline is-done">{formatDate(date)}</span>
  const { urgency, label } = describeDeadline(date)
  return (
    <span className={`deadline is-${urgency}`}>
      {formatDate(date)}
      <small>{label}</small>
    </span>
  )
}
