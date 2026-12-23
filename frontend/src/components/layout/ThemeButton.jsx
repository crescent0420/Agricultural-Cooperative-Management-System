import { chooseTheme, useCurrentTheme } from '../../theme/theme'
import { Icon } from '../ui/Icon'
import { t } from '../../i18n/i18n'

/** Switches between light and dark; the words say what a press does. */
export function ThemeButton({ className }) {
  const next = useCurrentTheme() === 'dark' ? 'light' : 'dark'
  return (
    <button type="button" className={className} onClick={() => chooseTheme(next)}>
      <Icon name={next === 'dark' ? 'moon' : 'sun'} />
      {next === 'dark' ? t('Dark mode') : t('Light mode')}
    </button>
  )
}
