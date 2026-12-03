import type {
  AssistantCreatedRef,
  AuthAccount,
  AuthSession,
  EventItem,
  EventType,
  Language,
  Message,
  Note,
  NoteColor,
  Todo,
  Transaction,
  TransactionKind,
  UserProfile,
} from '@/types/life'

/** คีย์มาตรฐานสำหรับจัดเก็บข้อมูลใน localStorage */
export const STORAGE_KEYS = {
  LANGUAGE: 'lifemate.v1.language',
  ACCOUNTS: 'lifemate.v1.accounts',
  SESSION: 'lifemate.v1.session',
  PROFILE: 'lifemate.v1.profile',
  MESSAGES: 'lifemate.v1.messages',
  EVENTS: 'lifemate.v1.events',
  NOTES: 'lifemate.v1.notes',
  TODOS: 'lifemate.v1.todos',
  TRANSACTIONS: 'lifemate.v1.transactions',
  DISMISSED_NOTIFICATIONS: 'lifemate.v1.dismissedNotifications',
} as const

export const DEFAULT_USER_PROFILE: UserProfile = {
  name: 'Avery Morgan',
  plan: 'Free plan',
}

const VALID_EVENT_TYPES: readonly EventType[] = ['personal', 'health', 'work', 'celebration']
const VALID_NOTE_COLORS: readonly NoteColor[] = ['pink', 'yellow', 'lavender', 'mint']
const VALID_TRANSACTION_KINDS: readonly TransactionKind[] = ['income', 'expense']

/** เข้าถึง localStorage อย่างปลอดภัย (คืนค่า null หากอยู่ในบริบทที่ห้ามใช้งาน Storage) */
export function getBrowserStorage(): Storage | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null
    }
    return window.localStorage
  } catch {
    return null
  }
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

export function isLanguage(value: unknown): value is Language {
  return value === 'en' || value === 'th'
}

export function isUserProfile(value: unknown): value is UserProfile {
  if (!isPlainRecord(value)) {
    return false
  }
  return (
    typeof value.name === 'string' &&
    value.name.trim() !== '' &&
    typeof value.plan === 'string' &&
    value.plan.trim() !== ''
  )
}

function isAssistantCreatedRef(value: unknown): value is AssistantCreatedRef {
  if (!isPlainRecord(value)) {
    return false
  }
  const validKind = value.kind === 'expense' || value.kind === 'todo' || value.kind === 'event'
  return validKind && typeof value.id === 'number' && Number.isFinite(value.id)
}

export function isMessage(value: unknown): value is Message {
  if (!isPlainRecord(value)) {
    return false
  }
  const hasValidFrom = value.from === 'ai' || value.from === 'user'
  const hasValidAction = value.action === undefined || typeof value.action === 'string'
  const hasValidCreatedRef =
    value.createdRef === undefined || isAssistantCreatedRef(value.createdRef)
  const hasValidReverted = value.reverted === undefined || typeof value.reverted === 'boolean'

  return (
    typeof value.id === 'number' &&
    Number.isFinite(value.id) &&
    hasValidFrom &&
    typeof value.text === 'string' &&
    hasValidAction &&
    hasValidCreatedRef &&
    hasValidReverted
  )
}

export function isEventItem(value: unknown): value is EventItem {
  if (!isPlainRecord(value)) {
    return false
  }
  const validType = VALID_EVENT_TYPES.some((item) => item === value.type)
  return (
    typeof value.id === 'number' &&
    Number.isFinite(value.id) &&
    typeof value.title === 'string' &&
    typeof value.date === 'string' &&
    typeof value.time === 'string' &&
    validType
  )
}

export function isNote(value: unknown): value is Note {
  if (!isPlainRecord(value)) {
    return false
  }
  const validColor = VALID_NOTE_COLORS.some((item) => item === value.color)
  return (
    typeof value.id === 'number' &&
    Number.isFinite(value.id) &&
    typeof value.title === 'string' &&
    typeof value.body === 'string' &&
    typeof value.date === 'string' &&
    validColor
  )
}

