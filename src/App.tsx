import { useEffect, useMemo, useState } from 'react'
import { type AppNotification, Header } from '@/components/layout/Header'
import { ProfileModal } from '@/components/layout/ProfileModal'
import { Sidebar } from '@/components/layout/Sidebar'
import { UndoToast } from '@/components/ui/UndoToast'
import {
  INITIAL_EVENTS,
  INITIAL_MESSAGES,
  INITIAL_NOTES,
  INITIAL_TODOS,
  INITIAL_TRANSACTIONS,
} from '@/constants/initialData'
import { HomeView } from '@/features/assistant/HomeView'
import {
  BunnyLoginView,
  type RegisterInput,
  type RegisterResult,
} from '@/features/auth/BunnyLoginView'
import { CalendarView } from '@/features/calendar/CalendarView'
import { ExpensesView } from '@/features/expenses/ExpensesView'
import { NotesView } from '@/features/notes/NotesView'
import { useLanguage } from '@/i18n/LanguageContext'
import type { TranslationDictionary } from '@/i18n/translations'
import type {
  AssistantCreatedRef,
  AuthAccount,
  AuthSession,
  EventItem,
  Message,
  Note,
  Todo,
  Transaction,
  UserProfile,
  View,
} from '@/types/life'
import { parseAssistantCommand } from '@/utils/aiParser'
import {
  authenticateAccount,
  createAuthSession,
  DEFAULT_DEMO_ACCOUNT,
  ensureAccountsInitialized,
  registerLocalAccount,
} from '@/utils/auth'
import { dateAt } from '@/utils/date'
import { createUniqueId } from '@/utils/id'
import {
  clearLifemateDataStorage,
  createArrayGuard,
  DEFAULT_USER_PROFILE,
  isAuthAccount,
  isEventItem,
  isMessage,
  isNote,
  isNullableAuthSession,
  isStringList,
  isTodo,
  isTransaction,
  isUserProfile,
  readStoredValue,
  STORAGE_KEYS,
  writeStoredValue,
} from '@/utils/storage'

const isAuthAccountArray = createArrayGuard(isAuthAccount)
const isMessageArray = createArrayGuard(isMessage)
const isEventArray = createArrayGuard(isEventItem)
const isNoteArray = createArrayGuard(isNote)
const isTodoArray = createArrayGuard(isTodo)
const isTransactionArray = createArrayGuard(isTransaction)

interface UndoState {
  id: number
  label: string
  restore: () => void
}

function getTimeGreeting(name: string, t: TranslationDictionary): string {
  const firstName = name.trim().split(/\s+/)[0] || name
  const hour = new Date().getHours()
  if (hour < 12) {
    return t.greetings.morning(firstName)
  }
  if (hour < 17) {
    return t.greetings.afternoon(firstName)
  }
  return t.greetings.evening(firstName)
}

function getViewHeader(
  view: View,
  name: string,
  t: TranslationDictionary,
): { title: string; subtitle: string } {
  switch (view) {
    case 'home':
      return { title: getTimeGreeting(name, t), subtitle: t.greetings.homeSubtitle }
    case 'calendar':
      return { title: t.greetings.calendarTitle, subtitle: t.greetings.calendarSubtitle }
    case 'notes':
      return { title: t.greetings.notesTitle, subtitle: t.greetings.notesSubtitle }
    case 'expenses':
      return { title: t.greetings.expensesTitle, subtitle: t.greetings.expensesSubtitle }
    default: {
      const neverView: never = view
      return neverView
    }
  }
}

