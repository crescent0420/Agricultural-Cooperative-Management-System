import { NavLink } from 'react-router'
import { useAuth } from '../../auth/useAuth'
import { useWaitingRoleRequests } from '../../hooks/useWaitingRoleRequests'
import { visibleMenu } from '../../navigation/visibleMenu'
import { Icon } from '../ui/Icon'
import { t } from '../../i18n/i18n'

const ROW =
  'flex w-full items-center gap-2.5 rounded-lg text-left text-sm font-medium text-ink hover:bg-active focus-visible:outline-2 focus-visible:outline-ink min-h-11 lg:min-h-9.5'

/** The number of role requests that wait, at their menu item. */
function WaitingRequests({ small }) {
  const count = useWaitingRoleRequests()
  if (count === 0) return null
  return (
    <span
      className={`rounded-full bg-brand-700 text-center text-xs font-semibold text-white ${small ? 'absolute top-0.5 right-0.5 min-w-4 px-1' : 'ml-auto min-w-5 px-1.5 py-0.5'}`}
    >
      <span aria-hidden="true">{count}</span>
      <span className="sr-only">{t('{count} waiting', { count })}</span>
    </span>
  )
}

/**
 * The menu for the logged-in user (URD FR-NAV-01). Only the pages: everything about the account is in UserMenu.
 * The pages scroll on their own above the button at the bottom, so the two can never cover each other.
 * @param {object} props
 * @param {() => void} [props.onNavigate]  Closes the phone menu after a click.
 * @param {boolean} [props.small]  Only the icons (computers). The words stay for screen readers and as tooltips.
 * @param {() => void} [props.onResize]  Makes the sidebar smaller or wider; without it there is no such button.
 */
export function Sidebar({ onNavigate, small = false, onResize }) {
  const { user } = useAuth()
  if (!user) return null

  const groups = visibleMenu(user.permissions ?? [])
  const words = small ? 'sr-only' : undefined
  const row = `${ROW} ${small ? 'justify-center' : 'px-3'}`
  const resizeLabel = small ? t('Expand menu') : t('Collapse menu')

  return (
    <div className="flex h-full flex-col">
      <nav aria-label={t('Main')} className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3 py-3">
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
                    title={small ? item.label : undefined}
                    className={({ isActive }) => `relative ${row} ${isActive ? 'bg-active' : ''}`}
                  >
                    <Icon name={item.icon} className={small ? 'size-6' : 'size-5'} />
                    <span className={words}>{item.label}</span>{' '}
                    {item.to === '/admin/role-requests' && <WaitingRequests small={small} />}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {onResize && (
        <div className="border-t border-line px-3 py-2">
          <button type="button" onClick={onResize} title={small ? resizeLabel : undefined} className={row}>
            <Icon name={small ? 'panel-left-open' : 'panel-left-close'} className={small ? 'size-6' : 'size-5'} />
            <span className={words}>{resizeLabel}</span>
          </button>
        </div>
      )}
    </div>
  )
}
