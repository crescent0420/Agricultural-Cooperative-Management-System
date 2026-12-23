import { Link } from 'react-router'
import { Icon } from '../ui/Icon'
import { FeatureSearch } from './FeatureSearch'
import { Logo } from './Logo'
import { UserMenu } from './UserMenu'
import { t } from '../../i18n/i18n'

/** The bar above every page: the ACMS sign on the left, the search, the user's menu on the right. Phones also get the menu button. */
export function TopBar({ menuOpen, onToggleMenu }) {
  return (
    <header className="sticky top-0 z-30 flex h-15 items-center justify-between gap-2 border-b border-line bg-page px-4 print:hidden">
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onToggleMenu}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          className="-ml-2 grid size-11 place-items-center rounded-lg hover:bg-active focus-visible:outline-2 focus-visible:outline-ink lg:hidden"
        >
          <span className="sr-only">{menuOpen ? t('Close menu') : t('Open menu')}</span>
          <Icon name={menuOpen ? 'x' : 'menu'} className="size-6" />
        </button>
        <Link to="/" className="flex min-h-11 items-center gap-2 text-lg font-bold">
          <Logo /> ACMS
        </Link>
      </div>
      <FeatureSearch />
      <UserMenu />
    </header>
  )
}
