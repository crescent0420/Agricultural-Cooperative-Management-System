import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { getDemoRoles } from '../../api/auth'
import { ROLE_LABELS } from '../../types/auth'
import { Button } from '../../components/ui/Button'
import { t } from '../../i18n/i18n'

/** "Open the demo as": one button per role. Shows nothing while loading, or when the demo is off. */
export function DemoButtons({ onOpen }) {
  const roles = useQuery({ queryKey: ['demo-roles'], queryFn: getDemoRoles, staleTime: Infinity })
  const [opening, setOpening] = useState(null)
  if (!roles.data?.length) return null

  const open = async (role) => {
    setOpening(role)
    await onOpen(role)
    setOpening(null)
  }

  return (
    <section aria-labelledby="demo-title" className="border-t border-line pt-4">
      <h2 id="demo-title" className="font-semibold">
        {t('Just looking? Open the demo as:')}
      </h2>
      <p className="mt-1 text-sm text-muted">
        {t('No account needed. You see what this role sees, but you cannot change anything.')}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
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
  )
}
