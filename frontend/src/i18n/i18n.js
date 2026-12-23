// English, French and Kinyarwanda. The English sentence itself is the key: t('Save') looks 'Save' up in the chosen
// language's list (fr.js or rw.js) and gives the English back when it has no translation. So the pages stay readable,
// and English needs no list of its own. i18n.test.js checks that no sentence of the app is missing from a list.
import { createElement, Fragment } from 'react'

export const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'fr', name: 'Français' },
  { code: 'rw', name: 'Kinyarwanda' },
]

const KEY = 'acms.language'
// Each list is a file of its own, downloaded only by the people who read that language.
const LISTS = { fr: () => import('./fr'), rw: () => import('./rw') }

let language = 'en'
let list = {}
const listeners = new Set()

export const getLanguage = () => language

/** For useSyncExternalStore in App.jsx: calls the listener after every change of language. */
export function onLanguageChange(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Fills in the values: 'Page {page}' with { page: 2 } becomes 'Page 2'. */
const fill = (text, values) =>
  text.replace(/\{(\w+)\}/g, (hole, name) => (name in values ? String(values[name]) : hole))

/**
 * A sentence in the chosen language.
 * @param {string} text  The English sentence, written out here (never built from pieces), with {names} for the values.
 * @param {Record<string, unknown>} [values]
 */
export function t(text, values = {}) {
  return fill(list[text] ?? text, values)
}

/** A sentence with a number in it: `one` for a single thing, `many` for the rest. {count} is the number. */
export function tn(count, one, many, values = {}) {
  // French also uses the singular for zero.
  const single = language === 'fr' ? count < 2 : count === 1
  return t(single ? one : many, { count, ...values })
}

/** A sentence with elements in it, such as a link or bold words. */
export function tx(text, values) {
  // split() with a group keeps the names: the texts are at the even places, the names at the odd ones.
  return (list[text] ?? text)
    .split(/\{(\w+)\}/)
    .map((part, i) => createElement(Fragment, { key: i }, i % 2 ? values[part] : part))
}

function stored() {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

async function load(code) {
  list = LISTS[code] ? (await LISTS[code]()).default : {}
  language = code
  document.documentElement.lang = code
  listeners.forEach((listener) => listener())
}

/** Every language's list, the chosen one first; the other files are downloaded now. For the search. */
export async function everyList() {
  const others = LANGUAGES.map(({ code }) => code).filter((code) => code !== language)
  return [list, ...(await Promise.all(others.map(async (code) => (LISTS[code] ? (await LISTS[code]()).default : {}))))]
}

/** What `build` gives in each of the lists. It must not wait for anything: t() uses the other list meanwhile. */
export function inEveryList(lists, build) {
  const chosen = list
  try {
    return lists.map((other) => {
      list = other
      return build()
    })
  } finally {
    list = chosen
  }
}

/** Before the first page: the language chosen earlier in this browser, or else the browser's own, or else English. */
export async function startLanguage() {
  const wanted = [stored(), ...(navigator.languages ?? [])].map((code) => code?.slice(0, 2))
  const code = wanted.find((code) => LANGUAGES.some((known) => known.code === code)) ?? 'en'
  // The list could not be downloaded: better ACMS in English than an empty page.
  await load(code).catch(() => load('en'))
}

export async function chooseLanguage(code) {
  await load(code)
  try {
    localStorage.setItem(KEY, code)
  } catch {
    // Storage is blocked: the choice still holds for this visit.
  }
}
