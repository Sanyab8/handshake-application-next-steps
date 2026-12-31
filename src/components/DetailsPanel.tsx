import { useEffect, useRef, useState, type FormEvent } from 'react'
import { STAGES, type Progress, type Stage, type TrackedJob } from '../types'
import { formatDate } from '../lib/dates'
import { CompanyMark, StatusDot } from './Bits'
import { Icon } from './Icon'

export type PanelField = 'stage' | 'action'

interface Props {
  tracked: TrackedJob
  focusField?: PanelField
  onSave: (progress: Progress) => void
  onClose: () => void
}

export function DetailsPanel({ tracked, focusField, onSave, onClose }: Props) {
  const { job, progress } = tracked
  // Edits stay in this draft until Save, so Cancel only has to throw it away.
  const [draft, setDraft] = useState(progress)
  const [confirming, setConfirming] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const keepEditing = useRef<HTMLButtonElement>(null)

  const change = (edit: Partial<Progress>) => setDraft((d) => ({ ...d, ...edit }))
  const dirty = (Object.keys(draft) as (keyof Progress)[]).some((key) => draft[key] !== progress[key])

  useEffect(() => {
    const el = dialog.current
    // A native modal dialog gives us focus trapping and an inert page behind it.
    el?.showModal()
    if (focusField) el?.querySelector<HTMLElement>(`#field-${focusField}`)?.focus()
    return () => el?.close()
  }, [focusField])

  useEffect(() => {
    if (confirming) keepEditing.current?.focus()
  }, [confirming])

  /** Escape, the X and the backdrop are easy to hit by accident, so they ask first. */
  const dismiss = () => (dirty ? setConfirming(true) : onClose())

  const save = (e: FormEvent) => {
    e.preventDefault()
    const nextAction = draft.nextAction.trim()
    onSave({
      ...draft,
      customStage: draft.stage === 'Other' ? draft.customStage.trim() : '',
      nextAction,
      nextActionDone: nextAction ? draft.nextActionDone : false,
      notes: draft.notes.trim(),
    })
  }

  return (
    <dialog
      ref={dialog}
      className="panel"
      aria-labelledby="panel-title"
      onCancel={(e) => {
        e.preventDefault()
        dismiss()
      }}
      onMouseDown={(e) => e.target === dialog.current && dismiss()}
    >
      <form onSubmit={save}>
        <header className="panel-header">
          <button type="button" className="icon-button" aria-label="Close" onClick={dismiss}><Icon name="close" /></button>
          <h2>Application details</h2>
        </header>

        <div className="panel-body">
          <section className="job-summary">
            <CompanyMark company={job.company} />
            <div>
              <p>{job.company}</p>
              <h3 id="panel-title">{job.role}</h3>
              <p className="muted">{job.location}</p>
              <p className="muted">{job.jobType}</p>
            </div>
          </section>

          <section className="employer-block">
            <dl>
              <div><dt>Status from employer</dt><dd><StatusDot status={job.status} /></dd></div>
              <div><dt>Applied</dt><dd>{job.appliedOn ? `${formatDate(job.appliedOn)} on ${job.appliedVia === 'Handshake' ? 'Handshake' : 'employer site'}` : 'Not yet'}</dd></div>
            </dl>
          </section>

          <section className="own-block">
            <div className="field">
              <label htmlFor="field-stage">My stage</label>
              <div className="select">
                <select
                  id="field-stage"
                  aria-describedby="stage-hint"
                  value={draft.stage ?? ''}
                  onChange={(e) => change({ stage: (e.target.value || null) as Stage | null })}
                >
                  <option value="">Not set</option>
                  {STAGES.map((stage) => <option key={stage}>{stage}</option>)}
                </select>
                <Icon name="chevron" size={14} />
              </div>
              <p id="stage-hint" className="hint">This won’t change the status from the employer.</p>
            </div>

            {draft.stage === 'Other' && (
              <div className="field">
                <label htmlFor="field-custom">Stage name</label>
                <input id="field-custom" type="text" maxLength={40} value={draft.customStage} onChange={(e) => change({ customStage: e.target.value })} />
              </div>
            )}

            <div className="field">
              <label htmlFor="field-action">Next step</label>
              <input
                id="field-action"
                type="text"
                maxLength={80}
                placeholder="For example, complete coding assessment"
                value={draft.nextAction}
                onChange={(e) => change({ nextAction: e.target.value })}
              />
              {draft.nextAction.trim() && (
                <div className="field-row">
                  <label className="check">
                    <input type="checkbox" checked={draft.nextActionDone} onChange={(e) => change({ nextActionDone: e.target.checked })} />
                    Done
                  </label>
                  {draft.nextActionDone && (
                    <button
                      type="button"
                      className="link"
                      onClick={() => {
                        change({ nextAction: '', nextActionDone: false, deadline: null })
                        dialog.current?.querySelector<HTMLElement>('#field-action')?.focus()
                      }}
                    >
                      Replace with a new step
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="field">
              <label htmlFor="field-deadline">Deadline</label>
              <div className="field-row">
                <input
                  id="field-deadline"
                  type="date"
                  min="2026-01-01"
                  max="2030-12-31"
                  value={draft.deadline ?? ''}
                  onChange={(e) => change({ deadline: e.target.value || null })}
                />
                {draft.deadline && (
                  <button
                    type="button"
                    className="link"
                    onClick={() => {
                      change({ deadline: null })
                      dialog.current?.querySelector<HTMLElement>('#field-deadline')?.focus()
                    }}
                  >
                    Remove deadline
                  </button>
                )}
              </div>
            </div>

            <div className="field">
              <label htmlFor="field-notes">Private notes</label>
              <textarea id="field-notes" rows={6} maxLength={4000} aria-describedby="notes-hint" value={draft.notes} onChange={(e) => change({ notes: e.target.value })} />
              <p id="notes-hint" className="hint">Only you can see these. They’re saved in this browser and never shared with employers.</p>
            </div>
          </section>
        </div>

        <footer className="panel-footer">
          {confirming ? (
            <div className="confirm" role="alertdialog" aria-label="Discard your changes?">
              <span>Discard your changes?</span>
              <button ref={keepEditing} type="button" className="button" onClick={() => setConfirming(false)}>Keep editing</button>
              <button type="button" className="button danger" onClick={onClose}>Discard</button>
            </div>
          ) : (
            <>
              <button type="button" className="button" onClick={onClose}>Cancel</button>
              <button type="submit" className="button primary">Save</button>
            </>
          )}
        </footer>
      </form>
    </dialog>
  )
}
