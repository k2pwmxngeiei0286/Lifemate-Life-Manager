import { EVENT_TYPES } from '@/constants/initialData'
import type { CalendarMode, EventItem, EventType } from '@/types/life'
import { parseISODate } from '@/utils/date'

export const CALENDAR_MODES: CalendarMode[] = ['day', 'month', 'year']
export const WEEK_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
export const TIMELINE_HOURS = Array.from({ length: 12 }, (_, index) => index + 7)
export const MONTH_INDICES = Array.from({ length: 12 }, (_, month) => month)

/** Type Guard ตรวจสอบว่าข้อความเป็นประเภทกิจกรรมที่รองรับหรือไม่ */
export function isEventType(value: string): value is EventType {
  return EVENT_TYPES.some((type) => type === value)
}

/** ดึงหมายเลขชั่วโมง (0-23) จากข้อความเวลา HH:MM อย่างปลอดภัย */
export function getEventHour(time: string): number | null {
  const match = /^(\d{1,2}):\d{2}$/.exec(time.trim())
  if (!match) {
    return null
  }
  const hour = Number(match[1])
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) {
    return null
  }
  return hour
}

/** จัดรูปแบบหัวข้อด้านบนของปฏิทินตามโหมด Day / Month / Year และภาษาที่เลือก */
export function formatCalendarHeading(mode: CalendarMode, cursor: Date, locale = 'en-US'): string {
  switch (mode) {
    case 'day':
      return cursor.toLocaleDateString(locale, {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    case 'month':
      return cursor.toLocaleDateString(locale, { month: 'long', year: 'numeric' })
    case 'year':
      return cursor.toLocaleDateString(locale, { year: 'numeric' })
    default: {
      const neverMode: never = mode
      return neverMode
    }
  }
}

/** สร้างอาร์เรย์วันที่ 42 ช่อง (6 สัปดาห์) สำหรับแสดงตารางปฏิทินรายเดือน */
export function buildMonthDays(cursorYear: number, cursorMonth: number): Date[] {
  const firstDay = new Date(cursorYear, cursorMonth, 1)
  const startDate = new Date(cursorYear, cursorMonth, 1 - firstDay.getDay())
  return Array.from({ length: 42 }, (_, offset) => {
    const date = new Date(startDate)
    date.setDate(startDate.getDate() + offset)
    return date
  })
}

/** นับจำนวนกิจกรรมแยกตามเดือน (0-11) สำหรับปีที่กำลังเปิดดู */
export function countEventsByMonth(events: EventItem[], cursorYear: number): number[] {
  const counts = Array.from({ length: 12 }, () => 0)
  for (const item of events) {
    const parsed = parseISODate(item.date)
    if (parsed && parsed.getFullYear() === cursorYear) {
      counts[parsed.getMonth()] += 1
    }
  }
  return counts
}

/** รวมชั่วโมงพื้นฐาน (07:00-18:00) เข้ากับชั่วโมงจริงของกิจกรรมในวันนั้น */
export function buildDayTimelineHours(selectedEvents: EventItem[]): number[] {
  const hours = new Set<number>(TIMELINE_HOURS)
  for (const item of selectedEvents) {
    const hour = getEventHour(item.time)
    if (hour !== null) {
      hours.add(hour)
    }
  }
  return Array.from(hours).sort((a, b) => a - b)
}
