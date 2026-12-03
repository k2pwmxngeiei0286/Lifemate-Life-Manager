import { DEFAULT_EVENT_TIME } from '@/constants/initialData'
import { getLocale, translateCategory } from '@/i18n/translations'
import type { EventItem, Language, Todo, Transaction } from '@/types/life'
import { formatMoney } from '@/utils/currency'
import { dateAt, formatISODate, toISO } from '@/utils/date'
import { capitalizeFirst } from '@/utils/text'

/** ผลลัพธ์แบบ Discriminated Union จากการวิเคราะห์ข้อความคำสั่งของ Lumi */
export type ParsedAssistantAction =
  | { kind: 'expense'; transaction: Omit<Transaction, 'id'>; reply: string }
  | { kind: 'todo'; todo: Omit<Todo, 'id'>; reply: string }
  | { kind: 'event'; event: Omit<EventItem, 'id'>; reply: string }

const DEFAULT_EXPENSE_AMOUNT = 10
const DEFAULT_EXPENSE_NAME: Record<Language, string> = {
  en: 'New expense',
  th: 'รายจ่ายใหม่',
}
const DEFAULT_EVENT_TITLE: Record<Language, string> = {
  en: 'New event',
  th: 'นัดหมายใหม่',
}

const EN_EXPENSE_VERB_PATTERN = /\b(?:spent|paid)\b/
const TH_EXPENSE_VERB_PATTERN = /(?:จ่ายค่า|จ่าย|ซื้อ|ค่าใช้จ่าย|เสียค่า)/
const CURRENCY_MONEY_PATTERN =
  /\$([\d,]+(?:\.\d+)?|\.\d+)|฿\s*([\d,]+(?:\.\d+)?)|([\d,]+(?:\.\d+)?)\s*(?:บาท|฿)/
const FALLBACK_NUMBER_PATTERN = /\b(\d[\d,]*(?:\.\d+)?)\b/

const EN_TODO_KEYWORD_PATTERN = /\b(?:list|todo|to-do)\b/
const TH_TODO_START_PATTERN = /^(?:เพิ่ม|จด|เตือนทำ|ต้องทำ)\s*/
const TH_TODO_KEYWORD_PATTERN = /(?:สิ่งที่ต้องทำ|ในรายการ|ลงรายการ|ลิสต์)/

const TOMORROW_PATTERN = /\btomorrow\b|พรุ่งนี้/
const TODAY_PATTERN = /\btoday\b|วันนี้/

const FOOD_KEYWORDS = [
  'coffee',
  'lunch',
  'dinner',
  'กาแฟ',
  'ข้าว',
  'อาหาร',
  'มื้อ',
  'ชา',
  'ขนม',
] as const
const TRANSPORT_KEYWORDS = [
  'uber',
  'taxi',
  'bus',
  'train',
  'เดินทาง',
  'รถ',
  'แท็กซี่',
  'น้ำมัน',
  'bts',
  'mrt',
] as const
const GROCERY_KEYWORDS = ['groceries', 'market', 'supermarket', 'ซุปเปอร์', 'ตลาด', 'ของใช้'] as const

const HEALTH_KEYWORDS = [
  'doctor',
  'dentist',
  'หมอ',
  'ฟัน',
  'โรงพยาบาล',
  'คลินิก',
  'ตรวจสุขภาพ',
] as const
const CELEBRATION_KEYWORDS = ['birthday', 'anniversary', 'วันเกิด', 'ครบรอบ', 'ฉลอง', 'ปาร์ตี้'] as const
const WORK_KEYWORDS = ['meeting', 'sync', 'standup', 'ประชุม', 'คุยงาน', 'ส่งงาน'] as const

/**
 * หาข้อความวันที่ ISO ถัดไปจากหมายเลขวันที่ (1-31) โดยป้องกันการล้นข้ามเดือน
 * เช่น วันที่ 31 ในเดือนที่มี 30 วัน จะขยับไปเดือนถัดไปที่มีวันที่ 31 จริง
 */
