import {
  type Dispatch,
  type FormEvent,
  type SetStateAction,
  useEffect,
  useRef,
  useState,
} from 'react'
import { Icon } from '@/components/ui/Icon'
import { INITIAL_MESSAGES, UP_NEXT_EVENT_LIMIT } from '@/constants/initialData'
import { useLanguage } from '@/i18n/LanguageContext'
import type { AssistantCreatedRef, EventItem, Message, Todo, View } from '@/types/life'
import { dateAt } from '@/utils/date'
import { createUniqueId } from '@/utils/id'
import { AssistantAside } from './AssistantAside'

interface SpeechRecognitionAlternativeLike {
  transcript: string
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike
  length: number
}

interface SpeechRecognitionEventLike {
  results: {
    length: number
    [index: number]: SpeechRecognitionResultLike
  }
}

interface SpeechRecognitionErrorEventLike {
  error?: string
}

interface SpeechRecognitionInstance {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  onresult: ((event: SpeechRecognitionEventLike) => void) | null
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') {
    return null
  }
  const winRecord: unknown = window
  if (typeof winRecord !== 'object' || winRecord === null) {
    return null
  }
  const standard = 'SpeechRecognition' in winRecord ? winRecord.SpeechRecognition : undefined
  if (typeof standard === 'function') {
    return standard as SpeechRecognitionConstructor
  }
  const prefixed =
    'webkitSpeechRecognition' in winRecord ? winRecord.webkitSpeechRecognition : undefined
  if (typeof prefixed === 'function') {
    return prefixed as SpeechRecognitionConstructor
  }
  return null
}

export interface HomeViewProps {
  events: EventItem[]
  todos: Todo[]
  messages: Message[]
  setMessages: Dispatch<SetStateAction<Message[]>>
  onNavigate: (view: View) => void
  onAddFromAI: (text: string) => { reply: string; createdRef: AssistantCreatedRef }
  onRemoveCreatedItem: (createdRef: AssistantCreatedRef, messageId: number) => void
}

