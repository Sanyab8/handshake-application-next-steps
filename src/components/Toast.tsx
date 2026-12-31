import { useEffect } from 'react'
import { Icon } from './Icon'

export interface ToastMessage {
  id: number
  text: string
  undo?: () => void
}

export function Toast({ message, onDismiss }: { message: ToastMessage | null; onDismiss: () => void }) {
  useEffect(() => {
    if (!message) return
    const timer = setTimeout(onDismiss, message.undo ? 8000 : 5000)
    return () => clearTimeout(timer)
  }, [message, onDismiss])

  return (
    <div className="toast-region" role="status">
      {message && (
        <div className="toast">
          <span>{message.text}</span>
          {message.undo && <button onClick={() => { message.undo?.(); onDismiss() }}>Undo</button>}
          <button aria-label="Dismiss" onClick={onDismiss}><Icon name="close" size={14} /></button>
        </div>
      )}
    </div>
  )
}
