import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Fragment, useState, useSyncExternalStore } from 'react'
import { AuthProvider } from './auth/AuthProvider'
import { ServerStartNotice } from './components/ServerStartNotice'
import { ToastProvider } from './components/toast/ToastProvider'
import { getLanguage, onLanguageChange } from './i18n/i18n'
import { AppRouter } from './routes/AppRouter'

/** Retry a failed read once, and only when the server was unreachable or failed (never 4xx answers). */
function shouldRetry(failureCount, error) {
  const status = error?.status ?? 0
  return failureCount < 1 && (status === 0 || status >= 500)
}

function App() {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: shouldRetry, refetchOnWindowFocus: false },
          mutations: { retry: false },
        },
      }),
  )
  const language = useSyncExternalStore(onLanguageChange, getLanguage)
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ToastProvider>
          {/* A new key draws every page again in the new language. What was typed in an open form is lost, but no page
              can be left half in one language and half in the other. */}
          <Fragment key={language}>
            <AppRouter />
            <ServerStartNotice />
          </Fragment>
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
  )
}

export default App
