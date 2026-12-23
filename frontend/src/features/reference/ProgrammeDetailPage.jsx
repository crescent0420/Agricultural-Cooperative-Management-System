import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { toApiError } from '../../api/errors'
import { addPrerequisite, getProgramme, removePrerequisite, renameProgramme } from '../../api/reference'
import { useAuth } from '../../auth/useAuth'
import { PageHeader } from '../../components/layout/PageHeader'
import { useToast } from '../../components/toast/useToast'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { DataTable } from '../../components/ui/DataTable'
import { Select } from '../../components/ui/Select'
import { PageSpinner } from '../../components/ui/Spinner'
import { ForbiddenPage } from '../errors/ForbiddenPage'
import { NameDialog } from './NameDialog'
import { useTrainingOptions } from './useReferenceOptions'
import { t, tx } from '../../i18n/i18n'

/** /reference/programmes/:id: a crop programme and its prerequisite trainings (URD FR-REF-04, FR-REF-05). */
export function ProgrammeDetailPage() {
  const id = Number(useParams().id)
  const { hasPermission } = useAuth()
  const canManage = hasPermission('REFERENCE_MANAGE')
  const toast = useToast()
  const queryClient = useQueryClient()
  const trainings = useTrainingOptions()
  const [selectedTraining, setSelectedTraining] = useState('')
  const [removing, setRemoving] = useState(null)
  const [renaming, setRenaming] = useState(false)
  const [actionError, setActionError] = useState(null)

  const programme = useQuery({ queryKey: ['programmes', 'detail', id], queryFn: () => getProgramme(id) })
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['programmes'] })

  const add = useMutation({
    mutationFn: (trainingId) => addPrerequisite(id, trainingId),
    onSuccess: async () => {
      setSelectedTraining('')
      setActionError(null)
      await refresh()
      toast.success(t('Prerequisite training added'))
    },
    onError: (error) => setActionError(toApiError(error)),
  })
  const remove = useMutation({
    mutationFn: (trainingId) => removePrerequisite(id, trainingId),
    onSuccess: async () => {
      setRemoving(null)
      setActionError(null)
      await refresh()
      toast.success(t('Prerequisite training removed'))
    },
    onError: (error) => {
      setRemoving(null)
      setActionError(toApiError(error))
    },
  })
  const rename = useMutation({
    mutationFn: (name) => renameProgramme(id, name),
    onSuccess: async (p) => {
      await refresh()
      toast.success(t('Crop programme renamed to {name}', { name: p.name }))
    },
  })

  if (programme.isPending) return <PageSpinner label={t('Loading the crop programme')} />
  if (programme.error) {
    const error = toApiError(programme.error)
    return error.status === 403 ? <ForbiddenPage /> : <Alert tone="error">{error.message}</Alert>
  }

  const p = programme.data
  const linked = new Set(p.prerequisites.map((training) => training.id))
  const available = (trainings.data?.content ?? []).filter((training) => !linked.has(training.id))

  return (
    <>
      <Link to="/reference/programmes" className="mb-3 inline-block text-sm font-semibold text-link hover:underline">
        {t('← Crop programmes')}
      </Link>
      <PageHeader
        title={p.name}
        description={t('Crop programme of {districtName} district', { districtName: p.districtName })}
        actions={
          canManage && (
            <Button variant="secondary" onClick={() => setRenaming(true)}>
              {t('Rename')}
            </Button>
          )
        }
      />

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">{t('Prerequisite trainings')}</h2>
        <p className="text-sm text-muted">
          {t('A farmer must have completed all of these trainings to enrol in this programme.')}
        </p>
        {actionError && <Alert tone="error">{actionError.message}</Alert>}

        {canManage && (
          <form
            className="flex flex-wrap items-end gap-3"
            onSubmit={(event) => {
              event.preventDefault()
              if (selectedTraining) add.mutate(Number(selectedTraining))
            }}
          >
            <Select
              label={t('Training to add')}
              className="min-w-64"
              value={selectedTraining}
              onChange={(e) => setSelectedTraining(e.target.value)}
            >
              <option value="">
                {available.length === 0 ? t('All trainings are already linked') : t('Choose a training…')}
              </option>
              {available.map((training) => (
                <option key={training.id} value={training.id}>
                  {training.name}
                </option>
              ))}
            </Select>
            <Button type="submit" disabled={!selectedTraining} loading={add.isPending}>
              {t('Add training')}
            </Button>
          </form>
        )}

        <DataTable
          caption={t('Prerequisite trainings')}
          columns={[
            { header: t('Training'), cell: (training) => <span className="font-medium">{training.name}</span> },
            ...(canManage
              ? [
                  {
                    header: t('Actions'),
                    className: 'text-right',
                    cell: (training) => (
                      <Button
                        variant="link"
                        onClick={() => setRemoving(training)}
                        aria-label={t('Remove {name}', { name: training.name })}
                      >
                        {t('Remove')}
                      </Button>
                    ),
                  },
                ]
              : []),
          ]}
          rows={p.prerequisites}
          rowKey={(training) => training.id}
          emptyMessage={t('No prerequisite trainings: any active farmer may enrol.')}
        />
      </section>

      <ConfirmDialog
        open={removing !== null}
        title={t('Remove prerequisite training?')}
        confirmLabel={t('Remove')}
        busy={remove.isPending}
        onConfirm={() => removing && remove.mutate(removing.id)}
        onCancel={() => setRemoving(null)}
      >
        {tx('Farmers will no longer need {training} to enrol in {programme}.', {
          training: <strong>{removing?.name}</strong>,
          programme: p.name,
        })}
      </ConfirmDialog>
      {renaming && (
        <NameDialog
          title={t('Rename {name}', { name: p.name })}
          submitLabel={t('Save')}
          maxLength={150}
          initial={{ name: p.name }}
          onSubmit={({ name }) => rename.mutateAsync(name)}
          onClose={() => setRenaming(false)}
        />
      )}
    </>
  )
}
