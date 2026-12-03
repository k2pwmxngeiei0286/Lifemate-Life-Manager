/**
 * แปลงออบเจกต์ Date ให้เป็นข้อความวันที่มาตรฐาน ISO (YYYY-MM-DD)
 * ใช้รูปแบบท้องถิ่นเพื่อไม่ให้คลาดเคลื่อนจาก Time Zone
 */
export function toISO(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * สร้างข้อความวันที่ ISO โดยเลื่อนจากวันปัจจุบันตามจำนวนวัน (offsetDays)
 * เช่น 0 = วันนี้, 1 = พรุ่งนี้, -1 = เมื่อวาน
 */
export function dateAt(offsetDays: number): string {
  const targetDate = new Date()
  targetDate.setDate(targetDate.getDate() + offsetDays)
  return toISO(targetDate)
}

/**
 * แปลงข้อความวันที่ ISO (YYYY-MM-DD) ให้เป็นออบเจกต์ Date ตามเวลาท้องถิ่นอย่างปลอดภัย
 * คืนค่า null หากรูปแบบไม่ถูกต้องหรือเป็นวันที่ที่ไม่มีอยู่จริง (เช่น 2026-02-30)
 */
export function parseISODate(isoDate: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim())
  if (!match) {
    return null
  }

  const year = Number(match[1])
  const monthIndex = Number(match[2]) - 1
  const day = Number(match[3])
  const parsed = new Date(year, monthIndex, day)

  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== monthIndex ||
    parsed.getDate() !== day
  ) {
    return null
  }

  return parsed
}

/**
 * จัดรูปแบบข้อความวันที่ ISO (YYYY-MM-DD) ด้วย Intl.DateTimeFormat
 * หากแปลงวันที่ไม่ได้จะคืนค่า fallback แทนคำว่า "Invalid Date"
 */
export function formatISODate(
  isoDate: string,
  options: Intl.DateTimeFormatOptions,
  fallback = isoDate,
  locale = 'en-US',
): string {
  const parsed = parseISODate(isoDate)
  if (!parsed) {
    return fallback
  }
  return new Intl.DateTimeFormat(locale, options).format(parsed)
}
