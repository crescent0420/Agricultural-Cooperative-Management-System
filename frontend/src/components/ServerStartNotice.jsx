import { useSyncExternalStore } from 'react'
import { isServerStarting, onServerStarting } from '../api/serverStart'
import { t } from '../i18n/i18n'

/** Shown while the sleeping server starts. What the user asked for continues by itself as soon as it is ready. */
export function ServerStartNotice() {
  const starting = useSyncExternalStore(onServerStarting, isServerStarting)
  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 top-4 z-50 flex justify-center">
      {starting && (
        <p className="flex max-w-xl items-center gap-3 rounded-lg bg-brand-700 px-4 py-3 text-sm font-medium text-white shadow-lg ring-1 ring-white/40">
          <span
            aria-hidden="true"
            className="size-4 shrink-0 rounded-full border-2 border-white/40 border-t-white motion-safe:animate-spin"
          />
          {t(
            'ACMS was asleep and is starting. This can take a minute or two. Keep this page open: it continues by itself.',
          )}
        </p>
      )}
    </div>
  )
}
