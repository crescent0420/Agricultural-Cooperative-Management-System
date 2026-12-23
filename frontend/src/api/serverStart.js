/**
 * The free server sleeps when nobody uses it and needs a minute or two to start again. Until then Caddy answers with
 * the header "X-Acms-Starting" (deploy/render/Caddyfile). The client then repeats the request until the API is
 * there, and components/ServerStartNotice.jsx tells the user why it takes so long.
 */
const TRY_AGAIN_EVERY_MS = 3000
export const GIVE_UP_AFTER_MS = 6 * 60 * 1000

let starting = false
const listeners = new Set()

export const isServerStarting = () => starting

export function onServerStarting(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function setStarting(value) {
  if (starting === value) return
  starting = value
  listeners.forEach((listener) => listener())
}

/**
 * Called for every failed request. Returns the answer of the repeated request, or undefined when this failure has
 * nothing to do with starting. Repeating is safe, also for a POST: the header means the API never got the request.
 */
export async function waitForServerStart(error, send) {
  if (error.response?.headers?.['x-acms-starting'] !== 'true') {
    setStarting(false)
    return undefined
  }
  const { config } = error
  config.firstTriedAt ??= Date.now()
  if (Date.now() - config.firstTriedAt > GIVE_UP_AFTER_MS) {
    setStarting(false)
    return undefined
  }
  setStarting(true)
  await new Promise((resolve) => setTimeout(resolve, TRY_AGAIN_EVERY_MS))
  return send(config)
}

export const serverHasStarted = () => setStarting(false)
