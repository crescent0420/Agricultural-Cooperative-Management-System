import { useSyncExternalStore } from 'react'

// Light or dark. Until the user chooses, the app follows the computer or phone; the choice is then kept in this
// browser. index.css reads it from <html data-theme>, which is absent while the app follows the device.
const KEY = 'acms.theme'
const listeners = new Set()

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

/** What the user chose: 'light', 'dark', or 'device' while the app follows the computer or phone. */
const chosenTheme = () => document.documentElement.dataset.theme ?? 'device'

const deviceQuery = () => window.matchMedia?.('(prefers-color-scheme: dark)')

/** The colours on screen now: 'dark' or 'light'. */
function currentTheme() {
  const chosen = chosenTheme()
  if (chosen !== 'device') return chosen
  return deviceQuery()?.matches ? 'dark' : 'light'
}

/** @param {'light' | 'dark' | 'device'} theme */
export function chooseTheme(theme) {
  if (theme === 'device') delete document.documentElement.dataset.theme
  else document.documentElement.dataset.theme = theme
  try {
    if (theme === 'device') localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, theme)
  } catch {
    // Storage is blocked: the choice still holds for this visit.
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener) {
  const device = deviceQuery()
  listeners.add(listener)
  device?.addEventListener?.('change', listener)
  return () => {
    listeners.delete(listener)
    device?.removeEventListener?.('change', listener)
  }
}

// The menu's button and the profile settings page both show the choice; a change in one shows in the other.
export const useChosenTheme = () => useSyncExternalStore(subscribe, chosenTheme)
export const useCurrentTheme = () => useSyncExternalStore(subscribe, currentTheme)
