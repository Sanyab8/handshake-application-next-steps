import type { Sort, SortKey, TrackedJob } from '../types'
import { formatDate } from '../lib/dates'
import { lastUpdated, stageLabel } from '../lib/tracker'
import { CompanyMark, Deadline, StatusDot } from './Bits'
import { Icon } from './Icon'
import type { PanelField } from './DetailsPanel'

interface Props {
  jobs: TrackedJob[]
  sort: Sort
  onSort: (key: SortKey) => void
  onOpen: (id: string, focus?: PanelField) => void
  onToggleDone: (id: string) => void
}

// The explicit table roles keep it a table for screen readers on phones,
// where CSS lays each row out as a stacked block.
export function TrackerTable({ jobs, sort, onSort, onOpen, onToggleDone }: Props) {
  const sortable = (key: SortKey, label: string, hint?: string) => (
    <th role="columnheader" className={`col-${key}`} aria-sort={sort.key === key ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'}>
      <button className="sort" onClick={() => onSort(key)}>
        {label}
        <SortArrows active={sort.key === key ? sort.direction : null} />
      </button>
      {hint && <small>{hint}</small>}
    </th>
  )

  return (
    <table className="tracker" role="table" aria-label="My jobs">
      <thead role="rowgroup">
        <tr role="row">
          <th role="columnheader" className="col-company">Company</th>
          <th role="columnheader" className="col-role">Role</th>
          {sortable('status', 'Status', 'From employer')}
          <th role="columnheader" className="col-stage own">My stage<small>Set by you</small></th>
          <th role="columnheader" className="col-action own">Next step</th>
          {sortable('deadline', 'Deadline')}
          {sortable('updated', 'Updated')}
        </tr>
      </thead>
      <tbody role="rowgroup">
        {jobs.map((tracked) => {
          const { job, progress } = tracked
          const stage = stageLabel(progress)
          return (
            <tr
              key={job.id}
              role="row"
              onClick={(e) => {
                // The whole row is a mouse shortcut. Buttons and checkboxes inside it handle themselves.
                if (!(e.target as HTMLElement).closest('button, label, input')) onOpen(job.id)
              }}
            >
              <td role="cell" className="cell-company">
                <div className="company">
                  <CompanyMark company={job.company} />
                  <span>
                    <button className="open-job" id={`open-${job.id}`} onClick={() => onOpen(job.id)} aria-label={`${job.company}, ${job.role}, open details`}>
                      {job.company}
                    </button>
                    <small>{job.industry}</small>
                  </span>
                </div>
              </td>
              <td role="cell" className="cell-role">
                {job.role}
                <small>{job.location}</small>
              </td>
              <td role="cell" className="cell-status"><StatusDot status={job.status} /></td>
              <td role="cell" className="cell-stage">
                {stage ?? <button className="add" onClick={() => onOpen(job.id, 'stage')} aria-label={`Set stage for ${job.company}`}>Set stage</button>}
              </td>
              <td role="cell" className="cell-action">
                {progress.nextAction ? (
                  <label className={progress.nextActionDone ? 'step is-done' : 'step'}>
                    <input
                      type="checkbox"
                      checked={progress.nextActionDone}
                      onChange={() => onToggleDone(job.id)}
                      aria-label={`${progress.nextAction}, ${job.company}, done`}
                    />
                    <span>{progress.nextAction}</span>
                  </label>
                ) : (
                  <button className="add" onClick={() => onOpen(job.id, 'action')} aria-label={`Add next step for ${job.company}`}>Add next step</button>
                )}
              </td>
              <td role="cell" className="cell-deadline">
                {progress.deadline ? <Deadline date={progress.deadline} done={progress.nextActionDone} /> : <span className="none">None</span>}
              </td>
              <td role="cell" className="cell-updated">{formatDate(lastUpdated(tracked))}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

const SortArrows = ({ active }: { active: Sort['direction'] | null }) => (
  <span className={active ? `arrows is-${active}` : 'arrows'}>
    <Icon name="chevron" size={10} />
    <Icon name="chevron" size={10} />
  </span>
)
