import { Link } from 'react-router'
import { Icon } from '../ui/Icon'
import { Logo } from './Logo'
import { t } from '../../i18n/i18n'

/** Phones and tablets: the ACMS sign and the button that opens the menu. Computers show the sidebar instead. */
export function TopBar({ menuOpen, onToggleMenu }) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-page px-4 py-2 lg:hidden print:hidden">
      <Link to="/" className="flex min-h-11 items-center gap-2 text-lg font-bold">
        <Logo /> ACMS
      </Link>
      <button
        type="button"
        onClick={onToggleMenu}
        aria-expanded={menuOpen}
        aria-controls="mobile-menu"
        className="-mr-2 grid size-11 place-items-center rounded-lg hover:bg-active focus-visible:outline-2 focus-visible:outline-ink"
      >
        <span className="sr-only">{menuOpen ? t('Close menu') : t('Open menu')}</span>
        <Icon name={menuOpen ? 'x' : 'menu'} className="size-6" />
      </button>
    </header>
  )
}
