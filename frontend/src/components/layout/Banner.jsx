import { Link } from 'react-router'
import { PHOTOS } from '../../photos/photos'

/**
 * White words on a photo of Rwandan farming, with a green fade under them. The photo is decoration (empty alt).
 * @param {object} props
 * @param {keyof typeof PHOTOS} props.photo
 * @param {string} props.title  The page's h1.
 * @param {string} [props.description]
 * @param {boolean} [props.hero]  The tall version, for the start page.
 * @param {{ label: string, to: string }[]} [props.links]  Buttons; the first is white, the others only outlined.
 */
export function Banner({ photo, title, description, hero = false, links = [] }) {
  const { src, position } = PHOTOS[photo]
  return (
    <header className="relative isolate overflow-hidden rounded-xl bg-brand-700 text-white print:hidden">
      <img
        src={src}
        alt=""
        className="absolute inset-0 -z-10 size-full object-cover"
        style={{ objectPosition: position }}
      />
      <div
        className={`banner-fade flex flex-col gap-2 ${hero ? 'justify-center p-6 sm:p-10 md:min-h-80' : 'min-h-36 justify-end p-6 md:min-h-44'}`}
      >
        <h1
          className={`max-w-lg font-bold ${hero ? 'text-3xl leading-tight md:text-[2.75rem]' : 'text-2xl md:text-3xl'}`}
        >
          {title}
        </h1>
        {description && <p className="max-w-md">{description}</p>}
        {links.length > 0 && (
          <p className="mt-3 flex flex-wrap gap-3">
            {links.map((link, i) => (
              <Link
                key={link.to}
                to={link.to}
                className={`inline-flex min-h-11 items-center justify-center rounded-lg border border-white px-4 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  i === 0 ? 'bg-white text-brand-800 hover:bg-white/90' : 'hover:bg-white/15'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </p>
        )}
      </div>
    </header>
  )
}
