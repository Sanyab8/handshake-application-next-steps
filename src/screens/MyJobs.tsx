import { useMemo, useState } from 'react'
import { STAGES, STATUS_TABS, type Progress, type Sort, type SortKey, type TrackedJob } from '../types'
import { filterJobs, sortJobs, type Filters } from '../lib/tracker'
import { DetailsPanel, type PanelField } from '../components/DetailsPanel'
import { Icon } from '../components/Icon'
import { TrackerTable } from '../components/TrackerTable'

const NO_FILTERS: Filters = { tab: 'All', search: '', stage: 'All' }

const EMPTY_TAB_TEXT = {
  All: 'Jobs you save or apply to will show up here.',
  Saved: 'You have no saved jobs.',
  Applied: 'You have no jobs with this status.',
  Interviewing: 'No employers have moved you to interviewing yet.',
  Hired: 'No employers have marked you as hired yet.',
  Declined: 'No employers have declined your applications.',
}

interface Props {
  jobs: TrackedJob[]
  onSave: (id: string, progress: Progress) => void
  onToggleDone: (id: string) => void
}

export function MyJobs({ jobs, onSave, onToggleDone }: Props) {
  const [filters, setFilters] = useState(NO_FILTERS)
  const [sort, setSort] = useState<Sort>({ key: 'deadline', direction: 'asc' })
  const [open, setOpen] = useState<{ id: string; focus?: PanelField } | null>(null)

  const visible = useMemo(() => sortJobs(filterJobs(jobs, filters), sort), [jobs, filters, sort])
  const selected = jobs.find(({ job }) => job.id === open?.id)
  const narrowed = filters.search.trim() !== '' || filters.stage !== 'All'

  const changeSort = (key: SortKey) =>
    setSort((s) => ({ key, direction: s.key === key && s.direction === 'asc' ? 'desc' : 'asc' }))

  const closePanel = () => {
    const id = open?.id
    setOpen(null)
    // The row may have moved after a save, so find it again and return focus there.
    requestAnimationFrame(() => document.getElementById(`open-${id}`)?.focus())
  }

  return (
    <div className="content">
      <div className="tabs" role="group" aria-label="Filter by status">
        {STATUS_TABS.map((tab) => (
          <button key={tab} aria-pressed={filters.tab === tab} onClick={() => setFilters({ ...filters, tab })}>{tab}</button>
        ))}
      </div>

      <div className="toolbar">
        <div className="search">
          <input
            type="search"
            placeholder="Search"
            aria-label="Search by company or role"
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          />
          <Icon name="search" />
        </div>
        <div className="select pill">
          <select
            aria-label="Filter by my stage"
            value={filters.stage}
            onChange={(e) => setFilters({ ...filters, stage: e.target.value as Filters['stage'] })}
          >
            <option value="All">My stage</option>
            {STAGES.map((stage) => <option key={stage}>{stage}</option>)}
          </select>
          <Icon name="chevron" size={14} />
        </div>
        <div className="select pill mobile-sort">
          <select aria-label="Sort by" value={sort.key} onChange={(e) => setSort({ key: e.target.value as SortKey, direction: e.target.value === 'updated' ? 'desc' : 'asc' })}>
            <option value="deadline">Sort: Deadline</option>
            <option value="updated">Sort: Updated</option>
            <option value="status">Sort: Status</option>
          </select>
          <Icon name="chevron" size={14} />
        </div>
        <p className="count" role="status">{visible.length === 1 ? '1 job' : `${visible.length} jobs`}</p>
      </div>

      {visible.length > 0 ? (
        <TrackerTable
          jobs={visible}
          sort={sort}
          onSort={changeSort}
          onOpen={(id, focus) => setOpen({ id, focus })}
          onToggleDone={onToggleDone}
        />
      ) : (
        <div className="empty">
          <h2>{narrowed ? 'No jobs match your search' : 'Nothing here yet'}</h2>
          <p>{narrowed ? 'Try a different company, role or stage.' : EMPTY_TAB_TEXT[filters.tab]}</p>
          {narrowed && <button className="button" onClick={() => setFilters({ ...NO_FILTERS, tab: filters.tab })}>Clear filters</button>}
        </div>
      )}

      {selected && (
        <DetailsPanel
          key={selected.job.id}
          tracked={selected}
          focusField={open?.focus}
          onClose={closePanel}
          onSave={(progress) => {
            onSave(selected.job.id, progress)
            closePanel()
          }}
        />
      )}
    </div>
  )
}
