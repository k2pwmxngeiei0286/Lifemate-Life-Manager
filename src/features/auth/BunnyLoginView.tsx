import { type FormEvent, useEffect, useId, useRef, useState } from 'react'
import { useLanguage } from '@/i18n/LanguageContext'
import { BunnyMascot } from './BunnyMascot'
import './bunnyLogin.css'

const WRONG_ENTRY_DURATION_MS = 3000

export interface RegisterInput {
  username: string
  displayName: string
  password: string
}

export interface RegisterResult {
  ok: boolean
  error?: 'usernameTaken' | 'passwordTooShort' | 'invalidCredentials'
}

export interface BunnyLoginViewProps {
  onLogin: (username: string, password: string) => boolean
  onRegister?: (input: RegisterInput) => RegisterResult
}

/** หน้าจอ Bunny Login: คงลูกเล่นโต้ตอบจากเทมเพลตเดิม พร้อมธีมกระต่ายโทนสี Lifemate */
export function BunnyLoginView({ onLogin, onRegister }: BunnyLoginViewProps) {
  const { language, setLanguage, t } = useLanguage()
  const usernameId = useId()
  const displayNameId = useId()
  const passwordId = useId()

  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [username, setUsername] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [password, setPassword] = useState('')
  const [passwordFocused, setPasswordFocused] = useState(false)
  const [wrongEntry, setWrongEntry] = useState(false)
  const [alertMessage, setAlertMessage] = useState('')
  const alertTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (alertTimerRef.current !== null) {
        window.clearTimeout(alertTimerRef.current)
      }
    }
  }, [])

  const triggerWrongEntry = (message: string) => {
    setAlertMessage(message)
    setWrongEntry(true)
    if (alertTimerRef.current !== null) {
      window.clearTimeout(alertTimerRef.current)
    }
    alertTimerRef.current = window.setTimeout(() => {
      setWrongEntry(false)
    }, WRONG_ENTRY_DURATION_MS)
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()

    if (mode === 'register' && onRegister) {
      const result = onRegister({ username, displayName, password })
      if (!result.ok) {
        const errorKey = result.error ?? 'invalidCredentials'
        triggerWrongEntry(t.auth[errorKey])
      }
      return
    }

    const success = onLogin(username, password)
    if (!success) {
      triggerWrongEntry(t.auth.invalidCredentials)
    }
  }

  const switchMode = () => {
    setMode((prev) => (prev === 'login' ? 'register' : 'login'))
    setWrongEntry(false)
    setAlertMessage('')
  }

  const fillDemoAccount = () => {
    setMode('login')
    setUsername('avery')
    setPassword('lifemate')
    setWrongEntry(false)
    setAlertMessage('')
  }

  const formClassName = [
    'bunny-login-form',
    passwordFocused ? 'up' : '',
    wrongEntry ? 'wrong-entry' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <main className="bunny-login-screen">
      <div className="bunny-login-topbar">
        <div className="segmented segmented--sm" role="group" aria-label={t.app.languageLabel}>
          <button
            type="button"
            aria-pressed={language === 'en'}
            onClick={() => setLanguage('en')}
            className={language === 'en' ? 'selected' : ''}
          >
            {t.app.switchToEnglish}
          </button>
          <button
            type="button"
            aria-pressed={language === 'th'}
            onClick={() => setLanguage('th')}
            className={language === 'th' ? 'selected' : ''}
          >
            {t.app.switchToThai}
          </button>
        </div>
      </div>

      <BunnyMascot />

      <form onSubmit={handleSubmit} className={formClassName}>
        <div className="hand" aria-hidden="true" />
        <div className="hand rgt" aria-hidden="true" />

        <h1>{mode === 'register' ? t.auth.registerTitle : t.auth.title}</h1>
        <p className="bunny-login-subtitle">{t.auth.subtitle}</p>

        <div className="form-group">
          <input
            id={usernameId}
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            autoComplete="username"
            required
            className={`form-control ${username ? 'has-value' : ''}`}
          />
          <label htmlFor={usernameId} className="form-label">
            {t.auth.username}
          </label>
        </div>

        {mode === 'register' && (
          <div className="form-group">
            <input
              id={displayNameId}
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              autoComplete="name"
              required
              className={`form-control ${displayName ? 'has-value' : ''}`}
            />
            <label htmlFor={displayNameId} className="form-label">
              {t.auth.displayName}
            </label>
          </div>
        )}

        <div className="form-group">
          <input
            id={passwordId}
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            onFocus={() => setPasswordFocused(true)}
            onBlur={() => setPasswordFocused(false)}
            autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
            required
            className={`form-control ${password ? 'has-value' : ''}`}
          />
          <label htmlFor={passwordId} className="form-label">
            {t.auth.password}
          </label>

          <p className="bunny-alert" role="alert" aria-live="assertive">
            {alertMessage}
          </p>

          <button type="submit" className="bunny-btn">
            {mode === 'register' ? t.auth.registerButton : t.auth.loginButton}
          </button>
        </div>

        <div className="bunny-login-footer">
          {mode === 'login' && (
            <>
              <button type="button" onClick={fillDemoAccount} className="bunny-login-link">
                {t.auth.fillDemo}
              </button>
              <p className="bunny-login-demo-hint">{t.auth.demoHint}</p>
            </>
          )}
          {onRegister && (
            <button type="button" onClick={switchMode} className="bunny-login-link">
              {mode === 'login' ? t.auth.switchToRegister : t.auth.switchToLogin}
            </button>
          )}
        </div>
      </form>
    </main>
  )
}
