import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/plus-jakarta-sans'
import './index.css'
import { applyStoredTheme } from './theme/theme'
import { startLanguage } from './i18n/i18n'
import App from './App.jsx'

applyStoredTheme()
await startLanguage()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
