import { Spinner } from './Spinner'
import { t } from '../../i18n/i18n'

const VARIANTS = {
  // White on brand-700 is 5.4:1, in light and dark mode.
  primary: 'bg-brand-700 text-white hover:bg-brand-800 focus-visible:outline-ink',
  secondary: 'border border-line bg-card text-ink hover:border-ink focus-visible:outline-ink',
  link: 'text-link underline-offset-2 hover:underline focus-visible:outline-ink',
}

/**
 * The app's button.
 * @param {object} props  Any <button> attribute, plus:
 * @param {'primary' | 'secondary' | 'link'} [props.variant]
 * @param {boolean} [props.loading]  Shows a spinner and blocks clicks while a request runs (prevents double submits).
 * @param {boolean} [props.fullWidth]
 */
export function Button({
  variant = 'primary',
  loading = false,
  fullWidth = false,
  type = 'button',
  disabled,
  className = '',
  children,
  ...rest
}) {
  const padding = variant === 'link' ? '' : 'min-h-11 px-4 py-2'
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`inline-flex items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${padding} ${VARIANTS[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {loading && <Spinner label={t('Please wait')} className="size-4" />}
      {children}
    </button>
  )
}
