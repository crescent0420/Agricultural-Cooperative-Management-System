import { t } from '../../i18n/i18n'

// Chart colours, as variables from index.css, which holds one set for light and one for dark mode. Both sets were
// checked with the dataviz validator against the card behind them:
//   node scripts/validate_palette.js "#2a78d6,#eb6834,#1baf7a,#eda100" --mode light --surface "#ffffff"
//   node scripts/validate_palette.js "#3987e5,#d95926,#199e70,#c98500" --mode dark --surface "#1c1c1c"
// All checks pass for stacked (adjacent) use. In light mode aqua and yellow are below 3:1 against white, so every
// chart is followed by its full table (the "relief" the validator asks for). Colours are given in a fixed order
// and follow the thing they show (Active is always blue), never its rank.
export const SERIES = {
  blue: 'var(--chart-blue)',
  orange: 'var(--chart-orange)',
  aqua: 'var(--chart-aqua)',
  yellow: 'var(--chart-yellow)',
}

/** A remainder that is not a measure of its own (places still free): a quiet grey. */
export const REMAINDER = 'var(--chart-rest)'

export const CHROME = {
  grid: 'var(--chart-grid)',
  axis: 'var(--chart-axis)',
  tick: 'var(--color-muted)',
  gap: 'var(--color-card)', // between two bars that touch
  point: 'var(--chart-point)', // behind the bar being pointed at
}

/** The chart shows at most this many bars; the table under it always lists every row. */
export const CHART_LIMIT = 15

/** "The chart shows 15 of 40 cooperatives; …" or nothing when every row fits. */
export function limitNote(total, what) {
  return total > CHART_LIMIT
    ? t('The chart shows {limit} of {total} {what}; the table below lists all of them.', {
        limit: CHART_LIMIT,
        total,
        what,
      })
    : undefined
}