/** หน้าแรก: ห้องแชตผู้ช่วย AI "Lumi" พร้อมคำสั่งเสียงจริง เมนูแชต และแถบสรุปกิจกรรมวันนี้ */
export function HomeView({
  events,
  todos,
  messages,
  setMessages,
  onNavigate,
  onAddFromAI,
  onRemoveCreatedItem,
}: HomeViewProps) {
  const { language, t } = useLanguage()
  const [input, setInput] = useState('')
  const [listening, setListening] = useState(false)
  const [voiceFeedback, setVoiceFeedback] = useState<string | null>(null)
  const [moreMenuOpen, setMoreMenuOpen] = useState(false)
  const [confirmClearChat, setConfirmClearChat] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)
  const scrollTimerRef = useRef<number | null>(null)
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null)
  const moreMenuRef = useRef<HTMLDivElement>(null)

  const todayIso = dateAt(0)
  const todaysEvents = events
    .filter((event) => event.date === todayIso)
    .sort((a, b) => a.time.localeCompare(b.time))

  // หากวันนี้ไม่มีนัดหมาย ให้แสดงนัดหมายถัดไปที่ยังไม่ผ่านพ้นก่อนที่จะ fallback ไปรายการทั้งหมด
  const upcomingEvents = events
    .filter((event) => event.date >= todayIso)
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))

  const upNextEvents = (
    todaysEvents.length > 0
      ? todaysEvents
      : upcomingEvents.length > 0
        ? upcomingEvents
        : [...events].sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))
  ).slice(0, UP_NEXT_EVENT_LIMIT)

  const openIntentionsCount = todos.filter((todo) => !todo.done).length
  const doneTodosCount = todos.length - openIntentionsCount

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current)
      }
      if (recognitionRef.current) {
        recognitionRef.current.abort()
        recognitionRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    if (!moreMenuOpen) {
      return
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMoreMenuOpen(false)
        setConfirmClearChat(false)
      }
    }

    function handlePointerDown(event: MouseEvent) {
      const container = moreMenuRef.current
      if (!container) {
        return
      }
      if (event.target instanceof Node && !container.contains(event.target)) {
        setMoreMenuOpen(false)
        setConfirmClearChat(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('mousedown', handlePointerDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('mousedown', handlePointerDown)
    }
  }, [moreMenuOpen])

  const scrollToBottomSoon = () => {
    if (scrollTimerRef.current !== null) {
      window.clearTimeout(scrollTimerRef.current)
    }
    scrollTimerRef.current = window.setTimeout(() => {
      endRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, 50)
  }

  const sendMessage = (text = input) => {
    const trimmed = text.trim()
    if (!trimmed) {
      return
    }

    setVoiceFeedback(null)
    const result = onAddFromAI(trimmed)
    setMessages((prev) => [
      ...prev,
      { id: createUniqueId(), from: 'user', text: trimmed },
      {
        id: createUniqueId(),
        from: 'ai',
        text: result.reply,
        action: 'Saved and synced',
        createdRef: result.createdRef,
      },
    ])
    setInput('')
    scrollToBottomSoon()
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    sendMessage()
  }

  const toggleVoiceInput = () => {
    setVoiceFeedback(null)
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop()
      setListening(false)
      return
    }

    const SpeechRecognitionCtor = getSpeechRecognitionConstructor()
    if (!SpeechRecognitionCtor) {
      setVoiceFeedback(t.assistant.voiceUnsupported)
      return
    }

    try {
      const recognition = new SpeechRecognitionCtor()
      recognition.lang = language === 'th' ? 'th-TH' : 'en-US'
      recognition.interimResults = true
      recognition.maxAlternatives = 1

      recognition.onresult = (event) => {
        const transcripts: string[] = []
        for (let index = 0; index < event.results.length; index++) {
          const item = event.results[index]
          const text = item?.[0]?.transcript
          if (text) {
            transcripts.push(text)
          }
        }
        const combined = transcripts.join(' ').trim()
        if (combined) {
          setInput(combined)
        }
      }

      recognition.onerror = (event) => {
        if (event.error !== 'aborted') {
          setVoiceFeedback(t.assistant.voiceError)
        }
        setListening(false)
        recognitionRef.current = null
      }

      recognition.onend = () => {
        setListening(false)
        recognitionRef.current = null
      }

      recognitionRef.current = recognition
      setListening(true)
      recognition.start()
    } catch {
      setListening(false)
      recognitionRef.current = null
      setVoiceFeedback(t.assistant.voiceError)
    }
  }

  const showCommandHelp = () => {
    setMessages((prev) => [
      ...prev,
      {
        id: createUniqueId(),
        from: 'ai',
        text: t.assistant.commandHelpMessage,
      },
    ])
    setMoreMenuOpen(false)
    setConfirmClearChat(false)
    scrollToBottomSoon()
  }

  const handleClearChat = () => {
    setMessages(INITIAL_MESSAGES)
    setMoreMenuOpen(false)
    setConfirmClearChat(false)
  }

  const deleteMessage = (messageId: number) => {
    setMessages((prev) => prev.filter((item) => item.id !== messageId))
  }

  const getMessageDisplayText = (message: Message): string => {
    if (message.id === 1 && message.text === INITIAL_MESSAGES[0]?.text) {
      return t.assistant.initialWelcome
    }
    return message.text
  }

  const getMessageActionLabel = (message: Message): string | undefined => {
    if (!message.action) {
      return undefined
    }
    if (message.reverted) {
      return t.assistant.undoneLabel
    }
    if (message.action === 'Ready to organize your day') {
      return t.assistant.readyAction
    }
    if (message.action === 'Saved and synced') {
      return t.assistant.savedAndSynced
    }
    return message.action
  }

  return (
    <div className="view-grid">
      <section className="flex min-h-0 flex-col rounded-[28px] bg-white shadow-card">
        <div className="flex items-center justify-between border-b border-line px-5 py-4 md:px-6">
          <div className="flex items-center gap-3">
            <div className="assistant-avatar">
              <Icon name="sparkles" size={21} />
            </div>
            <div>
              <div className="font-bold">Lumi</div>
              <div className="flex items-center gap-1.5 text-xs text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-mint" /> {t.assistant.subtitle}
              </div>
            </div>
          </div>

          <div className="relative" ref={moreMenuRef}>
            <button
              type="button"
              className="icon-button"
              onClick={() => {
                setMoreMenuOpen((prev) => !prev)
                setConfirmClearChat(false)
              }}
              aria-label={t.assistant.moreOptions}
              aria-expanded={moreMenuOpen}
            >
              <Icon name="more" />
            </button>

            {moreMenuOpen && (
              <div className="absolute right-0 top-12 z-40 w-60 rounded-2xl border border-line bg-white p-2 shadow-card">
                <button
                  type="button"
                  onClick={showCommandHelp}
                  className="flex w-full items-center rounded-xl px-3 py-2 text-left text-xs font-semibold text-ink transition hover:bg-cream"
                >
                  {t.assistant.commandHelp}
                </button>
                {!confirmClearChat ? (
                  <button
                    type="button"
                    onClick={() => setConfirmClearChat(true)}
                    className="flex w-full items-center rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#c9554b] transition hover:bg-blush/60"
                  >
                    {t.assistant.clearChat}
                  </button>
                ) : (
                  <div className="mt-1 rounded-xl bg-blush/50 p-2">
                    <p className="text-[11px] font-semibold text-ink">
                      {t.assistant.confirmClearChat}
                    </p>
                    <div className="mt-2 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmClearChat(false)}
                        className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-ink"
                      >
                        {t.notes.modal.cancel}
                      </button>
                      <button
                        type="button"
                        onClick={handleClearChat}
                        className="rounded-lg bg-coral px-2.5 py-1 text-[11px] font-bold text-white"
                      >
                        {t.assistant.clearChat}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="chat-scroll flex-1 space-y-5 overflow-y-auto p-5 md:p-7">
          <div className="mx-auto w-fit rounded-full bg-cream px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-muted">
            {t.assistant.todayBadge}
          </div>
          {messages.map((message) => {
            const actionLabel = getMessageActionLabel(message)
            const createdRef = message.createdRef
            return (
              <div
                key={message.id}
                className={`group flex items-start gap-2 ${
                  message.from === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {message.from === 'user' && (
                  <button
                    type="button"
                    onClick={() => deleteMessage(message.id)}
                    className="mt-2 rounded-full p-1 text-muted opacity-100 transition hover:text-coral focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
                    aria-label={t.assistant.deleteMessage}
                  >
                    <Icon name="trash" size={13} />
                  </button>
                )}
                <div
                  className={`max-w-[86%] md:max-w-[72%] ${
                    message.from === 'user' ? 'chat-user' : 'chat-ai'
                  }`}
                >
                  <p className="text-sm leading-6">{getMessageDisplayText(message)}</p>
                  {actionLabel && (
                    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-black/5 pt-3 text-xs font-bold text-coral">
                      <span className="grid h-5 w-5 place-items-center rounded-full bg-coral/10">
                        <Icon name={message.reverted ? 'close' : 'check'} size={12} />
                      </span>
                      <span>{actionLabel}</span>
                      {createdRef && !message.reverted && (
                        <button
                          type="button"
                          onClick={() => onRemoveCreatedItem(createdRef, message.id)}
                          className="ml-auto rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-bold text-ink transition hover:bg-blush hover:text-coral"
                        >
                          {t.assistant.undoItem}
                        </button>
                      )}
                    </div>
                  )}
                </div>
                {message.from === 'ai' && (
                  <button
                    type="button"
                    onClick={() => deleteMessage(message.id)}
                    className="mt-2 rounded-full p-1 text-muted opacity-100 transition hover:text-coral focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
                    aria-label={t.assistant.deleteMessage}
                  >
                    <Icon name="trash" size={13} />
                  </button>
                )}
              </div>
            )
          })}
          <div ref={endRef} />
        </div>

        <div className="px-4 pb-4 md:px-6 md:pb-6">
          <div className="mb-3 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {t.assistant.quickPrompts.map((text) => (
              <button
                key={text}
                type="button"
                onClick={() => sendMessage(text)}
                className="shrink-0 rounded-full border border-line bg-cream/50 px-3 py-2 text-xs font-semibold transition hover:border-coral hover:bg-blush"
              >
                {text}
              </button>
            ))}
          </div>
          <form onSubmit={handleSubmit} className="chat-input">
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder={t.assistant.placeholder}
              aria-label={t.assistant.messageAria}
            />
            <button
              type="button"
              className={`icon-button icon-button--sm ${listening ? 'icon-button--active' : ''}`}
              onClick={toggleVoiceInput}
              aria-label={t.assistant.voiceAria}
              aria-pressed={listening}
            >
              <Icon name="mic" size={18} />
            </button>
            <button
              type="submit"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink text-white transition hover:bg-coral"
              aria-label={t.assistant.sendAria}
            >
              <Icon name="send" size={17} />
            </button>
          </form>
          {listening && (
            <p className="mt-2 text-center text-xs font-semibold text-coral">
              {t.assistant.listening}
            </p>
          )}
          {!listening && voiceFeedback && (
            <p className="mt-2 text-center text-xs font-semibold text-muted">{voiceFeedback}</p>
          )}
        </div>
      </section>

      <AssistantAside
        todaysEventsCount={todaysEvents.length}
        openIntentionsCount={openIntentionsCount}
        doneTodosCount={doneTodosCount}
        upNextEvents={upNextEvents}
        todos={todos}
        onNavigate={onNavigate}
      />
    </div>
  )
}
