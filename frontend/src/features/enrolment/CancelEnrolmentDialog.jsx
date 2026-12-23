import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toApiError } from '../../api/errors'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Dialog } from '../../components/ui/Dialog'
import { TextArea } from '../../components/ui/TextArea'
import { applyFieldErrors } from '../../utils/formErrors'
import { t, tx } from '../../i18n/i18n'

/**
 * Cancel an enrolment (URD FR-ENR-04, decision E1). The reason is optional for the farmer and required for the
 * Union Registrar, as in EnrolmentService.cancel. The place goes back to the offering. Refusals are shown here:
 * a farmer after the window has closed, anyone after the season has ended (422), already cancelled (409).
 */
export function CancelEnrolmentDialog({ enrolment, reasonRequired, onCancel, onClose }) {
  const [failure, setFailure] = useState(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { reason: '' } })

  const submit = handleSubmit(async ({ reason }) => {
    setFailure(null)
    try {
      await onCancel(reason.trim())
      onClose()
    } catch (error) {
      const apiError = toApiError(error)
      if (!applyFieldErrors(apiError, setError, ['reason'])) setFailure(apiError)
    }
  })

  return (
    <Dialog
      open
      title={t('Cancel this enrolment?')}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            {t('Keep enrolment')}
          </Button>
          <Button type="submit" form="cancel-enrolment-form" loading={isSubmitting}>
            {t('Cancel enrolment')}
          </Button>
        </>
      }
    >
      <form id="cancel-enrolment-form" onSubmit={submit} noValidate className="space-y-4">
        {failure && <Alert tone="error">{failure.message}</Alert>}
        <p className="text-sm">
          {tx('{farmer} will leave {programme} ({season}), and the place goes back to the offering.', {
            farmer: <strong>{enrolment.farmerName}</strong>,
            programme: <strong>{enrolment.programmeName}</strong>,
            season: enrolment.seasonName,
          })}
        </p>
        <TextArea
          label={reasonRequired ? t('Reason') : t('Reason (optional)')}
          maxLength={500}
          hint={t("At most 500 characters. Kept in the enrolment's record.")}
          error={errors.reason?.message}
          {...register('reason', {
            validate: (v) => !reasonRequired || v.trim().length > 0 || t('Give the reason for cancelling.'),
            maxLength: { value: 500, message: t('Use at most 500 characters.') },
          })}
        />
      </form>
    </Dialog>
  )
}
