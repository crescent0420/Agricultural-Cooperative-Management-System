import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import { ApiError, toApiError } from '../../api/errors'
import { getGradingScale, replaceGradingScale } from '../../api/reference'
import { useAuth } from '../../auth/useAuth'
import { PageHeader } from '../../components/layout/PageHeader'
import { useToast } from '../../components/toast/useToast'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { DataTable } from '../../components/ui/DataTable'
import { TextField } from '../../components/ui/TextField'
import { applyFieldErrors } from '../../utils/formErrors'
import { t } from '../../i18n/i18n'
import { formatAmount } from '../../utils/format'

const MAX_BANDS = 10
const byMinScoreDesc = (a, b) => b.minScore - a.minScore

/**
 * /grading-scale (URD FR-REF-07). Everyone reads; the Union Registrar replaces the whole scale.
 * Backend rules mirrored in the form: 1-10 bands, unique grades (max 5 characters), unique minimum
 * scores from 0 to 100, and one band starting at 0 so every final score gets a grade.
 */
export function GradingScalePage() {
  const { hasPermission } = useAuth()
  const canManage = hasPermission('GRADING_SCALE_MANAGE')
  const toast = useToast()
  const queryClient = useQueryClient()
  const [editing, setEditing] = useState(false)
  const [failure, setFailure] = useState(null)

  const scale = useQuery({ queryKey: ['grading-scale'], queryFn: getGradingScale })
  const bands = [...(scale.data ?? [])].sort(byMinScoreDesc)

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { bands: [] } })
  const rows = useFieldArray({ control, name: 'bands' })

  const save = useMutation({
    mutationFn: (values) => replaceGradingScale(values),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['grading-scale'] })
      setEditing(false)
      toast.success(t('Grading scale saved'))
    },
  })

  const startEditing = () => {
    reset({ bands: bands.map((b) => ({ grade: b.grade, minScore: b.minScore, description: b.description ?? '' })) })
    setFailure(null)
    setEditing(true)
  }

  const submit = handleSubmit(async ({ bands: values }) => {
    setFailure(null)
    if (!values.some((b) => b.minScore === 0)) {
      setFailure(new ApiError(400, t('One band must start at 0, so that every score gets a grade.')))
      return
    }
    try {
      await save.mutateAsync(
        values.map((b) => ({ grade: b.grade.trim(), minScore: b.minScore, description: b.description.trim() || null })),
      )
    } catch (error) {
      const apiError = toApiError(error)
      if (!applyFieldErrors(apiError, setError, ['bands'])) setFailure(apiError)
    }
  })

  return (
    <>
      <PageHeader
        title={t('Grading scale')}
        description={t('How a final score (0 to 100) becomes a quality grade when results are published.')}
        actions={
          canManage &&
          !editing && (
            <Button onClick={startEditing} disabled={scale.isPending}>
              {t('Edit scale')}
            </Button>
          )
        }
      />

      {!editing && (
        <DataTable
          caption={t('Grading scale')}
          columns={[
            { header: t('Grade'), cell: (b) => <span className="font-semibold">{b.grade}</span> },
            { header: t('From score'), cell: (b) => formatAmount(b.minScore) },
            { header: t('Description'), cell: (b) => b.description ?? '—' },
          ]}
          rows={bands}
          rowKey={(b) => b.grade}
          loading={scale.isPending}
          error={scale.error ? toApiError(scale.error) : null}
          emptyMessage={t('No grading scale has been defined yet.')}
        />
      )}

      {editing && (
        <form onSubmit={submit} noValidate className="space-y-4">
          {failure && <Alert tone="error">{failure.message}</Alert>}
          {errors.bands?.root?.message && <Alert tone="error">{errors.bands.root.message}</Alert>}
          <div className="space-y-3">
            {rows.fields.map((field, index) => (
              <fieldset
                key={field.id}
                className="grid gap-3 rounded-xl border border-line bg-card shadow-xs p-4 sm:grid-cols-[6rem_8rem_1fr_auto] sm:items-start"
              >
                <legend className="sr-only">{t('Band {number}', { number: index + 1 })}</legend>
                <TextField
                  label={t('Grade')}
                  error={errors.bands?.[index]?.grade?.message}
                  {...register(`bands.${index}.grade`, {
                    validate: (value) => {
                      const grade = value.trim()
                      if (!grade) return t('Required.')
                      if (grade.length > 5) return t('Max 5 characters.')
                      const same = getValues('bands').filter(
                        (b) => b.grade.trim().toLowerCase() === grade.toLowerCase(),
                      )
                      return same.length === 1 || t('Used twice.')
                    },
                  })}
                />
                <TextField
                  label={t('From score')}
                  type="number"
                  step="0.01"
                  min={0}
                  max={100}
                  error={errors.bands?.[index]?.minScore?.message}
                  {...register(`bands.${index}.minScore`, {
                    valueAsNumber: true,
                    validate: (value) => {
                      if (Number.isNaN(value)) return t('Required.')
                      if (value < 0 || value > 100) return '0 to 100.'
                      const same = getValues('bands').filter((b) => b.minScore === value)
                      return same.length === 1 || t('Used twice.')
                    },
                  })}
                />
                <TextField
                  label={t('Description (optional)')}
                  error={errors.bands?.[index]?.description?.message}
                  {...register(`bands.${index}.description`, {
                    maxLength: { value: 100, message: t('Max 100 characters.') },
                  })}
                />
                <Button
                  variant="link"
                  className="sm:mt-8"
                  disabled={rows.fields.length === 1}
                  onClick={() => rows.remove(index)}
                  aria-label={t('Remove band {number}', { number: index + 1 })}
                >
                  {t('Remove')}
                </Button>
              </fieldset>
            ))}
          </div>
          <div className="flex flex-wrap justify-between gap-3">
            <Button
              variant="secondary"
              disabled={rows.fields.length >= MAX_BANDS}
              onClick={() => rows.append({ grade: '', minScore: Number.NaN, description: '' })}
            >
              {t('Add band')}
            </Button>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setEditing(false)} disabled={isSubmitting}>
                {t('Cancel')}
              </Button>
              <Button type="submit" loading={isSubmitting}>
                {t('Save scale')}
              </Button>
            </div>
          </div>
          <p className="text-xs text-muted">
            {t('Up to {max} bands. Saving replaces the whole scale.', { max: MAX_BANDS })}
          </p>
        </form>
      )}
    </>
  )
}
