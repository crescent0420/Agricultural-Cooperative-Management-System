import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { getDemoRoles } from '../../api/auth'
import { toApiError } from '../../api/errors'
import { useAuth } from '../../auth/useAuth'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Spinner } from '../../components/ui/Spinner'
import { t } from '../../i18n/i18n'
import { ROLE_LABELS } from '../../types/auth'
import { AuthLayout } from './AuthLayout'

/** /demo?token=...: where a demo link leads. The visitor chooses a role and looks around (BR-33). */
export function DemoPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')?.trim() ?? ''
  const { openDemo } = useAuth()
  const navigate = useNavigate()
  const [opening, setOpening] = useState(null)
  const [failure, setFailure] = useState(null)
  const roles = useQuery({
    queryKey: ['demo-roles', token],
    queryFn: () => getDemoRoles(token),
    enabled: token !== '',
  })

  const open = async (role) => {
    setFailure(null)
    setOpening(role)
    try {
      await openDemo(token, role)
      navigate('/', { replace: true })
    } catch (error) {
      setFailure(toApiError(error))
      setOpening(null)
    }
  }

  const problem =
    token === ''
      ? t('This link is incomplete. Open the link exactly as you received it.')
      : (failure ?? roles.error)?.message

  return (
    <AuthLayout
      title={t('Look around in ACMS')}
      intro={t('You see what the role you choose sees, but you cannot change anything.')}
    >
      <div className="space-y-4">
        {problem && <Alert tone="error">{problem}</Alert>}
        {token !== '' && roles.isPending && (
          <div className="py-6 text-link">
            <Spinner label={t('Opening the demo')} />
          </div>
        )}
        {roles.data && (
          <section aria-labelledby="demo-roles">
            <h2 id="demo-roles" className="text-sm font-medium">
              {t('Look around as:')}
            </h2>
            <div className="mt-2 grid gap-2">
              {roles.data.map((role) => (
                <Button
                  key={role}
                  variant="secondary"
                  loading={opening === role}
                  disabled={opening !== null}
                  onClick={() => open(role)}
                >
                  {ROLE_LABELS[role]}
                </Button>
              ))}
            </div>
          </section>
        )}
      </div>
    </AuthLayout>
  )
}
