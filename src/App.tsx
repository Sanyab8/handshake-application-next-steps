import { useCallback, useMemo, useState } from 'react'
import { APPLICATIONS } from './data/applications'
import { AppShell } from './components/AppShell'
import { Toast, type ToastMessage } from './components/Toast'
import { DEMO_TODAY } from './lib/dates'
import { clearProgress, loadProgress, saveProgress, type SavedProgress } from './lib/storage'
import { trackJobs } from './lib/tracker'
import { MyJobs } from './screens/MyJobs'
import type { Progress } from './types'

export function App() {
  const [saved, setSaved] = useState<SavedProgress>(loadProgress)
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const jobs = useMemo(() => trackJobs(APPLICATIONS, saved), [saved])

  const notify = (text: string, undo?: () => void) => setToast({ id: Date.now(), text, undo })
  const dismissToast = useCallback(() => setToast(null), [])

  /** Updates the screen and the browser together, and says so if the browser refuses. */
  const store = (next: SavedProgress, text: string, undo?: () => void) => {
    setSaved(next)
    notify(saveProgress(next) ? text : 'Your browser blocked saving. Changes will be lost when you refresh.', undo)
  }

  const save = (id: string, progress: Progress) =>
    store({ ...saved, [id]: { ...progress, updatedOn: DEMO_TODAY } }, 'Changes saved')

  const toggleDone = (id: string) => {
    const before = saved
    const tracked = jobs.find(({ job }) => job.id === id)
    if (!tracked) return
    const done = !tracked.progress.nextActionDone
    store(
      { ...saved, [id]: { ...tracked.progress, nextActionDone: done, updatedOn: DEMO_TODAY } },
      done ? `Done: ${tracked.progress.nextAction}` : `Reopened: ${tracked.progress.nextAction}`,
      () => {
        setSaved(before)
        saveProgress(before)
      },
    )
  }

  const reset = () => {
    const before = saved
    setSaved({})
    notify(clearProgress() ? 'Demo data reset' : 'Your browser blocked the reset.', () => {
      setSaved(before)
      saveProgress(before)
    })
  }

  return (
    <>
      <AppShell onReset={reset} onUnavailable={(name) => notify(`${name} isn’t part of this prototype.`)}>
        <MyJobs jobs={jobs} onSave={save} onToggleDone={toggleDone} />
      </AppShell>
      <Toast message={toast} onDismiss={dismissToast} />
    </>
  )
}
