import type {
  EventItem,
  EventType,
  Message,
  NavItem,
  Note,
  NoteColor,
  Todo,
  Transaction,
  View,
} from '@/types/life'
import { dateAt } from '@/utils/date'

/** รายการคำสั่งแนะนำเริ่มต้นในหน้าแชต Lumi */
export const ASSISTANT_QUICK_PROMPTS: readonly string[] = [
  'Lunch with Sam tomorrow at 1',
  'Spent $24 on coffee',
  'Add buy flowers to my list',
]

/** จำนวนรายการสูงสุดที่แสดงในการ์ดสรุปหน้าแรก */
export const UP_NEXT_EVENT_LIMIT = 2
export const LITTLE_WINS_TODO_LIMIT = 3

/** ค่าเริ่มต้นและตัวเลือกสำหรับปฏิทิน โน้ต และการเงิน */
export const DEFAULT_EVENT_TIME = '09:00'
export const EVENT_TYPES: readonly EventType[] = ['personal', 'health', 'work', 'celebration']

export const NOTE_COLORS: readonly NoteColor[] = ['pink', 'yellow', 'lavender', 'mint']
export const DEFAULT_NOTE_COLOR: NoteColor = 'pink'

export const EXPENSE_CATEGORIES = [
  'Food',
  'Groceries',
  'Housing',
  'Transport',
  'Wellness',
  'Shopping',
] as const
export const INCOME_CATEGORIES = ['Income', 'Freelance', 'Gift'] as const
export const DEFAULT_EXPENSE_CATEGORY = 'Food'
export const DEFAULT_INCOME_CATEGORY = 'Income'

/** รายการเมนูนำทางหลักใน Sidebar */
export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Assistant', icon: 'sparkles' },
  { id: 'calendar', label: 'Calendar', icon: 'calendar' },
  { id: 'notes', label: 'Notes & To-do', icon: 'notes' },
  { id: 'expenses', label: 'Expenses', icon: 'wallet' },
]

/** หัวข้อและคำอธิบายหลักของแต่ละหน้าใน Header */
export const VIEW_TITLES: Record<View, [string, string]> = {
  home: ['Good morning, Avery', 'Let’s make today feel a little lighter.'],
  calendar: ['Your calendar', 'Plans, milestones, and little moments.'],
  notes: ['Notes & intentions', 'A soft space for everything on your mind.'],
  expenses: ['Money, made simple', 'Clarity for every dollar in and out.'],
}

/** ข้อความต้อนรับเริ่มต้นของผู้ช่วย Lumi */
export const INITIAL_MESSAGES: Message[] = [
  {
    id: 1,
    from: 'ai',
    text: "Good morning, Avery. You have a calm start today. What's on your mind?",
    action: 'Ready to organize your day',
  },
]

/** กิจกรรมตัวอย่างเริ่มต้นในปฏิทิน */
export const INITIAL_EVENTS: EventItem[] = [
  { id: 1, title: 'Morning yoga', date: dateAt(0), time: '08:00', type: 'personal' },
  { id: 2, title: 'Design sync', date: dateAt(0), time: '10:30', type: 'work' },
  { id: 3, title: 'Dentist appointment', date: dateAt(2), time: '14:00', type: 'health' },
  { id: 4, title: "Maya's birthday", date: dateAt(5), time: '18:30', type: 'celebration' },
  { id: 5, title: 'Project review', date: dateAt(8), time: '11:00', type: 'work' },
]

/** รายการสิ่งที่ต้องทำเริ่มต้น */
export const INITIAL_TODOS: Todo[] = [
  { id: 1, text: 'Pick up prescription', done: true },
  { id: 2, text: 'Water the plants', done: false },
  { id: 3, text: 'Call Mom', done: false },
  { id: 4, text: 'Plan weekend groceries', done: true },
]

/** โน้ตตัวอย่างเริ่มต้น */
export const INITIAL_NOTES: Note[] = [
  {
    id: 1,
    title: 'Little joys lately',
    body: 'Warm bread, the evening light in the kitchen, and a long call with Mom.',
    color: 'pink',
    date: 'Today',
  },
  {
    id: 2,
    title: 'Weekend ideas',
    body: 'Visit the flower market\nTry the new pottery studio\nPack a picnic',
    color: 'yellow',
    date: 'Yesterday',
  },
  {
    id: 3,
    title: 'Books to read',
    body: 'The Creative Act\nTomorrow, and Tomorrow, and Tomorrow\nBraiding Sweetgrass',
    color: 'lavender',
    date: 'May 12',
  },
]

/** รายการรายรับ-รายจ่ายตัวอย่างเริ่มต้น */
export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 1,
    name: 'Monthly salary',
    category: 'Income',
    amount: 4200,
    date: dateAt(-2),
    kind: 'income',
  },
  {
    id: 2,
    name: 'Whole Foods',
    category: 'Groceries',
    amount: 84.32,
    date: dateAt(-1),
    kind: 'expense',
  },
  {
    id: 3,
    name: 'City apartment',
    category: 'Housing',
    amount: 1450,
    date: dateAt(-3),
    kind: 'expense',
  },
  {
    id: 4,
    name: 'Sunday brunch',
    category: 'Food',
    amount: 46.5,
    date: dateAt(-4),
    kind: 'expense',
  },
  {
    id: 5,
    name: 'Freelance project',
    category: 'Income',
    amount: 680,
    date: dateAt(-6),
    kind: 'income',
  },
]
