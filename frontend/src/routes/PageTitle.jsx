import { useLayoutEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router'
import { t } from '../i18n/i18n'

/**
 * Around every page, for people who cannot see that the page changed:
 *  - the browser tab (and the first thing a screen reader says) names the page, from its main heading;
 *  - after a link opens another page, the focus moves to that heading, so a screen reader reads it and the Tab key
 *    goes on from there instead of from the menu. A page that puts the focus in a field keeps it there, and tabs
 *    under the same heading leave it where it is.
 */
export function PageTitle() {
  const { pathname } = useLocation()
  // Read before the new page appears: a field of that page may take the focus as it does.
  const opener = document.activeElement
  const last = useRef({ pathname, heading: null, arriving: false })

  // A layout effect, so that it notices the new address before the observer below sees the new heading.
  useLayoutEffect(() => {
    if (last.current.pathname !== pathname) last.current.arriving = true
    last.current.pathname = pathname

    const update = () => {
      // While the next page is still downloading, React keeps the old one in the document, hidden.
      const heading = [...document.querySelectorAll('h1')].find((h) => h.checkVisibility?.() ?? true)
      if (!heading) return
      const text = heading.textContent.trim()
      // The start page has a slogan as its heading.
      document.title = `${pathname === '/' ? t('Dashboard') : text} · ACMS`
      if (last.current.arriving && text !== last.current.heading) {
        const { activeElement } = document
        if (activeElement === document.body || activeElement === opener) {
          heading.tabIndex = -1
          heading.focus()
        }
      }
      last.current.arriving = false
      last.current.heading = text
    }
    update()
    // The heading can come later (the page or its record is still loading), or change (another language).
    const observer = new MutationObserver(update)
    observer.observe(document.body, { childList: true, characterData: true, subtree: true })
    return () => observer.disconnect()
  }, [pathname, opener])

  return <Outlet />
}
