import { act, render, screen } from '@testing-library/react'
import { AxiosError } from 'axios'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ServerStartNotice } from '../components/ServerStartNotice'
import { apiClient, apiPost } from './client'
import { GIVE_UP_AFTER_MS } from './serverStart'

const envelope = { success: false, message: 'ACMS is starting. Please try again in a moment.' }

describe('while the server is starting', () => {
  const originalAdapter = apiClient.defaults.adapter
  let answers

  beforeEach(() => {
    vi.useFakeTimers()
    render(<ServerStartNotice />)
    apiClient.defaults.adapter = vi.fn(async (config) => {
      const answer = answers.length > 1 ? answers.shift() : answers[0]
      const response = { statusText: '', headers: {}, config, ...answer }
      if (response.status >= 400) throw new AxiosError('failed', 'ERR_BAD_RESPONSE', config, null, response)
      return response
    })
  })
  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter
    vi.useRealTimers()
  })

  const starting = { status: 503, headers: { 'x-acms-starting': 'true' }, data: envelope }
  const pass = (ms) => act(() => vi.advanceTimersByTimeAsync(ms))

  it('says so, repeats the same request, and gives its answer when the server is there', async () => {
    answers = [starting, starting, { status: 200, data: { success: true, data: { id: 7 } } }]
    const result = apiPost('/farmers', { fullName: 'Uwase' })

    await pass(0)
    expect(screen.getByRole('status')).toHaveTextContent('ACMS was asleep and is starting')
    await pass(6000)

    await expect(result).resolves.toEqual({ id: 7 })
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
    const sent = apiClient.defaults.adapter.mock.calls.map(([config]) => [config.method, config.url, config.data])
    expect(sent).toEqual(Array(3).fill(['post', '/farmers', '{"fullName":"Uwase"}']))
  })

  it('gives up in the end, with the message of the server', async () => {
    answers = [starting]
    const result = expect(apiPost('/farmers', {})).rejects.toMatchObject({ status: 503, message: envelope.message })
    await pass(GIVE_UP_AFTER_MS + 10_000)
    await result
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })

  it('never repeats a request that failed in another way', async () => {
    answers = [{ status: 502, data: '' }]
    await expect(apiPost('/payments', {})).rejects.toMatchObject({ status: 502 })
    expect(apiClient.defaults.adapter).toHaveBeenCalledOnce()
  })
})
