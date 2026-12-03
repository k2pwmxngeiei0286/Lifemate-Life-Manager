import React from 'react'
import ReactDOM from 'react-dom/client'
import { LanguageProvider } from '@/i18n/LanguageContext'
import App from './App'
import './index.css'

const rootElement = document.getElementById('root')
if (!rootElement) {
  throw new Error('Could not find root element "#root" to mount Lifemate.')
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <LanguageProvider>
      <App />
    </LanguageProvider>
  </React.StrictMode>,
)
