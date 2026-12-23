import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import App from '../App'
import { formatAmount, formatDate } from '../utils/format'
import fr from './fr'
import { chooseLanguage, getLanguage, startLanguage, t, tn, tx } from './i18n'
import rw from './rw'

// The text of every page and component, to find the sentences they show.
const files = import.meta.glob(['../**/*.{js,jsx}', '!../**/*.test.{js,jsx}', '!../test/**', '!./*'], {
  query: '?raw',
  import: 'default',
  eager: true,
})
const code = Object.values(files).join('\n')

const STRING = String.raw`('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*")`
const unquote = (string) => string.slice(1, -1).replace(/\\(.)/g, '$1')
const all = (pattern) => [...code.matchAll(new RegExp(pattern, 'g'))].flatMap((found) => found.slice(1).map(unquote))
const sentences = new Set([
  ...all(String.raw`\bt\(\s*${STRING}`),
  ...all(String.raw`\btx\(\s*${STRING}`),
  ...all(String.raw`\btn\([^'"]*?,\s*${STRING},\s*${STRING}`),
])
const holes = (text) => (text.match(/\{\w+\}/g) ?? []).sort()

describe('the French and Kinyarwanda lists', () => {
  it.each([
    ['French', fr],
    ['Kinyarwanda', rw],
  ])('%s has every sentence of the app, with the same values in it', (_, list) => {
    expect(sentences.size).toBeGreaterThan(800)
    expect([...sentences].filter((text) => !list[text])).toEqual([])
    expect(Object.keys(list).filter((text) => holes(text).join() !== holes(list[text]).join())).toEqual([])
  })

  it('miss no text that a component was given in plain English, such as label="Loading"', () => {
    const plain = code.matchAll(
      /\b(?:header|hint|label|title|placeholder|description|alt|aria-label)(?:=|: )["'][^"'\n]*[a-z]{3}/g,
    )
    // Only texts start with a capital or a digit; names of icons and photos do not.
    expect([...plain].map(([text]) => text).filter((text) => /["'][A-Z0-9]/.test(text))).toEqual([])
  })

  it('hold the same sentences, and only the audit event names are not written out in the code', () => {
    expect(Object.keys(rw)).toEqual(Object.keys(fr))
    const others = Object.keys(fr).filter((text) => !sentences.has(text))
    // humanize() makes these from the backend's codes, such as LOGIN_FAILURE.
    expect(others.filter((text) => !/^[A-Z][a-z]*( [a-z]+){0,3}$/.test(text))).toEqual([])
  })
})

describe('t, tn and tx', () => {
  it('fill in the values, choose singular or plural, and keep English for an unknown sentence', async () => {
    expect(t('Not in any list: {n}', { n: 3 })).toBe('Not in any list: 3')
    expect(tn(0, '{count} thing', '{count} things')).toBe('0 things')
    await chooseLanguage('fr')
    expect(t('Save')).toBe('Enregistrer')
    expect(t('Not in any list: {n}', { n: 3 })).toBe('Not in any list: 3')
    // French says "0 chose", English "0 things".
    expect(tn(0, '{count} thing', '{count} things')).toBe('0 thing')
  })

  it('tx puts an element inside the sentence', () => {
    const { container } = render(<p>{tx('Read {link} first.', { link: <a href="/rules">the rules</a> })}</p>)
    expect(container).toHaveTextContent('Read the rules first.')
    expect(screen.getByRole('link', { name: 'the rules' })).toBeInTheDocument()
  })

  it('writes dates and amounts the way each language does', async () => {
    const english = formatDate('2027-02-05')
    await chooseLanguage('fr')
    expect(formatDate('2027-02-05')).toMatch(/févr/)
    await chooseLanguage('rw')
    expect(formatDate('2027-02-05')).toMatch(/Gas/)
    expect(english).toMatch(/Feb/)
    expect(formatAmount(12500)).toContain('12,500')
  })
})

describe('choosing a language', () => {
  it('on the login page: changes the page at once, tells screen readers, and is remembered', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.selectOptions(await screen.findByRole('combobox', { name: 'Language' }), 'Kinyarwanda')

    expect(await screen.findByRole('button', { name: rw['Log in'] })).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('rw')

    await act(() => startLanguage())
    expect(getLanguage()).toBe('rw')
  })

  it("starts in the browser's language when ACMS has it, and otherwise in English", async () => {
    const languages = vi.spyOn(navigator, 'languages', 'get')
    languages.mockReturnValue(['sw-KE', 'fr-RW', 'en'])
    await startLanguage()
    expect(getLanguage()).toBe('fr')
    languages.mockReturnValue(['de-DE'])
    await startLanguage()
    expect(getLanguage()).toBe('en')
    languages.mockRestore()
  })
})
