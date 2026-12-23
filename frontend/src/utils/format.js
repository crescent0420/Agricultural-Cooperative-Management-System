import { getLanguage } from '../i18n/i18n'

// How each language writes dates and numbers. Browsers know English and French but not Kinyarwanda, so its short
// month names are written here (from Unicode's list for Kinyarwanda), with the numbers as in English: 50,000.
const LOCALES = { en: 'en-GB', fr: 'fr-FR', rw: 'en-GB' }
const RW_MONTHS = ['Mut.', 'Gas.', 'Wer.', 'Mat.', 'Gic.', 'Kam.', 'Nya.', 'Kan.', 'Nze.', 'Ukw.', 'Ugu.', 'Uku.']

// Making a formatter is slow and a table needs hundreds, so each one is made once per language.
const made = {}
function formatter(Kind, name, options) {
  const locale = LOCALES[getLanguage()]
  return (made[`${name} ${locale}`] ??= new Kind(locale, options))
}

/** The date in the chosen language; Kinyarwanda takes the English parts with its own month name. */
function writeDate(date, name, options) {
  const format = formatter(Intl.DateTimeFormat, name, options)
  if (getLanguage() !== 'rw') return format.format(date)
  return format
    .formatToParts(date)
    .map((part) => (part.type === 'month' ? RW_MONTHS[date.getMonth()] : part.value))
    .join('')
}

const DATE = { day: 'numeric', month: 'short', year: 'numeric' }

/** "2026-11-06" or an ISO instant → "6 Nov 2026". A plain date is read as that calendar day, not as UTC midnight. */
export function formatDate(value) {
  if (!value) return '—'
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : new Date(value)
  return Number.isNaN(date.getTime()) ? value : writeDate(date, 'date', DATE)
}

const DATE_TIME = { ...DATE, hour: '2-digit', minute: '2-digit' }

/** An ISO instant → "6 Nov 2026, 10:51" in this computer's time zone. */
export function formatDateTime(value) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : writeDate(date, 'time', DATE_TIME)
}

/** Today's date on this computer as "YYYY-MM-DD", for date inputs that may not be in the future. */
export function todayIso() {
  const now = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

const amount = () => formatter(Intl.NumberFormat, 'amount', { minimumFractionDigits: 0, maximumFractionDigits: 2 })

/** 50000 → "50,000"; 1234.5 → "1,234.5". The backend sends plain amounts; the value itself is never changed. */
export function formatAmount(value) {
  return value == null ? '—' : amount().format(Number(value))
}

/** 1234 → "1,234". */
export function formatCount(value) {
  return value == null ? '—' : formatter(Intl.NumberFormat, 'count', { maximumFractionDigits: 0 }).format(Number(value))
}

/** 62.5 → "62.5%". The backend has already rounded the value; null (nothing to divide by) → "—". */
export function formatPercent(value) {
  return value == null ? '—' : `${amount().format(Number(value))}%`
}
