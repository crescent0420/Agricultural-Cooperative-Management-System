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
 * @param {() => void} [props.onChoose]  Called just before the page is drawn again in the new language.
 */
export function LanguageSelect({ className, onChoose }) {
  const queryClient = useQueryClient()
  const select = useRef(null)

  useEffect(() => {
    if (justChosen) {
      justChosen = false
      select.current.focus()
    }
  }, [])

  const choose = async (event) => {
    justChosen = true
    onChoose?.()
    await chooseLanguage(event.target.value)
    // Some answers hold sentences of the backend (such as the permission matrix): ask for them again.
    queryClient.invalidateQueries()
  }

  return (
    <label className={className}>
      <Icon name="languages" />
      <span className="sr-only">{t('Language')}</span>
      <select
        ref={select}
        value={getLanguage()}
        onChange={choose}
        className="min-h-9.5 flex-1 cursor-pointer bg-transparent outline-none"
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
