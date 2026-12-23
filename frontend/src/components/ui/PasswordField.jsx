import { useState } from 'react'
import { TextField } from './TextField'
import { t } from '../../i18n/i18n'

/** A password input with a Show / Hide button. */
export function PasswordField(props) {
  const [visible, setVisible] = useState(false)
  return (
    <TextField
      {...props}
      type={visible ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="rounded px-2 py-1 text-xs font-semibold text-link hover:bg-wash"
          aria-label={
            visible
              ? t('Hide {label}', { label: props.label.toLowerCase() })
              : t('Show {label}', { label: props.label.toLowerCase() })
          }
        >
          {visible ? t('Hide') : t('Show')}
        </button>
      }
    />
  )
}
