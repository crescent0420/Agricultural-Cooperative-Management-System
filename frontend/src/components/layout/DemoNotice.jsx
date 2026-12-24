import { ROLE_LABELS } from '../../types/auth'
import { useAuth } from '../../auth/useAuth'
import { t } from '../../i18n/i18n'

/** Above every page of a demo visitor: what they are looking at, and the way out. */
export function DemoNotice() {
  const { user, logout } = useAuth()
  if (!user?.demo) return null

  return (
    <aside
      aria-label={t('Demo')}
      className="mb-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-lg border border-accent-500 bg-accent-500/10 px-4 py-1 text-sm print:hidden"
    >
      <p className="py-2">
        {t('Demo, as {role}: you can look at everything, but not change anything.', { role: ROLE_LABELS[user.role] })}
      </p>
      <button
        type="button"
        onClick={logout}
        className="min-h-11 rounded-sm font-semibold text-link hover:underline focus-visible:outline-2 focus-visible:outline-ink"
      >
        {t('Leave the demo')}
      </button>
    </aside>
  )
}
