import { Icon } from '@/components/ui/Icon'
import { LITTLE_WINS_TODO_LIMIT } from '@/constants/initialData'
import { useLanguage } from '@/i18n/LanguageContext'
import type { EventItem, Todo, View } from '@/types/life'

export interface AssistantAsideProps {
  todaysEventsCount: number
  openIntentionsCount: number
  doneTodosCount: number
  upNextEvents: EventItem[]
  todos: Todo[]
  onNavigate: (view: View) => void
}

/** แถบด้านขวาของหน้า Assistant แสดงการ์ดสรุปภาพรวมวัน นัดหมายถัดไป และรายการสิ่งที่ทำสำเร็จ */
export function AssistantAside({
  todaysEventsCount,
  openIntentionsCount,
  doneTodosCount,
  upNextEvents,
  todos,
  onNavigate,
}: AssistantAsideProps) {
  const { t } = useLanguage()

  return (
    <aside className="space-y-4 overflow-y-auto no-scrollbar">
      <div className="welcome-card">
        <div className="relative z-10">
          <p className="mb-1 text-xs font-bold uppercase tracking-[.16em] text-[#8a5c52]">
            {t.assistant.aside.todaysRhythm}
          </p>
          <h2 className="font-display text-[26px] font-semibold leading-tight">
            {t.assistant.aside.gentleDayLine1}
            <br />
            {t.assistant.aside.gentleDayLine2}
          </h2>
          <p className="mt-3 max-w-[220px] text-sm leading-relaxed text-[#755f59]">
            {t.assistant.aside.summary(todaysEventsCount, openIntentionsCount)}
          </p>
        </div>
        <div className="orb orb-one" aria-hidden="true" />
        <div className="orb orb-two" aria-hidden="true" />
      </div>

      <div className="panel-card">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-bold">{t.assistant.aside.upNext}</h2>
          <button
            type="button"
            onClick={() => onNavigate('calendar')}
            className="text-xs font-bold text-coral hover:underline"
          >
            {t.assistant.aside.viewCalendar}
          </button>
        </div>
        <div className="space-y-3">
          {upNextEvents.map((event) => (
            <button
              key={event.id}
              type="button"
              onClick={() => onNavigate('calendar')}
              className="event-row w-full text-left"
            >
              <div className={`event-dot event-${event.type}`} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-bold">{event.title}</div>
                <div className="mt-1 flex items-center gap-1 text-xs text-muted">
                  <Icon name="clock" size={12} /> {event.time}
                </div>
              </div>
              <Icon name="chevronRight" size={17} className="text-muted" />
            </button>
          ))}
          {upNextEvents.length === 0 && (
            <p className="py-2 text-xs text-muted">{t.assistant.aside.noUpcomingEvents}</p>
          )}
        </div>
      </div>

      <div className="panel-card">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-bold">{t.assistant.aside.littleWins}</h2>
          <span className="rounded-full bg-mint/20 px-2 py-1 text-[10px] font-bold text-[#37715c]">
            {t.assistant.aside.doneCount(doneTodosCount)}
          </span>
        </div>
        {todos.slice(0, LITTLE_WINS_TODO_LIMIT).map((todo) => (
          <div key={todo.id} className="mb-3 flex items-center gap-3 text-sm">
            <span
              className={`grid h-5 w-5 shrink-0 place-items-center rounded-full ${
                todo.done ? 'bg-mint text-white' : 'border border-line'
              }`}
            >
              {todo.done && <Icon name="check" size={12} />}
            </span>
            <span className={todo.done ? 'text-muted line-through' : ''}>{todo.text}</span>
          </div>
        ))}
        <button
          type="button"
          onClick={() => onNavigate('notes')}
          className="mt-1 w-full rounded-xl bg-cream py-2.5 text-xs font-bold transition hover:bg-blush"
        >
          {t.assistant.aside.openMyList}
        </button>
      </div>
    </aside>
  )
}
