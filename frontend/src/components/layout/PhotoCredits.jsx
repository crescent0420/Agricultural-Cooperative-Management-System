import { PHOTOS } from '../../photos/photos'
import { t, tx } from '../../i18n/i18n'

const LINK = 'underline underline-offset-2 hover:text-ink'

/** Who took the photos, and under which licence (the licences ask for this). Closed until pressed. */
export function PhotoCredits() {
  return (
    <details>
      <summary className="inline-flex min-h-11 cursor-pointer items-center underline underline-offset-2">
        {t('Photo credits')}
      </summary>
      <p>{t('From Wikimedia Commons, made smaller:')}</p>
      <ul className="mt-1 space-y-1">
        {Object.values(PHOTOS).map((photo) => (
          <li key={photo.page}>
            {tx('{title} by {author} ({licence})', {
              title: (
                <a href={photo.page} className={LINK}>
                  {photo.title}
                </a>
              ),
              author: photo.author,
              licence: (
                <a href={photo.licence.url} className={LINK}>
                  {photo.licence.name}
                </a>
              ),
            })}
          </li>
        ))}
      </ul>
    </details>
  )
}
