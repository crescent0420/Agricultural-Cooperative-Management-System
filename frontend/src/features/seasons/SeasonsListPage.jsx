import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router'
import { createSeason, listSeasons } from '../../api/seasons'
import { useAuth } from '../../auth/useAuth'
import { PageHeader } from '../../components/layout/PageHeader'
import { useToast } from '../../components/toast/useToast'
import { Button } from '../../components/ui/Button'
import { DataTable } from '../../components/ui/DataTable'
import { Pagination } from '../../components/ui/Pagination'
import { Select } from '../../components/ui/Select'
import { TextField } from '../../components/ui/TextField'
import { usePagedList } from '../../hooks/usePagedList'
import { formatDate, formatAmount } from '../../utils/format'
import { SeasonDialog } from './SeasonDialog'
import { WindowBadge } from './WindowBadge'
import { t } from '../../i18n/i18n'

/** The fields GET /api/seasons can sort by (SeasonService.SEASON_SORT_FIELDS). */
const SORTABLE = ['id', 'name', 'startsOn', 'endsOn', 'createdAt']

/** ?enrolment=open|closed in the address → the backend's enrolmentOpen=true|false. */
const WINDOW_FILTER = { open: true, closed: false }

/** /seasons: every season with its dates, land limit and enrolment window (URD FR-SEA-01, FR-SEA-02). */
export function SeasonsListPage() {
  const { hasPermission } = useAuth()
  const canManage = hasPermission('SEASON_MANAGE')
  const toast = useToast()
  const queryClient = useQueryClient()
  const list = usePagedList({ sortBy: 'startsOn', direction: 'desc' }, SORTABLE)
  const [creating, setCreating] = useState(false)
  const name = list.filter('name')
  const enrolment = list.filter('enrolment')
  const filters = { name, enrolmentOpen: WINDOW_FILTER[enrolment] }
  const searching = Boolean(name || enrolment)
  const [text, setText] = useState(name)

  const seasons = useQuery({
    queryKey: ['seasons', 'list', list.params, filters],
    queryFn: () => listSeasons(list.params, filters),
    placeholderData: keepPreviousData,
  })
  const search = (event) => {
    event.preventDefault()
    list.setFilter('name', text.trim())
  }
  const clear = () => {
    setText('')
    list.setFilters({ name: '', enrolment: '' })
  }
  const create = useMutation({
    mutationFn: (values) => createSeason(values),
    onSuccess: async (s) => {
      await queryClient.invalidateQueries({ queryKey: ['seasons'] })
      toast.success(t('Season {name} created', { name: s.name }))
    },
  })

  return (
    <>
      <PageHeader
        photo="wheat"
        title={t('Seasons')}
        description={t('Growing seasons, their land limit per farmer and their enrolment windows.')}
        actions={canManage && <Button onClick={() => setCreating(true)}>{t('New season')}</Button>}
      />
      <form
        role="search"
        aria-label={t('Search seasons')}
        onSubmit={search}
        className="mb-4 grid gap-3 rounded-xl border border-line bg-card shadow-xs p-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        <TextField
          label={t('Season name')}
          placeholder="e.g. 2026"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <Select
          label={t('Enrolment window')}
          value={enrolment}
          onChange={(e) => list.setFilter('enrolment', e.target.value)}
        >
          <option value="">{t('All seasons')}</option>
          <option value="open">{t('Open')}</option>
          <option value="closed">{t('Closed')}</option>
        </Select>
        <div className="flex items-end gap-2">
          <Button type="submit">{t('Search')}</Button>
          <Button variant="secondary" onClick={clear}>
            {t('Clear')}
          </Button>
        </div>
      </form>
      <DataTable
        caption={t('Seasons')}
        columns={[
          {
            header: t('Name'),
            sortField: 'name',
            cell: (s) => (
              <Link to={`/seasons/${s.id}`} className="font-medium text-link hover:underline">
                {s.name}
              </Link>
            ),
          },
          { header: t('Starts'), sortField: 'startsOn', cell: (s) => formatDate(s.startsOn) },
          { header: t('Ends'), sortField: 'endsOn', cell: (s) => formatDate(s.endsOn) },
          { header: t('Land limit (ha)'), className: 'text-right', cell: (s) => formatAmount(s.maxLandHectares) },
          { header: t('Distribution'), cell: (s) => formatDate(s.distributionDate) },
          { header: t('Enrolment'), cell: (s) => <WindowBadge open={s.enrolmentOpen} /> },
        ]}
        rows={seasons.data?.content}
        rowKey={(s) => s.id}
        loading={seasons.isPending}
        error={seasons.error}
        emptyMessage={searching ? t('No seasons match this search.') : t('No seasons yet.')}
        sort={list.params}
        onSort={list.toggleSort}
      />
      <Pagination page={seasons.data} onPage={list.setPage} onSize={list.setSize} />
      {creating && <SeasonDialog onSave={create.mutateAsync} onClose={() => setCreating(false)} />}
    </>
  )
}