export function isTodo(value: unknown): value is Todo {
  if (!isPlainRecord(value)) {
    return false
  }
  return (
    typeof value.id === 'number' &&
    Number.isFinite(value.id) &&
    typeof value.text === 'string' &&
    typeof value.done === 'boolean'
  )
}

export function isTransaction(value: unknown): value is Transaction {
  if (!isPlainRecord(value)) {
    return false
  }
  const validKind = VALID_TRANSACTION_KINDS.some((item) => item === value.kind)
  return (
    typeof value.id === 'number' &&
    Number.isFinite(value.id) &&
    typeof value.name === 'string' &&
    typeof value.category === 'string' &&
    typeof value.amount === 'number' &&
    Number.isFinite(value.amount) &&
    typeof value.date === 'string' &&
    validKind
  )
}

export function isAuthAccount(value: unknown): value is AuthAccount {
  if (!isPlainRecord(value)) {
    return false
  }
  return (
    typeof value.id === 'number' &&
    Number.isFinite(value.id) &&
    typeof value.username === 'string' &&
    value.username.trim() !== '' &&
    typeof value.displayName === 'string' &&
    typeof value.passwordHash === 'string' &&
    typeof value.plan === 'string' &&
    typeof value.createdAt === 'string'
  )
}

export function isNullableAuthSession(value: unknown): value is AuthSession | null {
  if (value === null) {
    return true
  }
  if (!isPlainRecord(value)) {
    return false
  }
  return (
    typeof value.userId === 'number' &&
    Number.isFinite(value.userId) &&
    typeof value.username === 'string' &&
    typeof value.displayName === 'string' &&
    typeof value.loggedInAt === 'string'
  )
}

/** สร้าง Type Guard สำหรับตรวจสอบอาร์เรย์ของข้อมูลชนิด T */
export function createArrayGuard<T>(itemGuard: (item: unknown) => item is T) {
  return (value: unknown): value is T[] => Array.isArray(value) && value.every(itemGuard)
}

export const isStringList = isStringArray

/**
 * อ่านข้อมูลจาก localStorage และตรวจสอบรูปร่างด้วย Runtime Type Guard ก่อนใช้งาน
 * หากไม่มีข้อมูล JSON พัง หรือโครงสร้างไม่ตรง จะคืนค่า fallback อย่างปลอดภัย
 */
export function readStoredValue<T>(
  key: string,
  validator: (value: unknown) => value is T,
  fallback: T,
  storage: Storage | null = getBrowserStorage(),
): T {
  if (!storage) {
    return fallback
  }

  try {
    const raw = storage.getItem(key)
    if (!raw) {
      return fallback
    }
    const parsed: unknown = JSON.parse(raw)
    if (!validator(parsed)) {
      return fallback
    }
    return parsed
  } catch {
    return fallback
  }
}

/** บันทึกข้อมูลลง localStorage อย่างปลอดภัย (คืนค่า true เมื่อสำเร็จ) */
export function writeStoredValue<T>(
  key: string,
  value: T,
  storage: Storage | null = getBrowserStorage(),
): boolean {
  if (!storage) {
    return false
  }

  try {
    storage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

/** ล้างข้อมูลทั้งหมดของ Lifemate ออกจาก localStorage (ยกเว้นภาษาหรือล้างทั้งหมดได้ตามต้องการ) */
export function clearLifemateDataStorage(storage: Storage | null = getBrowserStorage()): void {
  if (!storage) {
    return
  }
  const dataKeys = [
    STORAGE_KEYS.PROFILE,
    STORAGE_KEYS.MESSAGES,
    STORAGE_KEYS.EVENTS,
    STORAGE_KEYS.NOTES,
    STORAGE_KEYS.TODOS,
    STORAGE_KEYS.TRANSACTIONS,
    STORAGE_KEYS.DISMISSED_NOTIFICATIONS,
  ]
  for (const key of dataKeys) {
    try {
      storage.removeItem(key)
    } catch {
      // ข้าม error หาก Storage ถูกจำกัดสิทธิ์ระหว่างลบ
    }
  }
}
