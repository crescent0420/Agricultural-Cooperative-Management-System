import { LanguageSelect } from '../../components/layout/LanguageSelect'
import { Logo } from '../../components/layout/Logo'
import { PhotoCredits } from '../../components/layout/PhotoCredits'
import { PHOTOS } from '../../photos/photos'
import { t } from '../../i18n/i18n'

/** Two halves on wide screens (a photo under the green fade + the form), one column on a phone. */
export function AuthLayout({ title, intro, children }) {
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <aside className="relative isolate flex flex-col overflow-hidden bg-brand-700 text-white lg:sticky lg:top-0 lg:h-screen lg:w-1/2">
        <img
          src={PHOTOS.tea.src}
          alt=""
          className="absolute inset-0 -z-10 size-full object-cover"
          style={{ objectPosition: PHOTOS.tea.position }}
        />
        <div className="flex flex-1 flex-col gap-5 bg-[rgb(8_108_70/0.85)] px-6 py-6 lg:justify-between lg:bg-transparent lg:bg-linear-to-b lg:from-[rgb(8_108_70/0.92)] lg:via-[rgb(8_108_70/0.8)] lg:to-[rgb(8_108_70/0.1)] lg:p-12">
          <div className="flex items-center gap-3 leading-tight">
            <Logo className="size-10" onGreen />
            <div>
              <p className="text-lg font-bold">ACMS</p>
              <p className="text-sm">{t('Agricultural Cooperative Management System')}</p>
            </div>
          </div>
          <div className="lg:mb-auto lg:pt-[5vh]">
            <p className="max-w-lg text-2xl leading-tight font-bold text-balance lg:text-[2.75rem]">
              {t('Every farmer, every season, in one place')}
            </p>
            <p className="mt-4 hidden max-w-md lg:block">
              {t(
                'For the Rwanda Cooperative Union: farmer registration, seasonal enrolment, field inspections, contributions and collection permits.',
              )}
            </p>
          </div>
        </div>
      </aside>

      <div className="flex flex-1 flex-col px-4 sm:px-8">
        <div className="mt-3 flex justify-end">
          <LanguageSelect className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium hover:bg-active has-focus-visible:outline-2 has-focus-visible:outline-ink" />
        </div>
        <main className="flex flex-1 items-start justify-center py-10 lg:items-center">
          <div className="w-full max-w-md">
            <h1 className="text-2xl font-bold text-ink md:text-3xl">{title}</h1>
            {intro && <div className="mt-2 text-muted">{intro}</div>}
            <div className="mt-6">{children}</div>
          </div>
        </main>
        <footer className="mx-auto w-full max-w-md pb-6 text-sm text-muted">
          <PhotoCredits />
        </footer>
      </div>
    </div>
  )
}
