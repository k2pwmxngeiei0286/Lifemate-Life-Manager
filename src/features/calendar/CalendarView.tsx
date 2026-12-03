import { type Dispatch, type FormEvent, type SetStateAction, useMemo, useState } from 'react'
import { Icon } from '@/components/ui/Icon'
import { DEFAULT_EVENT_TIME } from '@/constants/initialData'
import { useLanguage } from '@/i18n/LanguageContext'
import type { CalendarMode, EventItem } from '@/types/life'
import { dateAt, formatISODate, toISO } from '@/utils/date'
import { createUniqueId } from '@/utils/id'
import { EventModal } from './EventModal'
import {
  buildDayTimelineHours,
  buildMonthDays,
  CALENDAR_MODES,
  countEventsByMonth,
  formatCalendarHeading,
  getEventHour,
  MONTH_INDICES,
} from './calendarUtils'

export interface CalendarViewProps {
  events: EventItem[]
  setEvents: Dispatch<SetStateAction<EventItem[]>>
  onRegisterUndo: (label: string, restore: () => void) => void
}

/** หน้าปฏิทิน: รองรับมุมมองรายวัน รายเดือน รายปี พร้อม Modal เพิ่ม/แก้ไข/ลบกิจกรรม */
export function CalendarView({ events, setEvents, onRegisterUndo }: CalendarViewProps) {
  const { locale, t } = useLanguage()
  const [mode, setMode] = useState<CalendarMode>('month')
  const [cursor, setCursor] = useState(() => new Date())
  const [selected, setSelected] = useState(() => dateAt(0))
  const [editing, setEditing] = useState<EventItem | null>(null)
  const [modalOpen, setModalOpen] = useState(false)

  const cursorYear = cursor.getFullYear()
  const cursorMonth = cursor.getMonth()
  const todayIso = dateAt(0)

  const monthDays = useMemo(
    () => buildMonthDays(cursorYear, cursorMonth),
    [cursorYear, cursorMonth],
  )
  const yearEventCounts = useMemo(
    () => countEventsByMonth(events, cursorYear),
    [events, cursorYear],
  )

  const selectedEvents = useMemo(
    () =>
      events.filter((item) => item.date === selected).sort((a, b) => a.time.localeCompare(b.time)),
    [events, selected],
  )

  const dayTimelineHours = useMemo(() => buildDayTimelineHours(selectedEvents), [selectedEvents])

  const move = (direction: number) => {
    const next = new Date(cursor)
    switch (mode) {
      case 'day':
        next.setDate(next.getDate() + direction)
        break
      case 'month':
        next.setMonth(next.getMonth() + direction)
        break
      case 'year':
        next.setFullYear(next.getFullYear() + direction)
        break
      default: {
        const neverMode: never = mode
        return neverMode
      }
    }
    setCursor(next)
    if (mode === 'day') {
      setSelected(toISO(next))
    }
  }

  const openAdd = (date = selected) => {
    setEditing({ id: 0, title: '', date, time: DEFAULT_EVENT_TIME, type: 'personal' })
    setModalOpen(true)
  }

  const saveEvent = (event: FormEvent) => {
    event.preventDefault()
    const trimmedTitle = editing?.title.trim()
    if (!editing || !trimmedTitle) {
      return
    }
    const nextEvent: EventItem = { ...editing, title: trimmedTitle }
    setEvents((all) =>
      nextEvent.id
        ? all.map((item) => (item.id === nextEvent.id ? nextEvent : item))
        : [...all, { ...nextEvent, id: createUniqueId() }],
    )
    setModalOpen(false)
  }

  const deleteEvent = (id: number) => {
    const target = events.find((item) => item.id === id)
    if (!target) {
      return
    }
    setEvents((all) => all.filter((item) => item.id !== id))
    setModalOpen(false)
    onRegisterUndo(target.title, () => {
      setEvents((all) => (all.some((item) => item.id === target.id) ? all : [...all, target]))
    })
  }

  const heading = formatCalendarHeading(mode, cursor, locale)

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="segmented" role="tablist" aria-label={t.calendar.viewAria}>
          {CALENDAR_MODES.map((calendarMode) => (
            <button
              key={calendarMode}
              type="button"
              role="tab"
              aria-selected={mode === calendarMode}
              onClick={() => setMode(calendarMode)}
              className={mode === calendarMode ? 'selected' : ''}
            >
              {t.calendar.modes[calendarMode]}
            </button>
          ))}
        </div>
        <button type="button" className="primary-button" onClick={() => openAdd()}>
          <Icon name="plus" size={17} /> {t.calendar.newEvent}
        </button>
      </div>

      <div className="calendar-layout">
        <section className="rounded-[28px] bg-white p-4 shadow-card md:p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="icon-button"
                onClick={() => move(-1)}
                aria-label={t.calendar.prev}
              >
                <Icon name="chevronLeft" />
              </button>
              <button
                type="button"
                className="icon-button"
                onClick={() => move(1)}
                aria-label={t.calendar.next}
              >
                <Icon name="chevronRight" />
              </button>
            </div>
            <h2 className="font-display text-xl font-semibold md:text-2xl">{heading}</h2>
            <button
              type="button"
              className="rounded-full bg-cream px-3 py-2 text-xs font-bold"
              onClick={() => {
                const today = new Date()
                setCursor(today)
                setSelected(toISO(today))
              }}
            >
              {t.calendar.today}
            </button>
          </div>

          {mode === 'month' && (
            <div className="calendar-grid">
              {t.calendar.weekDaysShort.map((dayLabel, index) => (
                <div
                  key={index}
                  className="pb-2 text-center text-[10px] font-bold uppercase tracking-wider text-muted"
                >
                  {dayLabel}
                </div>
              ))}
              {monthDays.map((day) => {
                const iso = toISO(day)
                const dayEvents = events.filter((item) => item.date === iso)
                const outside = day.getMonth() !== cursorMonth
                const today = iso === todayIso
                const dayLabel = formatISODate(
                  iso,
                  {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  },
                  iso,
                  locale,
                )
                const eventsSummary =
                  dayEvents.length > 0 ? `, ${t.calendar.eventCount(dayEvents.length)}` : ''
                return (
                  <button
                    key={iso}
                    type="button"
                    aria-pressed={selected === iso}
                    aria-label={`${dayLabel}${eventsSummary}`}
                    onClick={() => setSelected(iso)}
                    onDoubleClick={() => openAdd(iso)}
                    className={`calendar-day ${selected === iso ? 'day-selected' : ''} ${
                      outside ? 'day-outside' : ''
                    }`}
                  >
                    <span className={today ? 'today-number' : ''}>{day.getDate()}</span>
                    <div className="mt-2 space-y-1">
                      {dayEvents.slice(0, 2).map((ev) => (
                        <span key={ev.id} className={`calendar-event event-bg-${ev.type}`}>
                          {ev.time} <span className="hidden xl:inline">{ev.title}</span>
                        </span>
                      ))}
                      {dayEvents.length > 2 && (
                        <span className="text-[9px] font-bold text-muted">
                          {t.calendar.moreCount(dayEvents.length - 2)}
                        </span>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          )}

          {mode === 'day' && (
            <div className="day-timeline">
              {dayTimelineHours.map((hour) => {
                const hourEvents = selectedEvents.filter((item) => getEventHour(item.time) === hour)
                return (
                  <div key={hour} className="timeline-row">
                    <span className="w-14 shrink-0 text-xs text-muted">
                      {String(hour).padStart(2, '0')}:00
                    </span>
                    <div className="min-h-14 flex-1 space-y-1.5 border-t border-line pt-1">
                      {hourEvents.map((ev) => (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => {
                            setEditing(ev)
                            setModalOpen(true)
                          }}
                          className={`w-full rounded-xl px-3 py-2 text-left text-xs font-bold event-bg-${ev.type}`}
                        >
                          {ev.time} · {ev.title}
                        </button>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {mode === 'year' && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {MONTH_INDICES.map((month) => {
                const count = yearEventCounts[month] ?? 0
                return (
                  <button
                    key={month}
                    type="button"
                    onClick={() => {
                      setCursor(new Date(cursorYear, month, 1))
                      setMode('month')
                    }}
                    className="rounded-2xl border border-line p-4 text-left transition hover:border-coral hover:bg-blush/40"
                  >
                    <span className="font-display text-lg font-semibold">
                      {new Date(cursorYear, month, 1).toLocaleDateString(locale, {
                        month: 'long',
                      })}
                    </span>
                    <span className="mt-5 block text-xs text-muted">
                      {t.calendar.eventCount(count)}
                    </span>
                  </button>
                )
              })}
            </div>
          )}
        </section>

        <aside className="panel-card panel-card--lg">
          <p className="text-xs font-bold uppercase tracking-[.15em] text-coral">
            {formatISODate(selected, { weekday: 'long' }, selected, locale)}
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold">
            {formatISODate(
              selected,
              {
                month: 'long',
                day: 'numeric',
              },
              selected,
              locale,
            )}
          </h2>
          <div className="my-5 h-px bg-line" />
          <div className="space-y-3">
            {selectedEvents.map((item) => (
              <div key={item.id} className="event-row group">
                <button
                  type="button"
                  onClick={() => {
                    setEditing(item)
                    setModalOpen(true)
                  }}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                >
                  <div className={`event-dot event-${item.type}`} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-bold">{item.title}</div>
                    <div className="mt-1 text-xs text-muted">
                      {item.time} · {t.calendar.eventTypes[item.type]}
                    </div>
                  </div>
                  <Icon name="edit" size={15} className="shrink-0 text-muted" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteEvent(item.id)}
                  className="shrink-0 rounded-full p-1 text-muted opacity-100 transition hover:bg-blush hover:text-coral focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
                  aria-label={`${t.calendar.deleteEvent}: ${item.title}`}
                >
                  <Icon name="trash" size={15} />
                </button>
              </div>
            ))}
            {!selectedEvents.length && (
              <div className="py-8 text-center">
                <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-cream text-coral">
                  <Icon name="sun" />
                </div>
                <p className="text-sm font-bold">{t.calendar.clearDay}</p>
                <p className="mt-1 text-xs text-muted">{t.calendar.clearDayHint}</p>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => openAdd()}
            className="mt-5 w-full rounded-xl border border-dashed border-coral/40 py-3 text-xs font-bold text-coral hover:bg-blush"
          >
            <Icon name="plus" size={15} className="mr-1 inline" /> {t.calendar.addToDay}
          </button>
        </aside>
      </div>

      {modalOpen && editing && (
        <EventModal
          editing={editing}
          onChange={setEditing}
          onSave={saveEvent}
          onDelete={deleteEvent}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  )
}
