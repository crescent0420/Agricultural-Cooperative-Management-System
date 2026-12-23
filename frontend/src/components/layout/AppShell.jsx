import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { LazyOutlet } from './LazyOutlet'
import { PhotoCredits } from './PhotoCredits'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'
import { t } from '../../i18n/i18n'

const SIZE_KEY = 'acms.sidebar'

/** Whether this browser last left the sidebar small. Without storage it simply starts wide. */
function startsSmall() {
  try {
    return localStorage.getItem(SIZE_KEY) === 'small'
  } catch {
    return false
  }
}

/** The frame of every logged-in page: the sidebar (behind a menu button on phones) and the page itself. */
export function AppShell() {
  const location = useLocation()
  // The phone menu remembers the page it was opened on, so moving to another page closes it.
  const [openedOn, setOpenedOn] = useState(null)
  const menuOpen = openedOn === location.pathname
  const setMenuOpen = (open) => setOpenedOn(open ? location.pathname : null)

  const [small, setSmall] = useState(startsSmall)
  const resize = () => {
    setSmall(!small)
    try {
      localStorage.setItem(SIZE_KEY, small ? 'wide' : 'small')
    } catch {
      // Storage is blocked: the size still holds for this visit.
    }
  }

  // Esc closes the phone menu.
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (event) => {
      if (event.key === 'Escape') setOpenedOn(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  return (
    <div className="min-h-screen">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-card focus:px-3 focus:py-2 focus:text-ink"
      >
        {t('Skip to content')}
      </a>
      <TopBar menuOpen={menuOpen} onToggleMenu={() => setMenuOpen(!menuOpen)} />

      <div className="flex">
        <aside
          className={`sticky top-0 hidden h-screen shrink-0 overflow-y-auto overscroll-contain border-r border-line bg-side lg:block print:!hidden ${small ? 'w-18' : 'w-60'}`}
        >
          <Sidebar small={small} onResize={resize} />
        </aside>

        {menuOpen && (
          <div className="fixed inset-0 z-20 lg:hidden">
            <button
              type="button"
              aria-label={t('Close menu')}
              className="absolute inset-0 bg-black/60"
              onClick={() => setMenuOpen(false)}
            />
            <div
              id="mobile-menu"
              className="absolute top-[61px] bottom-0 left-0 w-72 max-w-[85vw] overflow-y-auto overscroll-contain border-r border-line bg-side"
            >
              <Sidebar onNavigate={() => setMenuOpen(false)} />
            </div>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col lg:min-h-screen">
          <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <LazyOutlet />
          </main>
          <footer className="mx-auto w-full max-w-7xl px-4 pb-6 text-sm text-muted sm:px-6 lg:px-8 print:hidden">
            <PhotoCredits />
          </footer>
        </div>
      </div>
    </div>
  )
}
