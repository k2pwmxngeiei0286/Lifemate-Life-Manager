/** มุมมองหลักทั้ง 4 หน้าของแอปพลิเคชัน Lifemate */
export type View = 'home' | 'calendar' | 'notes' | 'expenses'

/** โหมดการแสดงผลของปฏิทิน (รายวัน / รายเดือน / รายปี) */
export type CalendarMode = 'day' | 'month' | 'year'

/** รายชื่อไอคอน SVG ทั้งหมดที่รองรับในคอมโพเนนต์ Icon */
export type IconName =
  | 'sparkles'
  | 'calendar'
  | 'notes'
  | 'wallet'
  | 'home'
  | 'plus'
  | 'send'
  | 'mic'
  | 'sun'
  | 'bell'
  | 'chevronLeft'
  | 'chevronRight'
  | 'check'
  | 'clock'
  | 'heart'
  | 'more'
  | 'search'
  | 'arrowUp'
  | 'arrowDown'
  | 'edit'
  | 'trash'
  | 'close'
  | 'menu'

/** ประเภทของกิจกรรมในปฏิทิน */
export type EventType = 'personal' | 'health' | 'work' | 'celebration'

/** โทนสีของการ์ดโน้ต */
export type NoteColor = 'pink' | 'yellow' | 'lavender' | 'mint'

/** ประเภทของรายการธุรกรรมทางการเงิน */
export type TransactionKind = 'income' | 'expense'

/** ข้อมูลรายการเมนูนำทางใน Sidebar */
export interface NavItem {
  id: View
  label: string
  icon: IconName
}

/** ข้อมูลนัดหมายหรือกิจกรรมในปฏิทิน */
export interface EventItem {
  id: number
  title: string
  date: string
  time: string
  type: EventType
}

/** ข้อมูลรายการสิ่งที่ต้องทำ (Intentions / To-do) */
export interface Todo {
  id: number
  text: string
  done: boolean
}

/** ข้อมูลการ์ดบันทึกย่อ (Notes) */
export interface Note {
  id: number
  title: string
  body: string
  color: NoteColor
  date: string
}

/** ข้อมูลรายการรายรับหรือรายจ่าย */
export interface Transaction {
  id: number
  name: string
  category: string
  amount: number
  date: string
  kind: TransactionKind
}

/** ภาษาที่รองรับในแอปพลิเคชัน */
export type Language = 'en' | 'th'

/** ข้อมูลโปรไฟล์ผู้ใช้พื้นฐาน */
export interface UserProfile {
  name: string
  plan: string
}

/** ประเภทของรายการที่ถูกสร้างผ่านผู้ช่วย Lumi */
export type AssistantCreatedKind = 'expense' | 'todo' | 'event'

/** ข้อมูลอ้างอิงไปยังรายการที่ Lumi สร้างขึ้น เพื่อให้ผู้ใช้ลบ/ยกเลิกได้จากแชต */
export interface AssistantCreatedRef {
  kind: AssistantCreatedKind
  id: number
}

/** ข้อมูลข้อความสนทนากับผู้ช่วย Lumi */
export interface Message {
  id: number
  from: 'ai' | 'user'
  text: string
  action?: string
  createdRef?: AssistantCreatedRef
  reverted?: boolean
}

/** ข้อมูลบัญชีผู้ใช้สำหรับการเข้าสู่ระบบแบบ Client-side */
export interface AuthAccount {
  id: number
  username: string
  displayName: string
  passwordHash: string
  plan: string
  createdAt: string
}

/** ข้อมูล Session การเข้าสู่ระบบปัจจุบัน */
export interface AuthSession {
  userId: number
  username: string
  displayName: string
  loggedInAt: string
}
