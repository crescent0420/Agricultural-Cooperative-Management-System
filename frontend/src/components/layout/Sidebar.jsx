import { useQuery } from '@tanstack/react-query'
import { Link, NavLink } from 'react-router'
import { getDistrict } from '../../api/reference'
import { useAuth } from '../../auth/useAuth'
import { visibleMenu } from '../../navigation/visibleMenu'
import { ROLE_LABELS } from '../../types/auth'
import { Icon } from '../ui/Icon'
import { LanguageSelect } from './LanguageSelect'
import { Logo } from './Logo'
import { ThemeButton } from './ThemeButton'
import { t } from '../../i18n/i18n'

const ROW =
  'flex w-full items-center gap-2.5 rounded-lg text-sm font-medium text-ink hover:bg-active focus-visible:outline-2 focus-visible:outline-ink'

/**
 * The menu for the logged-in user (URD FR-NAV-01), who that is, and the account actions (FR-NAV-05).
 * @param {object} props
 * @param {() => void} [props.onNavigate]  Closes the phone menu after a click.
 * @param {boolean} [props.small]  Only the icons (computers). The words stay for screen readers and as tooltips.
 * @param {() => void} [props.onResize]  Makes the sidebar smaller or wider; without it there is no such button.
 */
export function Sidebar({ onNavigate, small = false, onResize }) {
  const { user, logout } = useAuth()
  const districtId = user?.districtId ?? null
  const district = useQuery({
    queryKey: ['district', districtId],
    queryFn: () => getDistrict(districtId),
    enabled: districtId !== null,
    staleTime: Infinity,
  })
  if (!user) return null

  const groups = visibleMenu(user.permissions ?? [])
  const roleLine = [ROLE_LABELS[user.role], district.data?.name].filter(Boolean).join(' · ')
  const words = small ? 'sr-only' : undefined
  // Rows are thumb-sized on phones and a little lower on computers.
  const row = `${ROW} min-h-11 lg:min-h-9.5 ${small ? 'justify-center' : 'px-3'}`
  const tip = (label) => (small ? label : undefined)

  return (
    <div className="flex min-h-full flex-col gap-3 px-3 pt-2">
      {onResize && (
        <div className={`flex items-center gap-1 ${small ? 'flex-col' : 'justify-between'}`}>
          <Link to="/" title={tip('ACMS')} className="flex min-h-11 items-center gap-2 px-1 text-lg font-bold">
            <Logo />
            <span className={words}>ACMS</span>
          </Link>
          <button
            type="button"
            onClick={onResize}
            title={small ? t('Make the sidebar wider') : t('Make the sidebar smaller')}
            className="grid size-11 place-items-center rounded-lg hover:bg-active focus-visible:outline-2 focus-visible:outline-ink"
          >
            <Icon name={small ? 'panel-left-open' : 'panel-left-close'} className="size-6" />
            <span className="sr-only">{small ? t('Make the sidebar wider') : t('Make the sidebar smaller')}</span>
          </button>
        </div>
      )}

      <nav aria-label={t('Main')} className="space-y-3">
        {groups.map((group) => (
          <div key={group.label ?? 'main'}>
            {group.label && (
              <p className={small ? 'sr-only' : 'mb-1 px-3 text-xs font-semibold text-muted'}>{group.label}</p>
            )}
            {small && group.label && <hr className="mb-2 border-line" />}
            <ul className="space-y-0.5">
              {group.items.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    onClick={onNavigate}
                    title={tip(item.label)}
                    className={({ isActive }) => `${row} ${isActive ? 'bg-active' : ''}`}
                  >
                    <Icon name={item.icon} className={small ? 'size-6' : 'size-5'} />
                    <span className={words}>{item.label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="sticky bottom-0 mt-auto space-y-0.5 border-t border-line bg-side py-2">
        <div className={small ? 'sr-only' : 'px-3 pb-1 leading-tight'}>
          <p className="truncate text-sm font-semibold">{user.username}</p>
          <p className="text-xs text-muted" data-testid="role-line">
            {roleLine}
          </p>
        </div>
        <Link to="/change-password" onClick={onNavigate} title={tip(t('Change password'))} className={row}>
          <Icon name="key-round" />
          <span className={words}>{t('Change password')}</span>
        </Link>
        <LanguageSelect className={`${row} has-focus-visible:outline-2 has-focus-visible:outline-ink`} small={small} />
        <ThemeButton className={row} small={small} />
        <button type="button" onClick={logout} title={tip(t('Log out'))} className={row}>
          <Icon name="log-out" />
          <span className={words}>{t('Log out')}</span>
        </button>
      </div>
    </div>
  )
}
