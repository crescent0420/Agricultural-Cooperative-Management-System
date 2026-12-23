// Light or dark. Until the user presses the menu's button, the app follows the computer or phone; the choice is
// then kept in this browser. index.css reads it from <html data-theme>.
const KEY = 'acms.theme'

/** The browser may refuse storage (e.g. blocked cookies); the choice then lasts until the page is reloaded. */
function stored() {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

export function applyStoredTheme() {
  const theme = stored()
  if (theme === 'dark' || theme === 'light') document.documentElement.dataset.theme = theme
}

/** 'dark' or 'light': the user's choice, or else what the device asks for. */
export function currentTheme() {
  const chosen = document.documentElement.dataset.theme
  if (chosen) return chosen
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function chooseTheme(theme) {
  document.documentElement.dataset.theme = theme
  try {
    localStorage.setItem(KEY, theme)
  } catch {
    // Storage is blocked: the choice still holds for this visit.
  }
}