/** คอมโพเนนต์หลักของแอปพลิเคชัน Lifemate ที่ดูแล Authentication Session, State กลาง, localStorage และการสลับมุมมองทั้ง 4 หน้า */
export default function App() {
  const { language, t } = useLanguage()
  const [accounts, setAccounts] = useState<AuthAccount[]>(() =>
    ensureAccountsInitialized(
      readStoredValue(STORAGE_KEYS.ACCOUNTS, isAuthAccountArray, [DEFAULT_DEMO_ACCOUNT]),
    ),
  )
  const [session, setSession] = useState<AuthSession | null>(() =>
    readStoredValue(STORAGE_KEYS.SESSION, isNullableAuthSession, null),
  )
  const [view, setView] = useState<View>('home')
  const [menuOpen, setMenuOpen] = useState(false)
  const [profileModalOpen, setProfileModalOpen] = useState(false)
  const [undoState, setUndoState] = useState<UndoState | null>(null)
  const [profile, setProfile] = useState<UserProfile>(() =>
    readStoredValue(STORAGE_KEYS.PROFILE, isUserProfile, DEFAULT_USER_PROFILE),
  )
  const [messages, setMessages] = useState<Message[]>(() =>
    readStoredValue(STORAGE_KEYS.MESSAGES, isMessageArray, INITIAL_MESSAGES),
  )
  const [events, setEvents] = useState<EventItem[]>(() =>
    readStoredValue(STORAGE_KEYS.EVENTS, isEventArray, INITIAL_EVENTS),
  )
  const [notes, setNotes] = useState<Note[]>(() =>
    readStoredValue(STORAGE_KEYS.NOTES, isNoteArray, INITIAL_NOTES),
  )
  const [todos, setTodos] = useState<Todo[]>(() =>
    readStoredValue(STORAGE_KEYS.TODOS, isTodoArray, INITIAL_TODOS),
  )
  const [transactions, setTransactions] = useState<Transaction[]>(() =>
    readStoredValue(STORAGE_KEYS.TRANSACTIONS, isTransactionArray, INITIAL_TRANSACTIONS),
  )
  const [dismissedNotifications, setDismissedNotifications] = useState<string[]>(() =>
    readStoredValue(STORAGE_KEYS.DISMISSED_NOTIFICATIONS, isStringList, []),
  )

  useEffect(() => {
    writeStoredValue(STORAGE_KEYS.ACCOUNTS, accounts)
  }, [accounts])

  useEffect(() => {
    writeStoredValue(STORAGE_KEYS.SESSION, session)
  }, [session])

  useEffect(() => {
    writeStoredValue(STORAGE_KEYS.PROFILE, profile)
  }, [profile])

  useEffect(() => {
    writeStoredValue(STORAGE_KEYS.MESSAGES, messages)
  }, [messages])

  useEffect(() => {
    writeStoredValue(STORAGE_KEYS.EVENTS, events)
  }, [events])

  useEffect(() => {
    writeStoredValue(STORAGE_KEYS.NOTES, notes)
  }, [notes])

  useEffect(() => {
    writeStoredValue(STORAGE_KEYS.TODOS, todos)
  }, [todos])

  useEffect(() => {
    writeStoredValue(STORAGE_KEYS.TRANSACTIONS, transactions)
  }, [transactions])

  useEffect(() => {
    writeStoredValue(STORAGE_KEYS.DISMISSED_NOTIFICATIONS, dismissedNotifications)
  }, [dismissedNotifications])

  const handleLogin = (username: string, password: string): boolean => {
    const account = authenticateAccount(accounts, username, password)
    if (!account) {
      return false
    }
    setSession(createAuthSession(account))
    setProfile({ name: account.displayName, plan: account.plan })
    return true
  }

  const handleRegister = (input: RegisterInput): RegisterResult => {
    const result = registerLocalAccount(accounts, input)
    if (!result.ok) {
      return { ok: false, error: result.error }
    }
    setAccounts(result.nextAccounts)
    setSession(createAuthSession(result.account))
    setProfile({ name: result.account.displayName, plan: result.account.plan })
    return { ok: true }
  }

  const handleLogout = () => {
    setSession(null)
    setProfileModalOpen(false)
    setMenuOpen(false)
    setUndoState(null)
  }

  const registerUndo = (label: string, restore: () => void) => {
    setUndoState({
      id: createUniqueId(),
      label,
      restore,
    })
  }

  const handleUndo = () => {
    if (!undoState) {
      return
    }
    const { restore } = undoState
    setUndoState(null)
    restore()
  }

  const completedTodosCount = todos.filter((todo) => todo.done).length
  const openTodosCount = todos.length - completedTodosCount
  const { title, subtitle } = getViewHeader(view, profile.name, t)

  const notifications = useMemo<AppNotification[]>(() => {
    const todayIso = dateAt(0)
    const items: AppNotification[] = []

    const todaysEvents = events
      .filter((item) => item.date === todayIso)
      .sort((a, b) => a.time.localeCompare(b.time))

    for (const ev of todaysEvents) {
      items.push({
        id: `event-${ev.id}-${ev.date}-${ev.time}`,
        title: `${t.header.todayEventPrefix}: ${ev.title} (${ev.time})`,
        targetView: 'calendar',
      })
    }

    if (openTodosCount > 0) {
      items.push({
        id: `todos-open-${openTodosCount}`,
        title: t.header.pendingTodosNotice(openTodosCount),
        targetView: 'notes',
      })
    }

    const totalIncome = transactions
      .filter((item) => item.kind === 'income')
      .reduce((sum, item) => sum + item.amount, 0)
    const totalExpenses = transactions
      .filter((item) => item.kind === 'expense')
      .reduce((sum, item) => sum + item.amount, 0)

    if (totalExpenses > totalIncome && totalExpenses > 0) {
      items.push({
        id: 'budget-warning',
        title: t.header.budgetWarningNotice,
        targetView: 'expenses',
      })
    }

    const dismissedSet = new Set(dismissedNotifications)
    return items.filter((item) => !dismissedSet.has(item.id))
  }, [events, openTodosCount, transactions, dismissedNotifications, t.header])

  const dismissAllNotifications = () => {
    setDismissedNotifications((prev) => {
      const next = new Set(prev)
      for (const item of notifications) {
        next.add(item.id)
      }
      return Array.from(next)
    })
  }

  const addFromAI = (text: string): { reply: string; createdRef: AssistantCreatedRef } => {
    const parsed = parseAssistantCommand(text, language)
    const id = createUniqueId()

    switch (parsed.kind) {
      case 'expense':
        setTransactions((all) => [{ id, ...parsed.transaction }, ...all])
        return { reply: parsed.reply, createdRef: { kind: 'expense', id } }
      case 'todo':
        setTodos((all) => [...all, { id, ...parsed.todo }])
        return { reply: parsed.reply, createdRef: { kind: 'todo', id } }
      case 'event':
        setEvents((all) => [...all, { id, ...parsed.event }])
        return { reply: parsed.reply, createdRef: { kind: 'event', id } }
      default: {
        const neverKind: never = parsed
        return neverKind
      }
    }
  }

  const removeCreatedByAI = (createdRef: AssistantCreatedRef, messageId: number) => {
    switch (createdRef.kind) {
      case 'expense':
        setTransactions((all) => all.filter((item) => item.id !== createdRef.id))
        break
      case 'todo':
        setTodos((all) => all.filter((item) => item.id !== createdRef.id))
        break
      case 'event':
        setEvents((all) => all.filter((item) => item.id !== createdRef.id))
        break
      default: {
        const neverKind: never = createdRef.kind
        return neverKind
      }
    }

    setMessages((all) =>
      all.map((message) => (message.id === messageId ? { ...message, reverted: true } : message)),
    )
  }

  const handleSaveProfileName = (nextName: string) => {
    const trimmed = nextName.trim()
    if (!trimmed) {
      return
    }
    setProfile((prev) => ({ ...prev, name: trimmed }))
    if (session) {
      setSession((prev) => (prev ? { ...prev, displayName: trimmed } : null))
      setAccounts((all) =>
        all.map((acc) => (acc.id === session.userId ? { ...acc, displayName: trimmed } : acc)),
      )
    }
  }

  const handleExportData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      language,
      profile,
      events,
      notes,
      todos,
      transactions,
      messages,
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `lifemate-backup-${dateAt(0)}.json`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  const handleResetDemoData = () => {
    clearLifemateDataStorage()
    setProfile(
      session
        ? { name: session.displayName, plan: DEFAULT_USER_PROFILE.plan }
        : DEFAULT_USER_PROFILE,
    )
    setMessages(INITIAL_MESSAGES)
    setEvents(INITIAL_EVENTS)
    setNotes(INITIAL_NOTES)
    setTodos(INITIAL_TODOS)
    setTransactions(INITIAL_TRANSACTIONS)
    setDismissedNotifications([])
    setUndoState(null)
  }

  if (!session) {
    return <BunnyLoginView onLogin={handleLogin} onRegister={handleRegister} />
  }

  return (
    <div className="min-h-screen bg-app text-ink">
      <Sidebar
        active={view}
        onChange={setView}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        completedTodos={completedTodosCount}
        totalTodos={todos.length}
        userName={profile.name}
        onOpenProfile={() => setProfileModalOpen(true)}
        onLogout={handleLogout}
      />
      <main className="app-main">
        <Header
          title={title}
          subtitle={subtitle}
          onMenu={() => setMenuOpen(true)}
          notifications={notifications}
          onSelectNotification={setView}
          onDismissNotifications={dismissAllNotifications}
        />
        <div className="app-content">
          {view === 'home' && (
            <HomeView
              events={events}
              todos={todos}
              messages={messages}
              setMessages={setMessages}
              onNavigate={setView}
              onAddFromAI={addFromAI}
              onRemoveCreatedItem={removeCreatedByAI}
            />
          )}
          {view === 'calendar' && (
            <CalendarView events={events} setEvents={setEvents} onRegisterUndo={registerUndo} />
          )}
          {view === 'notes' && (
            <NotesView
              notes={notes}
              setNotes={setNotes}
              todos={todos}
              setTodos={setTodos}
              onRegisterUndo={registerUndo}
            />
          )}
          {view === 'expenses' && (
            <ExpensesView
              transactions={transactions}
              setTransactions={setTransactions}
              onRegisterUndo={registerUndo}
            />
          )}
        </div>
      </main>

      {profileModalOpen && (
        <ProfileModal
          profile={profile}
          onSaveProfile={handleSaveProfileName}
          onExportData={handleExportData}
          onResetDemoData={handleResetDemoData}
          onLogout={handleLogout}
          onClose={() => setProfileModalOpen(false)}
        />
      )}

      {undoState && (
        <UndoToast
          toastId={undoState.id}
          message={t.common.itemRemovedNotice(undoState.label)}
          onUndo={handleUndo}
          onDismiss={() => setUndoState(null)}
        />
      )}
    </div>
  )
}
