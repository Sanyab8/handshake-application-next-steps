import type { Application, Progress, Sort, Stage, StatusTab, TrackedJob } from '../types'
import { STATUS_TABS } from '../types'
import { EMPTY_PROGRESS, STARTING_PROGRESS } from '../data/applications'

export const stageLabel = (p: Progress) => (p.stage === 'Other' ? p.customStage || 'Other' : p.stage)

export const lastUpdated = ({ job, progress }: TrackedJob) =>
  progress.updatedOn && progress.updatedOn > job.statusUpdatedOn ? progress.updatedOn : job.statusUpdatedOn

/** Puts the two halves of each row together: employer data plus the student's own. */
export const trackJobs = (jobs: Application[], saved: Record<string, Progress>): TrackedJob[] =>
  jobs.map((job) => ({ job, progress: saved[job.id] ?? STARTING_PROGRESS[job.id] ?? EMPTY_PROGRESS }))

export interface Filters {
  tab: StatusTab
  search: string
  stage: Stage | 'All'
}

export function filterJobs(jobs: TrackedJob[], { tab, search, stage }: Filters) {
  const query = search.trim().toLowerCase()
  return jobs.filter(
    ({ job, progress }) =>
      (tab === 'All' || job.status === tab) &&
      (stage === 'All' || progress.stage === stage) &&
      (!query || `${job.company} ${job.role}`.toLowerCase().includes(query)),
  )
}

/** Open deadlines first, finished steps next, no deadline last, in either direction. */
const deadlineGroup = ({ progress }: TrackedJob) => (!progress.deadline ? 2 : progress.nextActionDone ? 1 : 0)

export function sortJobs(jobs: TrackedJob[], { key, direction }: Sort) {
  const flip = direction === 'asc' ? 1 : -1
  return [...jobs].sort((a, b) => {
    if (key === 'deadline') {
      const group = deadlineGroup(a) - deadlineGroup(b)
      if (group) return group
      return flip * (a.progress.deadline ?? '').localeCompare(b.progress.deadline ?? '')
    }
    if (key === 'status') return flip * (STATUS_TABS.indexOf(a.job.status) - STATUS_TABS.indexOf(b.job.status))
    return flip * lastUpdated(a).localeCompare(lastUpdated(b))
  })
}
