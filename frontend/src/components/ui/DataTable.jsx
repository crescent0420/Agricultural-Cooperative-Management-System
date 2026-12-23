import { Alert } from './Alert'
import { Spinner } from './Spinner'
import { t } from '../../i18n/i18n'

/**
 * One column of a DataTable.
 * @template T
 * @typedef {object} Column
 * @property {string} header
 * @property {(row: T) => import('react').ReactNode} cell
 * @property {string} [sortField]  The backend's sortBy value; only columns the endpoint can sort get one.
 * @property {string} [className]
 */

/** A table with loading, empty and error states and sortable headers (URD NFR-05). Scrolls sideways on phones. */
export function DataTable({ caption, columns, rows, rowKey, loading, error, emptyMessage, sort, onSort }) {
  if (error) return <Alert tone="error">{error.message}</Alert>

  return (
    <div className="overflow-x-auto rounded-xl border border-line bg-card shadow-xs">
      <table className="min-w-full text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="border-b border-line bg-surface text-xs font-semibold text-muted">
          <tr>
            {columns.map((column) => {
              const sorted = column.sortField && sort?.sortBy === column.sortField
              return (
                <th
                  key={column.header}
                  scope="col"
                  className={`px-4 py-3 ${column.className ?? ''}`}
                  aria-sort={sorted ? (sort?.direction === 'asc' ? 'ascending' : 'descending') : undefined}
                >
                  {column.sortField && onSort ? (
                    <button
                      type="button"
                      onClick={() => onSort(column.sortField)}
                      className="inline-flex items-center gap-1 hover:text-ink"
                    >
                      {column.header}
                      <span aria-hidden="true">{sorted ? (sort?.direction === 'asc' ? '▲' : '▼') : '↕'}</span>
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {loading ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-8 text-center text-link">
                <Spinner label={t('Loading')} />
              </td>
            </tr>
          ) : !rows || rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-8 text-center text-muted">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={rowKey(row)} className="hover:bg-surface/60">
                {columns.map((column) => (
                  <td key={column.header} className={`px-4 py-3 align-middle ${column.className ?? ''}`}>
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