function resolveNextDateForDay(requestedDay: number, referenceDate = new Date()): string | null {
  if (!Number.isInteger(requestedDay) || requestedDay < 1 || requestedDay > 31) {
    return null
  }

  const todayStart = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
  )

  for (let monthOffset = 0; monthOffset <= 12; monthOffset++) {
    const candidate = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth() + monthOffset,
      requestedDay,
    )
    if (candidate.getDate() === requestedDay && candidate >= todayStart) {
      return toISO(candidate)
    }
  }

  return null
}

/** แยกวันที่ที่ระบุชัดเจนในข้อความทั้งภาษาอังกฤษและไทย */
function extractExplicitDay(text: string): number | null {
  const thDayMatch = text.match(/วันที่\s*(\d{1,2})/)
  if (thDayMatch) {
    return Number(thDayMatch[1])
  }

  const onDayMatch = text.match(/\bon\s+(?:the\s+)?(\d{1,2})(?:st|nd|rd|th)?\b/i)
  if (onDayMatch) {
    return Number(onDayMatch[1])
  }

  const ordinalDayMatch = text.match(/\b(\d{1,2})(?:st|nd|rd|th)\b/i)
  if (ordinalDayMatch) {
    return Number(ordinalDayMatch[1])
  }

  return null
}

function formatHourMinute(hour: number, minute: number): string {
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
}

/** แยกเวลาและตรวจสอบความถูกต้องรองรับทั้งรูปแบบอังกฤษ (at 1, 3pm) และไทย (14:00, 10 โมง, บ่าย 2) */
function extractEventTime(text: string): string {
  const afternoonMatch = text.match(/บ่าย\s*(\d{1,2})(?:\s*โมง)?(\s*ครึ่ง)?/)
  if (afternoonMatch) {
    const rawHour = Number(afternoonMatch[1])
    if (rawHour >= 1 && rawHour <= 5) {
      return formatHourMinute(rawHour + 12, afternoonMatch[2] ? 30 : 0)
    }
  }

  const thaiMongMatch = text.match(/(\d{1,2})\s*โมง(?:\s*(เช้า|เย็น))?(\s*ครึ่ง)?/)
  if (thaiMongMatch) {
    let hour = Number(thaiMongMatch[1])
    const period = thaiMongMatch[2]
    const minute = thaiMongMatch[3] ? 30 : 0
    if (period === 'เย็น' && hour < 12) {
      hour += 12
    } else if (!period && hour >= 1 && hour <= 5) {
      hour += 12
    }
    if (hour >= 0 && hour <= 23) {
      return formatHourMinute(hour, minute)
    }
  }

  const atTimeMatch = text.match(/\bat\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/i)
  const meridiemTimeMatch = text.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i)
  const explicit24hMatch = text.match(/(?:เวลา\s*)?\b(\d{1,2}):(\d{2})\b(?:\s*น\.)?/)
  const timeMatch = atTimeMatch ?? meridiemTimeMatch ?? explicit24hMatch

  if (!timeMatch) {
    return DEFAULT_EVENT_TIME
  }

  const rawHour = Number(timeMatch[1])
  const rawMinute = Number(timeMatch[2] ?? '0')
  const meridiem = timeMatch[3]?.toLowerCase()

  if (!Number.isInteger(rawMinute) || rawMinute < 0 || rawMinute > 59) {
    return DEFAULT_EVENT_TIME
  }

  let hour = rawHour
  if (meridiem) {
    if (rawHour < 1 || rawHour > 12) {
      return DEFAULT_EVENT_TIME
    }
    if (meridiem === 'am') {
      hour = rawHour === 12 ? 0 : rawHour
    } else {
      hour = rawHour === 12 ? 12 : rawHour + 12
    }
  } else if (rawHour < 0 || rawHour > 23) {
    return DEFAULT_EVENT_TIME
  }

  return formatHourMinute(hour, rawMinute)
}

