import { t, tn } from '../../i18n/i18n'
import { Button } from './Button'

/**
 * "Page 2 of 5 · 87 records", Previous / Next and rows per page. Pages count from 0 in the API, from 1 on screen.
 * A screen reader says it whenever it changes, for example after a filter. For an empty list it is only for them.
 */
export function Pagination({ page, onPage, onSize }) {
  if (!page) return null
  const empty = page.totalElements === 0
  return (
    <nav
      aria-label={t('Pagination')}
      className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-muted"
    >
      <p aria-live="polite" aria-atomic="true" className={empty ? 'sr-only' : undefined}>
        {!empty && `${t('Page {page} of {pages}', { page: page.page + 1, pages: page.totalPages })} · `}
        {tn(page.totalElements, '{count} record', '{count} records')}
      </p>
      {!empty && (
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2">
            {t('Rows')}
            <select
              value={page.size}
              onChange={(event) => onSize(Number(event.target.value))}
              className="rounded-lg border border-edge bg-field px-2 py-1.5 text-ink"
            >
              {[10, 20, 50, 100].map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
          <Button variant="secondary" disabled={!page.hasPrevious} onClick={() => onPage(page.page - 1)}>
            {t('Previous')}
          </Button>
          <Button variant="secondary" disabled={!page.hasNext} onClick={() => onPage(page.page + 1)}>
            {t('Next')}
          </Button>
        </div>
      )}
    </nav>
  )
}
