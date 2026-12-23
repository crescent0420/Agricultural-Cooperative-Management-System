import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../../auth/useAuth'
import { everyList, t } from '../../i18n/i18n'
import { featuresInEveryLanguage, searchFeatures, visibleFeatures } from '../../navigation/features'
import { forgetSearches, recentSearches, rememberSearch } from '../../navigation/recentSearches'
import { Icon } from '../ui/Icon'

const ICON_BUTTON =
  'grid size-11 shrink-0 place-items-center rounded-lg hover:bg-active focus-visible:outline-2 focus-visible:outline-ink sm:hidden'

/**
 * Opens a page by typing its name instead of looking for it in the menu. It lists only what the user may open:
 * the pages found last time while nothing is typed, and the matches while typing, with words of any of the languages.
 * Ctrl K goes to it from anywhere. On phones it is a button that lays the search over the bar.
 */
export function FeatureSearch() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const input = useRef(null)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)

  const [lists, setLists] = useState(null)

  const features = useMemo(() => {
    const permissions = user?.permissions ?? []
    return lists ? featuresInEveryLanguage(permissions, lists) : visibleFeatures(permissions)
  }, [user, lists])
  const typing = query.trim() !== ''
  const [recent, setRecent] = useState(() => recentSearches(user?.id))
  const found = typing
    ? searchFeatures(features, query)
    : recent.map((to) => features.find((feature) => feature.to === to)).filter(Boolean)
  // Nothing typed and nothing remembered: there is nothing to show under the field.
  const showList = open && (typing || found.length > 0)

  useEffect(() => {
    const onKey = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // The words of the other languages are downloaded when the search is first used. Without them (no connection), the
  // search still knows the words of the chosen language.
  useEffect(() => {
    if (open && !lists) everyList().then(setLists, () => {})
  }, [open, lists])

  // On phones the field is only on screen once the search is open.
  useEffect(() => {
    if (open) input.current?.focus()
  }, [open])

  useEffect(() => {
    if (open) document.getElementById(`feature-${active}`)?.scrollIntoView?.({ block: 'nearest' })
  }, [open, active])

  const close = () => {
    setOpen(false)
    setQuery('')
    setActive(0)
    input.current?.blur()
  }
  const go = (feature) => {
    rememberSearch(user.id, feature.to)
    setRecent(recentSearches(user.id))
    close()
    navigate(feature.to)
  }

  const onKeyDown = (event) => {
    if (event.key === 'Escape') close()
    else if (event.key === 'Enter' && found[active]) go(found[active])
    else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      if (found.length > 0) setActive((active + step + found.length) % found.length)
    }
  }

  return (
    <>
      <div
        role="search"
        className={`${open ? 'flex' : 'hidden sm:flex'} absolute inset-0 z-10 items-center gap-1 bg-page px-4 sm:relative sm:inset-auto sm:ml-auto sm:max-w-sm sm:flex-1 sm:px-0`}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) close()
        }}
      >
        <div className="relative flex-1">
          <Icon
            name="search"
            className="pointer-events-none absolute top-1/2 left-3 size-4.5 -translate-y-1/2 text-muted"
          />
          <input
            ref={input}
            type="text"
            role="combobox"
            aria-label={t('Search a page or action…')}
            placeholder={t('Search a page or action…')}
            aria-expanded={showList}
            aria-controls="feature-list"
            aria-autocomplete="list"
            aria-activedescendant={open && found.length > 0 ? `feature-${active}` : undefined}
            aria-keyshortcuts="Control+K"
            autoComplete="off"
            value={query}
            onFocus={() => setOpen(true)}
            onClick={() => setOpen(true)}
            onChange={(event) => {
              setQuery(event.target.value)
              setActive(0)
              setOpen(true)
            }}
            onKeyDown={onKeyDown}
            className="block min-h-10 w-full rounded-lg border border-edge bg-field pr-3 pl-10 text-base text-ink outline-none placeholder:text-muted focus:border-link focus:ring-2 focus:ring-wash-edge sm:text-sm lg:pr-16"
          />
          <kbd
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-2.5 hidden -translate-y-1/2 rounded border border-line px-1.5 py-0.5 font-sans text-xs text-muted lg:block"
          >
            Ctrl K
          </kbd>

          {showList && (
            <div className="absolute inset-x-0 top-full mt-2 max-h-[min(24rem,calc(100dvh-5rem))] overflow-y-auto rounded-xl border border-line bg-card p-2 shadow-lg">
              {!typing && found.length > 0 && (
                <div className="flex min-h-9 items-center justify-between gap-2 pl-3">
                  <p className="text-xs font-semibold text-muted">{t('Recent searches')}</p>
                  <button
                    type="button"
                    onClick={() => {
                      forgetSearches(user.id)
                      setRecent([])
                      input.current?.focus()
                    }}
                    className="min-h-9 rounded-lg px-3 text-xs font-semibold text-link hover:underline focus-visible:outline-2 focus-visible:outline-ink"
                  >
                    {t('Clear')}
                  </button>
                </div>
              )}
              {/* Pressing a result must not take the focus out of the field before the click arrives. */}
              <ul
                id="feature-list"
                role="listbox"
                aria-label={typing ? t('Pages and actions') : t('Recent searches')}
                onMouseDown={(event) => event.preventDefault()}
              >
                {found.map((feature, index) => (
                  <li
                    key={feature.to}
                    id={`feature-${index}`}
                    role="option"
                    aria-selected={index === active}
                    onMouseMove={() => setActive(index)}
                    onClick={() => go(feature)}
                    className={`flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg px-3 py-1.5 text-sm lg:min-h-10 ${index === active ? 'bg-active' : ''}`}
                  >
                    <Icon name={typing ? feature.icon : 'history'} />
                    <span className="flex-1 font-medium">{feature.label}</span>
                    {feature.place && <span className="text-right text-xs text-muted">{feature.place}</span>}
                  </li>
                ))}
              </ul>
              <p role="status" className={found.length === 0 ? 'px-3 py-2 text-sm text-muted' : 'sr-only'}>
                {found.length === 0 && t('Nothing found. Try another word.')}
              </p>
            </div>
          )}
        </div>
        <button type="button" onClick={close} className={ICON_BUTTON}>
          <span className="sr-only">{t('Close search')}</span>
          <Icon name="x" />
        </button>
      </div>
      <button type="button" onClick={() => setOpen(true)} className={`${ICON_BUTTON} ml-auto`}>
        <span className="sr-only">{t('Open search')}</span>
        <Icon name="search" />
      </button>
    </>
  )
}
