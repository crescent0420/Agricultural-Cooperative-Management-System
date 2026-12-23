import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toApiError } from '../../api/errors'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Dialog } from '../../components/ui/Dialog'
import { Select } from '../../components/ui/Select'
import { Spinner } from '../../components/ui/Spinner'
import { TextField } from '../../components/ui/TextField'
import { applyFieldErrors } from '../../utils/formErrors'
import { hectaresRules, maxParticipantsRules } from './offeringRules'
import { useFieldOfficers } from './useFieldOfficers'
import { t } from '../../i18n/i18n'

/**
 * Edit an offering (URD FR-OFF-04): Field Officer, hectares, maximum. The programme and season never change.
 * S3: hectares are locked once a farmer has enrolled; the maximum may not go below the enrolled count
 * (the backend answers 409 with the reason, shown here).
 */
export function EditOfferingDialog({ offering, onSave, onClose }) {
  const [failure, setFailure] = useState(null)
  const officers = useFieldOfficers(offering.districtId)
  const hectaresLocked = offering.enrolledCount > 0
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      fieldOfficerId: String(offering.fieldOfficerId),
      hectaresPerParticipant: offering.hectaresPerParticipant,
      maxParticipants: offering.maxParticipants,
    },
  })

  const submit = handleSubmit(async (values) => {
    setFailure(null)
    try {
      await onSave({
        fieldOfficerId: Number(values.fieldOfficerId),
        // A locked field is sent unchanged, so the backend sees no change of hectares.
        hectaresPerParticipant: hectaresLocked
          ? offering.hectaresPerParticipant
          : Number(values.hectaresPerParticipant),
        maxParticipants: Number(values.maxParticipants),
      })
      onClose()
    } catch (error) {
      const apiError = toApiError(error)
      if (!applyFieldErrors(apiError, setError, ['fieldOfficerId', 'hectaresPerParticipant', 'maxParticipants'])) {
        setFailure(apiError)
      }
    }
  })

  // The current officer stays selectable even when no longer in the G8 list (e.g. disabled since).
  const listed = officers.data ?? []
  const options = listed.some((o) => o.id === offering.fieldOfficerId)
    ? listed
    : [
        {
          id: offering.fieldOfficerId,
          username: t('{fieldOfficerUsername} (no longer available)', {
            fieldOfficerUsername: offering.fieldOfficerUsername,
          }),
        },
        ...listed,
      ]

  return (
    <Dialog
      open
      title={t('Edit {programmeName}, {seasonName}', {
        programmeName: offering.programmeName,
        seasonName: offering.seasonName,
      })}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            {t('Cancel')}
          </Button>
          <Button type="submit" form="edit-offering-form" loading={isSubmitting}>
            {t('Save')}
          </Button>
        </>
      }
    >
      {officers.isPending ? (
        <Spinner label={t('Loading the Field Officers')} />
      ) : (
        <form id="edit-offering-form" onSubmit={submit} noValidate className="space-y-4">
          {failure && <Alert tone="error">{failure.message}</Alert>}
          <Select
            label={t('Field Officer')}
            error={errors.fieldOfficerId?.message}
            hint={t('Enabled Field Officers of {districtName}.', { districtName: offering.districtName })}
            {...register('fieldOfficerId', { required: t('Choose a Field Officer.') })}
          >
            {options.map((o) => (
              <option key={o.id} value={o.id}>
                {o.username}
              </option>
            ))}
          </Select>
          <TextField
            label={t('Hectares per participant')}
            type="number"
            step="0.01"
            inputMode="decimal"
            blockedReason={
              hectaresLocked
                ? t('Cannot change: {enrolledCount} farmer(s) already enrolled with this land size.', {
                    enrolledCount: offering.enrolledCount,
                  })
                : undefined
            }
            error={errors.hectaresPerParticipant?.message}
            {...register('hectaresPerParticipant', hectaresLocked ? {} : hectaresRules)}
          />
          <TextField
            label={t('Maximum participants')}
            type="number"
            step="1"
            inputMode="numeric"
            hint={t('{enrolledCount} already enrolled: the maximum cannot go below that.', {
              enrolledCount: offering.enrolledCount,
            })}
            error={errors.maxParticipants?.message}
            {...register('maxParticipants', maxParticipantsRules)}
          />
        </form>
      )}
    </Dialog>
  )
}
