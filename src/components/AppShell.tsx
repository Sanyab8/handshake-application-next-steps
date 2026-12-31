import { useEffect, useRef, useState, type ReactNode } from 'react'
import { DEMO_TODAY, formatDate } from '../lib/dates'
import { Icon, type IconName } from './Icon'

const NAV: { label: string; icon: IconName; badge?: number }[][] = [
  [
    { label: 'Explore', icon: 'explore' },
    { label: 'Jobs', icon: 'jobs' },
    { label: 'Inbox', icon: 'inbox', badge: 2 },
  ],
  [
    { label: 'Feed', icon: 'feed' },
    { label: 'AI showcase', icon: 'showcase' },
    { label: 'Events', icon: 'events' },
    { label: 'People', icon: 'people' },
    { label: 'Employers', icon: 'employers' },
    { label: 'Career center', icon: 'career' },
  ],
]

interface Props {
  children: ReactNode
  onReset: () => void
  /** Called for navigation that is shown for context but not built. */
  onUnavailable: (name: string) => void
}

export function AppShell({ children, onReset, onUnavailable }: Props) {
  const [navOpen, setNavOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const navButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!menuOpen && !navOpen) return
    const onPointer = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (menuOpen) menuButton.current?.focus()
      if (navOpen) navButton.current?.focus()
      setMenuOpen(false)
      setNavOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [menuOpen, navOpen])

  return (
    <div className="shell">
      <a className="skip-link" href="#main">Skip to my jobs</a>

      <nav id="site-nav" className={navOpen ? 'sidebar is-open' : 'sidebar'} aria-label="Main">
        <img className="mark" src="./favicon.svg" alt="" width="30" height="30" />
        {NAV.map((group, i) => (
          <ul key={i}>
            {group.map(({ label, icon, badge }) => {
              const current = label === 'Jobs'
              return (
                <li key={label}>
                  <button
                    className={current ? 'nav-item is-current' : 'nav-item'}
                    aria-current={current ? 'page' : undefined}
                    onClick={() => {
                      setNavOpen(false)
                      if (!current) onUnavailable(label)
                    }}
                  >
                    <Icon name={icon} />
                    {label}
                    {badge && <span className="badge" aria-label={`${badge} unread`}>{badge}</span>}
                  </button>
                </li>
              )
            })}
          </ul>
        ))}
      </nav>
      {navOpen && <div className="nav-scrim" onClick={() => setNavOpen(false)} />}

      <div className="page">
        <header className="topbar">
          <button
            ref={navButton}
            className="icon-button nav-toggle"
            aria-label="Navigation"
            aria-expanded={navOpen}
            aria-controls="site-nav"
            onClick={() => setNavOpen(!navOpen)}
          >
            <Icon name="menu" />
          </button>
          <h1>My jobs</h1>
          <p className="prototype-label">
            <strong>Prototype with made-up data</strong>
            <span>Demo date {formatDate(DEMO_TODAY)}</span>
          </p>
          <button className="icon-button" aria-label="Notifications" onClick={() => onUnavailable('Notifications')}>
            <Icon name="bell" size={20} />
          </button>
          <div className="account" ref={menuRef}>
            <button
              ref={menuButton}
              className="avatar"
              aria-label="Account menu for Maya Torres"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              MT
            </button>
            {menuOpen && (
              <div className="account-menu">
                <p>Maya Torres</p>
                <button
                  onClick={() => {
                    setMenuOpen(false)
                    menuButton.current?.focus()
                    onReset()
                  }}
                >
                  Reset demo data
                </button>
              </div>
            )}
          </div>
        </header>
        <main id="main" tabIndex={-1}>{children}</main>
      </div>
    </div>
  )
}
