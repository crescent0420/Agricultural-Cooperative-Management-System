import { useState } from 'react'
import { chooseTheme, currentTheme } from '../../theme/theme'
import { Icon } from '../ui/Icon'

/** Switches between light and dark; the words say what a press does. */
export function ThemeButton({ className, small = false }) {
  const [theme, setTheme] = useState(currentTheme)
  const next = theme === 'dark' ? 'light' : 'dark'
  const label = next === 'dark' ? 'Dark mode' : 'Light mode'
  return (
    <button
      type="button"
      title={small ? label : undefined}
      className={className}
      onClick={() => {
        chooseTheme(next)
        setTheme(next)
      }}
    >
      <Icon name={next === 'dark' ? 'moon' : 'sun'} />
      <span className={small ? 'sr-only' : undefined}>{label}</span>
    </button>
  )
}
