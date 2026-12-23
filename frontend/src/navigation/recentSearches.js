const LIMIT = 5

// Per user, because several people may share one computer. Only page addresses are kept, never what was typed.
const key = (userId) => `acms.recent-searches.${userId}`

/** The addresses of the pages this user opened from the search, newest first. */
export function recentSearches(userId) {
  try {
    const saved = JSON.parse(localStorage.getItem(key(userId)))
    return Array.isArray(saved) ? saved.slice(0, LIMIT) : []
  } catch {
    return [] // unreadable, or the browser allows no storage
  }
}

export function rememberSearch(userId, to) {
  const saved = [to, ...recentSearches(userId).filter((other) => other !== to)].slice(0, LIMIT)
  try {
    localStorage.setItem(key(userId), JSON.stringify(saved))
  } catch {
    // Without storage the search still works; it only remembers nothing.
  }
}

export function forgetSearches(userId) {
  try {
    localStorage.removeItem(key(userId))
  } catch {
    // Nothing was stored.
  }
}
