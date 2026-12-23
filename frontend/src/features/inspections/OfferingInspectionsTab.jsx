import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { toApiError } from '../../api/errors'
import { createInspection, deleteInspection, listInspections, updateInspection } from '../../api/inspections'
import { useAuth } from '../../auth/useAuth'
import { useToast } from '../../components/toast/useToast'
import { Alert } from '../../components/ui/Alert'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { DataTable } from '../../components/ui/DataTable'
import { ForbiddenPage } from '../errors/ForbiddenPage'
import { useOffering } from '../offerings/useOffering'
import { InspectionDialog } from './InspectionDialog'
import { t, tx } from '../../i18n/i18n'
import { formatAmount, formatPercent } from '../../utils/format'

const frozen = () =>
  t('Results of this offering have been submitted, so its inspections can no longer change (they decide the scores).')

/**
 * Offering page, Inspections tab (URD FR-INS-01, 02): the inspections with their weights' total.
 * Only the offering's assigned Field Officer adds, edits or deletes. Once frozen, trying any of these shows
 * why instead (project rule: warnings on attempt).
 */
export function OfferingInspectionsTab() {
  const offering = useOffering()
  const { user, hasPermission } = useAuth()
  const toast = useToast()
  const queryClient = useQueryClient()
  const canManage = hasPermission('INSPECTION_MANAGE') && user?.id === offering.fieldOfficerId
  const [editing, setEditing] = useState(null) // {} = new, or an inspection
  const [deleting, setDeleting] = useState(null)
  const [deleteError, setDeleteError] = useState(null)
  const [frozenTried, setFrozenTried] = useState(false)

  const key = ['inspections', offering.id]
  const list = useQuery({ queryKey: key, queryFn: () => listInspections(offering.id) })
  const refresh = () => queryClient.invalidateQueries({ queryKey: key })

  const save = useMutation({
    mutationFn: (values) =>
      editing?.id ? updateInspection(editing.id, values) : createInspection(offering.id, values),
    onSuccess: async (saved) => {
      await refresh()
      toast.success(t('Inspection {name} saved', { name: saved.name }))
    },
  })
  const remove = useMutation({
    mutationFn: (inspection) => deleteInspection(inspection.id),
    onSuccess: async () => {
      const name = deleting.name
      setDeleting(null)
      await refresh()
      toast.success(t('Inspection {name} deleted', { name }))
    },
    onError: (error) => setDeleteError(toApiError(error)),
  })

  if (list.error && toApiError(list.error).status === 403) return <ForbiddenPage />

  const data = list.data
  const tryChange = (action) => () => (data?.frozen ? setFrozenTried(true) : action())
  const freeWeightFor = (inspection) =>
    data ? Number((100 - data.totalWeight + (inspection?.weight ?? 0)).toFixed(2)) : 100

  const columns = [
    { header: t('Inspection'), cell: (i) => <span className="font-medium">{i.name}</span> },
    { header: t('Maximum score'), className: 'text-right', cell: (i) => formatAmount(i.maxScore) },
    { header: t('Weight'), className: 'text-right', cell: (i) => formatPercent(i.weight) },
  ]
  if (canManage) {
    columns.push({
      header: t('Actions'),
      className: 'text-right',
      cell: (i) => (
        <span className="inline-flex gap-3">
          <Button
            variant="link"
            onClick={tryChange(() => setEditing(i))}
            aria-label={t('Edit {name}', { name: i.name })}
          >
            {t('Edit')}
          </Button>
          <Button
            variant="link"
            onClick={tryChange(() => {
              setDeleteError(null)
              setDeleting(i)
            })}
            aria-label={t('Delete {name}', { name: i.name })}
          >
            {t('Delete')}
          </Button>
        </span>
      ),
    })
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-sm">
          <span>
            {tx('Weights total {total} of 100%', { total: <strong>{data ? `${data.totalWeight}%` : '…'}</strong> })}
          </span>
          {data &&
            (data.weightsComplete ? <Badge tone="success">{t('Complete')}</Badge> : <Badge>{t('Not complete')}</Badge>)}
          {data?.frozen && <Badge>{t('Frozen')}</Badge>}
        </p>
        {canManage && <Button onClick={tryChange(() => setEditing({}))}>{t('Add inspection')}</Button>}
      </div>
      {frozenTried && <Alert tone="warning">{frozen()}</Alert>}
      <DataTable
        caption={t('Inspections')}
        columns={columns}
        rows={data?.inspections}
        rowKey={(i) => i.id}
        loading={list.isPending}
        error={list.error}
        emptyMessage={t('No inspections defined yet.')}
      />
      {editing && (
        <InspectionDialog
          inspection={editing.id ? editing : null}
          freeWeight={freeWeightFor(editing.id ? editing : null)}
          onSave={save.mutateAsync}
          onClose={() => setEditing(null)}
        />
      )}
      <ConfirmDialog
        open={deleting !== null}
        title={t('Delete {name}?', { name: deleting?.name ?? '' })}
        confirmLabel={t('Delete')}
        busy={remove.isPending}
        onConfirm={() => remove.mutate(deleting)}
        onCancel={() => setDeleting(null)}
      >
        <div className="space-y-3">
          {deleteError && <Alert tone="error">{deleteError.message}</Alert>}
          <p>{t('The inspection is removed from this offering. Its weight becomes free again.')}</p>
        </div>
      </ConfirmDialog>
    </section>
  )
}
