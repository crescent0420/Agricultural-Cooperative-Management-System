import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { chooseLanguage, getLanguage, LANGUAGES, t } from '../../i18n/i18n'
import { Icon } from '../ui/Icon'

// A new language draws the whole page again, this list included, so the keyboard's place has to be given back.
let justChosen = false

/**
 * English, Français or Kinyarwanda, each written in its own language so that everyone can find theirs.
 * @param {object} props
 * @param {string} props.className
 * @param {boolean} [props.small]  Only the icon, for the small sidebar; pressing it still opens the list.
 */
export function LanguageSelect({ className, small = false }) {
  const queryClient = useQueryClient()
  const select = useRef(null)

  useEffect(() => {
    // The phone menu and the computer's sidebar are both on the page; only the visible one can take the focus.
    if (justChosen && select.current.offsetParent !== null) {
      justChosen = false
      select.current.focus()
    }
  }, [])

  const choose = async (event) => {
    justChosen = true
    await chooseLanguage(event.target.value)
    // Some answers hold sentences of the backend (such as the permission matrix): ask for them again.
    queryClient.invalidateQueries()
  }

  return (
    <label title={small ? t('Language') : undefined} className={`relative ${className}`}>
      <Icon name="languages" />
      <span className="sr-only">{t('Language')}</span>
      <select
        ref={select}
        value={getLanguage()}
        onChange={choose}
        className={`cursor-pointer bg-transparent outline-none ${small ? 'absolute inset-0 opacity-0' : 'min-h-9.5 flex-1'}`}
      >
        {LANGUAGES.map(({ code, name }) => (
          <option key={code} value={code} lang={code} className="bg-card text-ink">
            {name}
          </option>
        ))}
      </select>
    </label>
  )
}
