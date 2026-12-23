import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../../auth/useAuth'
import { t } from '../../i18n/i18n'
import { Icon } from '../ui/Icon'
import { Avatar } from './Avatar'
import { LanguageSelect } from './LanguageSelect'
import { ThemeButton } from './ThemeButton'
import { usePicture } from './usePicture'
import { useRoleLine } from './useRoleLine'

const ROW =
  'flex w-full min-h-11 lg:min-h-10 items-center gap-2.5 rounded-lg px-3 text-sm font-medium text-ink hover:bg-active focus-visible:outline-2 focus-visible:outline-ink has-focus-visible:outline-2 has-focus-visible:outline-ink'

// A new language draws the whole page again; the menu it was chosen in then opens again.
let openAgain = false

/** Top right on every page: who is logged in, and everything about their own account (URD FR-NAV-05). */
export function UserMenu() {
  const { user, logout } = useAuth()
  const roleLine = useRoleLine(user)
  const picture = usePicture(user?.pictureId)
  const [open, setOpen] = useState(() => openAgain)
  const box = useRef(null)
  const button = useRef(null)
  const close = () => setOpen(false)

  useEffect(() => {
    openAgain = false
  }, [])

  // Esc, or a press outside the menu, closes it.
  useEffect(() => {
    if (!open) return
    const onKey = (event) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    const onPress = (event) => {
      if (!box.current?.contains(event.target)) setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onPress)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onPress)
    }
  }, [open])

  if (!user) return null
  const name = user.fullName ?? user.username

  return (
    <div
      ref={box}
      className="relative"
      onBlur={(event) => {
        // The keyboard moved on to the page behind the menu.
        if (event.relatedTarget && !box.current?.contains(event.relatedTarget)) close()
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="user-menu"
        onClick={() => setOpen(!open)}
        className="flex min-h-11 items-center gap-2 rounded-lg p-1.5 text-sm font-semibold hover:bg-active focus-visible:outline-2 focus-visible:outline-ink sm:pr-2.5"
      >
        <span className="sr-only">{t('Your account')}</span>
        <Avatar name={name} picture={picture} />
        <span className="hidden max-w-48 truncate sm:block">{name}</span>
        <Icon name="chevron-down" className={`size-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          id="user-menu"
          className="absolute top-full right-0 mt-2 max-h-[calc(100dvh-5rem)] w-72 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-xl border border-line bg-card p-2 shadow-lg"
        >
          <div className="flex items-center gap-3 px-3 pt-2 pb-3">
            <Avatar name={name} picture={picture} className="size-10 text-sm" />
            <div className="min-w-0 leading-snug">
              <p className="truncate text-sm font-semibold">{name}</p>
              {user.fullName && <p className="truncate text-xs text-muted">{user.username}</p>}
              <p className="text-xs text-muted" data-testid="role-line">
                {roleLine}
              </p>
            </div>
          </div>
          <div className="space-y-0.5 border-t border-line py-2">
            <Link to="/account" onClick={close} className={ROW}>
              <Icon name="user-round" />
              {t('Profile settings')}
            </Link>
            <Link to="/change-password" className={ROW}>
              <Icon name="key-round" />
              {t('Change password')}
            </Link>
          </div>
          <div className="space-y-0.5 border-t border-line py-2">
            <LanguageSelect className={ROW} onChoose={() => (openAgain = true)} />
            <ThemeButton className={ROW} />
          </div>
          <div className="border-t border-line pt-2">
            <button type="button" onClick={logout} className={ROW}>
              <Icon name="log-out" />
              {t('Log out')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
