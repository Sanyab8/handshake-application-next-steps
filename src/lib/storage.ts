import { STAGES, type Progress, type Stage } from '../types'
import { isIsoDate } from './dates'

const KEY = 'application-next-steps:v1'

export type SavedProgress = Record<string, Progress>

const text = (value: unknown) => (typeof value === 'string' ? value : '')

/** Browser storage can be edited or go stale, so check each field before using it. */
function parseProgress(raw: unknown): Progress | null {
  if (typeof raw !== 'object' || raw === null) return null
  const r = raw as Record<string, unknown>
  return {
    stage: STAGES.includes(r.stage as Stage) ? (r.stage as Stage) : null,
    customStage: text(r.customStage),
    nextAction: text(r.nextAction),
    nextActionDone: r.nextActionDone === true,
    deadline: isIsoDate(r.deadline) ? r.deadline : null,
    notes: text(r.notes),
    updatedOn: isIsoDate(r.updatedOn) ? r.updatedOn : null,
  }
}

/** Returns only the rows the student has edited. */
export function loadProgress(): SavedProgress {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    if (typeof parsed !== 'object' || parsed === null) return {}
    const saved: SavedProgress = {}
    for (const [id, raw] of Object.entries(parsed)) {
      const progress = parseProgress(raw)
      if (progress) saved[id] = progress
    }
    return saved
  } catch {
    return {}
  }
}

/** False means the browser refused, for example because storage is blocked or full. */
export function saveProgress(saved: SavedProgress): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(saved))
    return true
  } catch {
    return false
  }
}

export function clearProgress(): boolean {
  try {
    localStorage.removeItem(KEY)
    return true
  } catch {
    return false
  }
}
