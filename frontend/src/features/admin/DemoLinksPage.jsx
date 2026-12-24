import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { createDemoLink, listDemoLinks, turnOffDemoLink } from '../../api/demoLinks'
import { toApiError } from '../../api/errors'
import { PageHeader } from '../../components/layout/PageHeader'
import { useToast } from '../../components/toast/useToast'
import { Alert } from '../../components/ui/Alert'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { DataTable } from '../../components/ui/DataTable'
import { Dialog } from '../../components/ui/Dialog'
import { Pagination } from '../../components/ui/Pagination'
import { Select } from '../../components/ui/Select'
import { TextField } from '../../components/ui/TextField'
import { usePagedList } from '../../hooks/usePagedList'
import { t } from '../../i18n/i18n'
import { formatDateTime } from '../../utils/format'

const SORTABLE = ['id', 'createdAt', 'expiresAt']

/** /admin/demo-links: links that let somebody without an account look around (BR-33). */
export function DemoLinksPage() {
  const toast = useToast()
  const queryClient = useQueryClient()
  const list = usePagedList({ sortBy: 'createdAt', direction: 'desc' }, SORTABLE)
  const links = useQuery({
    queryKey: ['demo-links', list.params],
    queryFn: () => listDemoLinks(list.params),
    placeholderData: keepPreviousData,
  })
  const [creating, setCreating] = useState(false)
  const [stopping, setStopping] = useState(null)
  const [failure, setFailure] = useState(null)
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['demo-links'] })

  const turnOff = useMutation({
    mutationFn: (link) => turnOffDemoLink(link.id),
    onMutate: () => setFailure(null),
    onSuccess: () => toast.success(t('The demo link has been turned off.')),
    onError: (error) => setFailure(toApiError(error)),
    onSettled: () => {
      setStopping(null)
      return refresh()
    },
  })

  return (
    <>
      <PageHeader
        title={t('Demo links')}
        description={t(
          'Show ACMS to somebody without an account. Whoever has the link can look at everything, farmers included, but cannot change anything.',
        )}
        actions={<Button onClick={() => setCreating(true)}>{t('Make a demo link')}</Button>}
      />
      {failure && (
        <div className="mb-4">
          <Alert tone="error">{failure.message}</Alert>
        </div>
      )}
      <DataTable
        caption={t('Demo links')}
        columns={[
          { header: t('For'), cell: (l) => <p className="max-w-72 min-w-32 font-medium break-words">{l.label}</p> },
          {
            header: t('State'),
            cell: (l) =>
              l.working ? (
                <Badge tone="success">{t('Works')}</Badge>
              ) : (
                <Badge>{l.turnedOffAt ? t('Turned off') : t('Ended')}</Badge>
              ),
          },
          {
            header: t('Works until'),
            sortField: 'expiresAt',
            cell: (l) => <span className="whitespace-nowrap">{formatDateTime(l.expiresAt)}</span>,
          },
          {
            header: t('Visits'),
            cell: (l) => (
              <>
                {l.timesOpened}
                {l.lastOpenedAt && (
                  <span className="block text-xs whitespace-nowrap text-muted">
                    {t('Last: {when}', { when: formatDateTime(l.lastOpenedAt) })}
                  </span>
                )}
              </>
            ),
          },
          {
            header: t('Made'),
            sortField: 'createdAt',
            cell: (l) => (
              <>
                <span className="whitespace-nowrap">{formatDateTime(l.createdAt)}</span>
                <span className="block text-xs text-muted">{l.createdBy}</span>
              </>
            ),
          },
          {
            header: t('Actions'),
            cell: (l) =>
              l.working && (
                <Button
                  variant="secondary"
                  aria-label={t('Turn off the link for {label}', { label: l.label })}
                  onClick={() => setStopping(l)}
                >
                  {t('Turn off')}
                </Button>
              ),
          },
        ]}
        rows={links.data?.content}
        rowKey={(l) => l.id}
        loading={links.isPending}
        error={links.error}
        emptyMessage={t('There are no demo links yet.')}
        sort={list.params}
        onSort={list.toggleSort}
      />
      <Pagination page={links.data} onPage={list.setPage} onSize={list.setSize} />

      {creating && <NewLinkDialog onCreated={refresh} onClose={() => setCreating(false)} />}
      <ConfirmDialog
        open={stopping !== null}
        title={t('Turn off this demo link?')}
        confirmLabel={t('Turn off')}
        busy={turnOff.isPending}
        onConfirm={() => turnOff.mutate(stopping)}
        onCancel={() => setStopping(null)}
      >
        {t('The link for {label} stops at once, also for visitors who are looking around now.', {
          label: stopping?.label,
        })}
      </ConfirmDialog>
    </>
  )
}

/** First the form, then the finished link: this is the only moment the link can be copied. */
function NewLinkDialog({ onCreated, onClose }) {
  const [failure, setFailure] = useState(null)
  const [created, setCreated] = useState(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { label: '', days: '7' } })
  const submit = handleSubmit(async ({ label, days }) => {
    setFailure(null)
    try {
      setCreated(await createDemoLink({ label: label.trim(), days: Number(days) }))
      onCreated()
    } catch (error) {
      const apiError = toApiError(error)
      const issue = apiError.fieldErrors.find(({ field }) => field === 'label')
      if (issue) setError('label', { message: issue.message })
      else setFailure(apiError)
    }
  })

  if (created) return <FinishedLink link={created} onClose={onClose} />

  return (
    <Dialog
      open
      title={t('Make a demo link')}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            {t('Cancel')}
          </Button>
          <Button onClick={submit} loading={isSubmitting}>
            {t('Make the link')}
          </Button>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        {failure && <Alert tone="error">{failure.message}</Alert>}
        <TextField
          label={t('Who is it for?')}
          hint={t('Only administrators see this, for example: Interview on Monday.')}
          maxLength={100}
          error={errors.label?.message}
          {...register('label', { validate: (value) => value.trim() !== '' || t('Say who the link is for.') })}
        />
        <Select label={t('How long does it work?')} {...register('days')}>
          <option value="1">{t('1 day')}</option>
          <option value="7">{t('7 days')}</option>
          <option value="30">{t('30 days')}</option>
        </Select>
      </form>
    </Dialog>
  )
}

function FinishedLink({ link, onClose }) {
  const address = `${window.location.origin}/demo?token=${encodeURIComponent(link.token)}`
  const [copied, setCopied] = useState(null) // null, true, or false when the browser does not allow copying

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(address)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <Dialog
      open
      title={t('The demo link is ready')}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('Close')}
          </Button>
          <Button onClick={copy}>{t('Copy the link')}</Button>
        </>
      }
    >
      <div className="space-y-4">
        <Alert tone="warning">{t('Copy the link now: ACMS does not show it again.')}</Alert>
        <TextField
          label={t('Link for {label}', { label: link.label })}
          value={address}
          readOnly
          onFocus={(event) => event.target.select()}
        />
        <p role="status" className="text-sm text-muted">
          {copied === true && t('Copied. Paste it in a message.')}
          {copied === false && t('This browser did not allow copying. Select the link and copy it yourself.')}
        </p>
      </div>
    </Dialog>
  )
}
