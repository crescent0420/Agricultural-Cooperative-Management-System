import { Link } from 'react-router'
import { t } from '../../i18n/i18n'

/** FR-NAV-03: a page the user's role may not open (typed URL, or a 403 from the API). */
export function ForbiddenPage() {
  return (
    <section className="mx-auto max-w-lg py-12 text-center">
      <p className="text-sm font-semibold text-warning">403</p>
      <h1 className="mt-2 text-2xl font-semibold">{t('Not available to you')}</h1>
      <p className="mt-2 text-muted">
        {t(
          'Your role does not include access to this page. If you need it for your work, ask the system administrator.',
        )}
      </p>
      <Link to="/" className="mt-6 inline-block font-semibold text-link hover:underline">
        {t('Back to the dashboard')}
      </Link>
    </section>
  )
}
