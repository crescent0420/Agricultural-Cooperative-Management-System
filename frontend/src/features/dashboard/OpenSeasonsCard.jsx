import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router'
import { listSeasons } from '../../api/seasons'
import { Badge } from '../../components/ui/Badge'
import { formatCount, formatDate } from '../../utils/format'
import { CardList, DashboardCard } from './DashboardCard'
import { t, tn } from '../../i18n/i18n'

/** The card shows at most this many open seasons; "See all" opens /seasons filtered the same way. */
export const OPEN_SEASONS_SHOWN = 5

/**
 * Registrar: seasons with an open enrolment window, newest first, at most five, with a small name search.
 * Counting and searching are done by the backend (GET /seasons?enrolmentOpen=true&name=…).
 */
export function OpenSeasonsCard() {
  const [text, setText] = useState('')
  const [name, setName] = useState('')
  const seasons = useQuery({
    queryKey: ['seasons', 'open', name],
    queryFn: () =>
      listSeasons(
        { page: 0, size: OPEN_SEASONS_SHOWN, sortBy: 'startsOn', direction: 'desc' },
        { enrolmentOpen: true, name },
      ),
    placeholderData: keepPreviousData,
  })
  const seeAll = `/seasons?enrolment=open${name ? `&name=${encodeURIComponent(name)}` : ''}`

  return (
    <DashboardCard title={t('Enrolment windows')} query={seasons}>
      {(page) => (
        <div className="space-y-3">
          <form
            role="search"
            aria-label={t('Search open seasons')}
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              setName(text.trim())
            }}
          >
            <label htmlFor="open-season-search" className="sr-only">
              {t('Season name')}
            </label>
            <input
              id="open-season-search"
              type="search"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t('Search a season…')}
              className="min-w-0 flex-1 rounded-lg border border-line px-3 py-1.5 text-sm placeholder:text-xs focus:border-link focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg border border-line px-3 py-1.5 text-sm font-semibold text-link hover:bg-surface"
            >
              {t('Search')}
            </button>
          </form>
          <p className="text-sm text-muted">
            {name
              ? tn(page.totalElements, '{count} open season matches “{name}”', '{count} open seasons match “{name}”', {
                  count: formatCount(page.totalElements),
                  name,
                })
              : tn(
                  page.totalElements,
                  '{count} season has an open enrolment window',
                  '{count} seasons have an open enrolment window',
                  { count: formatCount(page.totalElements) },
                )}
          </p>
          <CardList
            empty={name ? t('No open season matches this search.') : t('No enrolment window is open.')}
            rows={page.content.map((s) => ({
              key: s.id,
              main: s.name,
              detail: `${formatDate(s.startsOn)} – ${formatDate(s.endsOn)}`,
              to: `/seasons/${s.id}`,
              side: <Badge tone="success">{t('Enrolment open')}</Badge>,
            }))}
          />
          <Link
            to={page.totalElements > 0 ? seeAll : '/seasons'}
            className="inline-block text-sm font-semibold text-link hover:underline"
          >
            {page.totalElements > OPEN_SEASONS_SHOWN
              ? t('See all {count} →', { count: formatCount(page.totalElements) })
              : t('Open seasons →')}
          </Link>
        </div>
      )}
    </DashboardCard>
  )
}
