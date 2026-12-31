/** Status that comes from Handshake or the employer. Students can't edit it. */
export type EmployerStatus = 'Saved' | 'Applied' | 'Interviewing' | 'Hired' | 'Declined'

export const STATUS_TABS = ['All', 'Saved', 'Applied', 'Interviewing', 'Hired', 'Declined'] as const
export type StatusTab = (typeof STATUS_TABS)[number]

export const STAGES = [
  'Awaiting response',
  'Recruiter screening',
  'Online assessment',
  'Technical interview',
  'Behavioral interview',
  'Final interview',
  'Offer received',
  'Other',
] as const
export type Stage = (typeof STAGES)[number]

/** The employer-owned half of a row. Never written to by the app. */
export interface Application {
  readonly id: string
  readonly company: string
  readonly industry: string
  readonly role: string
  readonly location: string
  readonly jobType: string
  readonly appliedOn: string | null
  readonly appliedVia: 'Handshake' | 'Employer site' | null
  readonly status: EmployerStatus
  readonly statusUpdatedOn: string
}

/** The student-owned half of a row. The only thing we save. Dates are YYYY-MM-DD. */
export interface Progress {
  stage: Stage | null
  /** Student's own wording, used when stage is "Other". */
  customStage: string
  nextAction: string
  nextActionDone: boolean
  deadline: string | null
  notes: string
  updatedOn: string | null
}

export interface TrackedJob {
  job: Application
  progress: Progress
}

export type SortKey = 'status' | 'deadline' | 'updated'
export interface Sort {
  key: SortKey
  direction: 'asc' | 'desc'
}
