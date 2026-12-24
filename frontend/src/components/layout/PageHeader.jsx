import { Banner } from './Banner'

/**
 * Title, one-line explanation and the page's main actions. With `photo` the title stands on a photo of Rwandan
 * farming (the main list pages); pages about one record, and pages made to be printed, keep the plain title.
 */
export function PageHeader({ title, description, actions, photo }) {
  if (photo) {
    return (
      <div className="mb-6">
        <Banner photo={photo} title={title} description={description} />
        {actions && <div className="mt-4 flex flex-wrap gap-2 sm:justify-end">{actions}</div>}
      </div>
    )
  }
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold text-ink md:text-3xl">{title}</h1>
        {description && <p className="mt-1 text-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  )
}
