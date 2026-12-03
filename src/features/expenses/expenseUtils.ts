import { DEFAULT_EXPENSE_CATEGORY } from '@/constants/initialData'
import type { Transaction } from '@/types/life'
import { dateAt } from '@/utils/date'

export const EXPENSE_FILTERS = ['all', 'income', 'expense'] as const
const CATEGORY_COLORS = ['#ef7c70', '#f4c85a', '#bda0d4', '#88bea5'] as const
const FALLBACK_SLICE_COLOR = '#e6dcd7'

export interface TransactionSummary {
  income: number
  incomeCount: number
  expenses: number
  categories: [string, number][]
}

/** สร้างค่าเริ่มต้นสำหรับฟอร์มเพิ่มรายการรับ-จ่าย */
export function createInitialTransactionDraft(): Omit<Transaction, 'id'> {
  return {
    name: '',
    category: DEFAULT_EXPENSE_CATEGORY,
    amount: 0,
    date: dateAt(0),
    kind: 'expense',
  }
}

/** สรุปยอดรายรับ จำนวนรายรับ รายจ่ายรวม และยอดรายจ่ายแยกตามหมวดหมู่ */
export function summarizeTransactions(transactions: Transaction[]): TransactionSummary {
  let income = 0
  let incomeCount = 0
  let expenses = 0
  const categoryTotals: Record<string, number> = {}

  for (const item of transactions) {
    if (item.kind === 'income') {
      income += item.amount
      incomeCount += 1
      continue
    }

    expenses += item.amount
    categoryTotals[item.category] = (categoryTotals[item.category] ?? 0) + item.amount
  }

  const categories = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])
  return { income, incomeCount, expenses, categories }
}

/** คำนวณสัดส่วนสี conic-gradient ของกราฟโดนัทจากยอดใช้จ่ายแต่ละหมวดหมู่จริง */
export function buildDonutBackground(
  topCategories: [string, number][],
  totalExpenses: number,
): string {
  if (totalExpenses <= 0 || topCategories.length === 0) {
    return FALLBACK_SLICE_COLOR
  }

  let currentPercent = 0
  const stops: string[] = []

  for (let index = 0; index < topCategories.length; index++) {
    const [, amount] = topCategories[index]
    const slicePercent = (amount / totalExpenses) * 100
    const nextPercent = currentPercent + slicePercent
    const color = CATEGORY_COLORS[index] ?? FALLBACK_SLICE_COLOR
    stops.push(`${color} ${currentPercent.toFixed(2)}% ${nextPercent.toFixed(2)}%`)
    currentPercent = nextPercent
  }

  if (currentPercent < 99.99) {
    stops.push(`${FALLBACK_SLICE_COLOR} ${currentPercent.toFixed(2)}% 100%`)
  }

  return `conic-gradient(${stops.join(', ')})`
}