function detectExpenseCategory(lower: string): string {
  if (FOOD_KEYWORDS.some((keyword) => lower.includes(keyword))) {
    return 'Food'
  }
  if (TRANSPORT_KEYWORDS.some((keyword) => lower.includes(keyword))) {
    return 'Transport'
  }
  if (GROCERY_KEYWORDS.some((keyword) => lower.includes(keyword))) {
    return 'Groceries'
  }
  return 'Shopping'
}

/** ตรวจสอบและแปลงข้อความเป็นคำสั่งบันทึกรายจ่ายทั้งไทยและอังกฤษ */
function tryParseExpense(
  text: string,
  lower: string,
  language: Language,
): ParsedAssistantAction | null {
  const moneyMatch = text.match(CURRENCY_MONEY_PATTERN)
  const hasExpenseVerb = EN_EXPENSE_VERB_PATTERN.test(lower) || TH_EXPENSE_VERB_PATTERN.test(text)

  if (!moneyMatch && !hasExpenseVerb) {
    return null
  }

  const rawAmountStr =
    moneyMatch?.[1] ??
    moneyMatch?.[2] ??
    moneyMatch?.[3] ??
    text.match(FALLBACK_NUMBER_PATTERN)?.[1]
  const parsedAmount = rawAmountStr ? Number(rawAmountStr.replace(/,/g, '')) : Number.NaN
  const amount =
    Number.isFinite(parsedAmount) && parsedAmount > 0 ? parsedAmount : DEFAULT_EXPENSE_AMOUNT

  const category = detectExpenseCategory(lower)
  const cleanedName = text
    .replace(
      /\$[\d,]+(?:\.\d+)?|\$\.\d+|฿\s*[\d,]+(?:\.\d+)?|[\d,]+(?:\.\d+)?\s*(?:บาท|฿)|\b(?:spent|paid|on)\b|(?:จ่ายค่า|จ่าย|ซื้อ|ค่าใช้จ่าย|เสียค่า|เป็นเงิน)/gi,
      ' ',
    )
    .replace(FALLBACK_NUMBER_PATTERN, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  const name = capitalizeFirst(cleanedName) || DEFAULT_EXPENSE_NAME[language]

  const reply =
    language === 'th'
      ? `บันทึก ${formatMoney(amount)} ในหมวด “${translateCategory('th', category)}” เรียบร้อยแล้ว สามารถแก้ไขเพิ่มเติมได้ในหน้ารายรับ-รายจ่ายครับ`
      : `I logged ${formatMoney(amount)} under ${category}. You can adjust it anytime in Expenses.`

  return {
    kind: 'expense',
    transaction: {
      name,
      category,
      amount,
      date: dateAt(0),
      kind: 'expense',
    },
    reply,
  }
}

/** ตรวจสอบและแปลงข้อความเป็นคำสั่งเพิ่มรายการสิ่งที่ต้องทำทั้งไทยและอังกฤษ */
function tryParseTodo(
  text: string,
  lower: string,
  language: Language,
): ParsedAssistantAction | null {
  const hasEnTodoKeyword = lower.startsWith('add ') || EN_TODO_KEYWORD_PATTERN.test(lower)
  const hasThTodoKeyword = TH_TODO_START_PATTERN.test(text) || TH_TODO_KEYWORD_PATTERN.test(text)

  if (!hasEnTodoKeyword && !hasThTodoKeyword) {
    return null
  }

  const cleanedTask = text
    .replace(
      /\b(?:add|to\s+my|to-do|todo|list)\b|(?:เพิ่ม|จด|เตือนทำ|ต้องทำ|สิ่งที่ต้องทำ|ลงในรายการ|ในรายการ|เข้าลิสต์|ลงลิสต์|รายการ)/gi,
      ' ',
    )
    .replace(/\s+/g, ' ')
    .trim()
  const task = capitalizeFirst(cleanedTask || text)

  const reply =
    language === 'th'
      ? `เรียบร้อยครับ — เพิ่ม “${task}” ลงในรายการสิ่งที่ต้องทำแล้ว`
      : `Done — “${task}” is now on your intentions list.`

  return {
    kind: 'todo',
    todo: {
      text: task,
      done: false,
    },
    reply,
  }
}

/** แปลงข้อความทั่วไปให้เป็นรายการนัดหมายในปฏิทินทั้งไทยและอังกฤษ */
function parseEvent(text: string, lower: string, language: Language): ParsedAssistantAction {
  let date = TOMORROW_PATTERN.test(lower)
    ? dateAt(1)
    : TODAY_PATTERN.test(lower)
      ? dateAt(0)
      : dateAt(0)

  const requestedDay = extractExplicitDay(text)
  if (requestedDay !== null) {
    date = resolveNextDateForDay(requestedDay) ?? date
  }

  const time = extractEventTime(text)
  const cleanedTitle = text
    .replace(
      /\b(?:tomorrow|today)\b|\bon\s+(?:the\s+)?\d{1,2}(?:st|nd|rd|th)?\b|\b\d{1,2}(?:st|nd|rd|th)\b|\bat\s+\d{1,2}(?::\d{2})?\s*(?:am|pm)?\b|\b\d{1,2}(?::\d{2})?\s*(?:am|pm)\b|(?:พรุ่งนี้|วันนี้|วันที่\s*\d{1,2}|บ่าย\s*\d{1,2}(?:\s*โมง)?(?:\s*ครึ่ง)?|\d{1,2}\s*โมง(?:\s*(?:เช้า|เย็น))?(?:\s*ครึ่ง)?|(?:เวลา\s*)?\d{1,2}:\d{2}(?:\s*น\.)?)/gi,
      ' ',
    )
    .replace(/\s+/g, ' ')
    .trim()
  const title = capitalizeFirst(cleanedTitle || DEFAULT_EVENT_TITLE[language])

  let type: EventItem['type'] = 'personal'
  if (HEALTH_KEYWORDS.some((keyword) => lower.includes(keyword))) {
    type = 'health'
  } else if (CELEBRATION_KEYWORDS.some((keyword) => lower.includes(keyword))) {
    type = 'celebration'
  } else if (WORK_KEYWORDS.some((keyword) => lower.includes(keyword))) {
    type = 'work'
  }

  const formattedDate = formatISODate(
    date,
    {
      month: 'long',
      day: 'numeric',
    },
    date,
    getLocale(language),
  )

  const reply =
    language === 'th'
      ? `เพิ่มนัดหมาย “${title}” ลงในปฏิทินวันที่ ${formattedDate} เวลา ${time} น. เรียบร้อยแล้ว`
      : `I added “${title}” to your calendar for ${formattedDate} at ${time}.`

  return {
    kind: 'event',
    event: {
      title,
      date,
      time,
      type,
    },
    reply,
  }
}

/**
 * วิเคราะห์ข้อความที่ผู้ใช้พิมพ์ถึงผู้ช่วย Lumi แล้วคืนผลลัพธ์แบบมีโครงสร้างชัดเจน
 * รองรับทั้งภาษาไทยและภาษาอังกฤษ โดยตรวจจับตามลำดับ: รายจ่าย -> สิ่งที่ต้องทำ -> กิจกรรมในปฏิทิน
 */
export function parseAssistantCommand(
  rawText: string,
  language: Language = 'en',
): ParsedAssistantAction {
  const text = rawText.trim()
  const lower = text.toLowerCase()

  const expenseAction = tryParseExpense(text, lower, language)
  if (expenseAction) {
    return expenseAction
  }

  const todoAction = tryParseTodo(text, lower, language)
  if (todoAction) {
    return todoAction
  }

  return parseEvent(text, lower, language)
}
