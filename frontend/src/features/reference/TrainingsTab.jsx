import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { createTraining, listTrainings, renameTraining } from '../../api/reference'
import { useAuth } from '../../auth/useAuth'
import { useToast } from '../../components/toast/useToast'
import { Button } from '../../components/ui/Button'
import { DataTable } from '../../components/ui/DataTable'
import { Pagination } from '../../components/ui/Pagination'
import { usePagedList } from '../../hooks/usePagedList'
import { NameDialog } from './NameDialog'
import { t } from '../../i18n/i18n'

const SORTABLE = ['id', 'name', 'createdAt']

/** FR-REF-06: list trainings; the Registrar creates and renames them. */
export function TrainingsTab() {
  const { hasPermission } = useAuth()
  const canManage = hasPermission('REFERENCE_MANAGE')
  const toast = useToast()
  const queryClient = useQueryClient()
  const list = usePagedList({ sortBy: 'name' }, SORTABLE)
  const [dialog, setDialog] = useState(null)

  const trainings = useQuery({
    queryKey: ['trainings', list.params],
    queryFn: () => listTrainings(list.params),
    placeholderData: keepPreviousData,
  })
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['trainings'] })
  const create = useMutation({
    mutationFn: (name) => createTraining(name),
    onSuccess: async (training) => {
      await refresh()
      toast.success(t('Training {name} created', { name: training.name }))
    },
  })
  const rename = useMutation({
    mutationFn: ({ id, name }) => renameTraining(id, name),
    onSuccess: async (training) => {
      await refresh()
      toast.success(t('Training renamed to {name}', { name: training.name }))
    },
  })

  const columns = [
    { header: t('Name'), sortField: 'name', cell: (training) => <span className="font-medium">{training.name}</span> },
  ]
  if (canManage) {
    columns.push({
      header: t('Actions'),
      className: 'text-right',
      cell: (training) => (
        <Button
          variant="link"
          onClick={() => setDialog({ mode: 'rename', training: training })}
          aria-label={t('Rename {name}', { name: training.name })}
        >
          {t('Rename')}
        </Button>
      ),
    })
  }

  return (
    <>
      {canManage && (
        <div className="mb-4 flex justify-end">
          <Button onClick={() => setDialog({ mode: 'create' })}>{t('New training')}</Button>
        </div>
      )}
      <DataTable
        caption={t('Trainings')}
        columns={columns}
        rows={trainings.data?.content}
        rowKey={(training) => training.id}
        loading={trainings.isPending}
        error={trainings.error}
        emptyMessage={t('No trainings yet.')}
        sort={list.params}
        onSort={list.toggleSort}
      />
      <Pagination page={trainings.data} onPage={list.setPage} onSize={list.setSize} />
      {dialog?.mode === 'create' && (
        <NameDialog
          title={t('New training')}
          submitLabel={t('Create')}
          maxLength={150}
          onSubmit={({ name }) => create.mutateAsync(name)}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.mode === 'rename' && (
        <NameDialog
          title={t('Rename {name}', { name: dialog.training.name })}
          submitLabel={t('Save')}
          maxLength={150}
          initial={{ name: dialog.training.name }}
          onSubmit={({ name }) => rename.mutateAsync({ id: dialog.training.id, name })}
          onClose={() => setDialog(null)}
        />
      )}
    </>
  )
}
